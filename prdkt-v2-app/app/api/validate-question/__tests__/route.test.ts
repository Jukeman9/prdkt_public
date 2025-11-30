import { describe, it, expect, vi, beforeEach } from 'vitest';
import { POST } from '../route';
import { NextRequest } from 'next/server';

// Mock dependencies
vi.mock('@/lib/rate-limit', () => ({
  checkRateLimit: vi.fn(),
}));

vi.mock('ai', () => ({
  generateText: vi.fn(),
}));

import { checkRateLimit } from '@/lib/rate-limit';
import { generateText } from 'ai';

describe('POST /api/validate-question', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock successful rate limit by default
    (checkRateLimit as any).mockResolvedValue({
      success: true,
      limit: 10,
      remaining: 9,
      reset: Date.now() + 60000,
    });
  });

  it('should return 400 for invalid request body', async () => {
    const request = new NextRequest('http://localhost:3000/api/validate-question', {
      method: 'POST',
      body: JSON.stringify({ invalid: 'body' }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('Invalid request body');
  });

  it('should return 429 when rate limit exceeded', async () => {
    (checkRateLimit as any).mockResolvedValue({
      success: false,
      limit: 10,
      remaining: 0,
      reset: Date.now() + 30000,
    });

    const request = new NextRequest('http://localhost:3000/api/validate-question', {
      method: 'POST',
      body: JSON.stringify({ question: 'Will Bitcoin hit $100K by 2025?' }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(429);
    expect(data.error).toBe('Rate limit exceeded');
    expect(data.retryAfter).toBeGreaterThan(0);
  });

  it('should return 500 if OpenAI API key is not configured', async () => {
    const originalEnv = process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_API_KEY;

    const request = new NextRequest('http://localhost:3000/api/validate-question', {
      method: 'POST',
      body: JSON.stringify({ question: 'Will Bitcoin hit $100K by 2025?' }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.error).toBe('OpenAI API key not configured');

    // Restore env
    if (originalEnv) process.env.OPENAI_API_KEY = originalEnv;
  });

  it('should return validation result for valid question', async () => {
    // Set env var for test
    process.env.OPENAI_API_KEY = 'test-key';

    // Mock OpenAI response
    (generateText as any).mockResolvedValue({
      text: JSON.stringify({
        isValid: true,
        feedback: 'Great question! It includes a specific date and is objectively verifiable.',
        extractedDate: '2025-01-31',
        confidence: 95,
      }),
    });

    const request = new NextRequest('http://localhost:3000/api/validate-question', {
      method: 'POST',
      body: JSON.stringify({ question: 'Will Bitcoin hit $100K by January 31, 2025?' }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.isValid).toBe(true);
    expect(data.extractedDate).toBe('2025-01-31');
    expect(data.confidence).toBe(95);
  });

  it('should return validation failure for invalid question', async () => {
    process.env.OPENAI_API_KEY = 'test-key';

    (generateText as any).mockResolvedValue({
      text: JSON.stringify({
        isValid: false,
        feedback: 'Please specify a target price and date.',
        extractedDate: null,
        confidence: 90,
      }),
    });

    const request = new NextRequest('http://localhost:3000/api/validate-question', {
      method: 'POST',
      body: JSON.stringify({ question: 'Will Bitcoin go to the moon?' }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.isValid).toBe(false);
    expect(data.extractedDate).toBe(null);
  });

  it('should handle timeout errors', async () => {
    process.env.OPENAI_API_KEY = 'test-key';

    const timeoutError = new Error('Timeout');
    timeoutError.name = 'TimeoutError';
    (generateText as any).mockRejectedValue(timeoutError);

    const request = new NextRequest('http://localhost:3000/api/validate-question', {
      method: 'POST',
      body: JSON.stringify({ question: 'Will Bitcoin hit $100K by 2025?' }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(504);
    expect(data.error).toBe('Request timed out. Please try again.');
  });
});
