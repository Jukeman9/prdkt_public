import { NextRequest, NextResponse } from 'next/server';
import { openai } from '@ai-sdk/openai';
import { generateText } from 'ai';
import { z } from 'zod';
import { checkRateLimit } from '@/lib/rate-limit';
import { getValidationSystemPrompt } from '@/lib/prompts/validate-market-question';
import { debug } from '@/lib/utils/debug';

// Zod schema for validation response
const ValidationResponseSchema = z.object({
  isValid: z.boolean(),
  feedback: z.string().max(200),
  extractedDate: z.string().nullable(),
  confidence: z.number().min(0).max(100),
});

// Zod schema for request body
const RequestBodySchema = z.object({
  question: z.string().min(1).max(200),
});

export async function POST(request: NextRequest) {
  const apiStartTime = Date.now();
  debug.log('=== Validation API Request Started ===');

  try {
    // Parse request body
    const parseStartTime = Date.now();
    const body = await request.json();
    const parseResult = RequestBodySchema.safeParse(body);
    debug.time('Request body parsing', parseStartTime);

    if (!parseResult.success) {
      debug.error('Request validation failed', parseResult.error.issues);
      return NextResponse.json(
        { error: 'Invalid request body', details: parseResult.error.issues },
        { status: 400 }
      );
    }

    const { question } = parseResult.data;
    debug.log('Question to validate:', question);

    // Extract user IP for rate limiting
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded ? forwarded.split(',')[0] : request.headers.get('x-real-ip') || 'anonymous';
    debug.log('Client IP:', ip);

    // Check rate limit
    const rateLimitStartTime = Date.now();
    const { success, limit, remaining, reset } = await checkRateLimit(ip);
    debug.time('Rate limit check', rateLimitStartTime);
    debug.log('Rate limit result:', { success, limit, remaining, reset });

    if (!success) {
      debug.log('Rate limit exceeded');
      return NextResponse.json(
        { error: 'Rate limit exceeded', retryAfter: Math.ceil((reset - Date.now()) / 1000) },
        {
          status: 429,
          headers: {
            'Retry-After': String(Math.ceil((reset - Date.now()) / 1000)),
            'X-RateLimit-Limit': String(limit),
            'X-RateLimit-Remaining': String(remaining),
            'X-RateLimit-Reset': String(reset),
          },
        }
      );
    }

    // Check if OpenAI API key exists (SDK will use OPENAI_API_KEY env var)
    if (!process.env.OPENAI_API_KEY) {
      debug.error('OpenAI API key missing', 'OPENAI_API_KEY environment variable not set');
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      );
    }

    // Call OpenAI GPT-4o-mini for validation
    const llmStartTime = Date.now();
    const systemPrompt = getValidationSystemPrompt();
    const userPrompt = `Validate this prediction market question:\n\n"${question}"\n\nReturn a JSON object with isValid, feedback, extractedDate, and confidence.`;

    debug.llmPrompt('gpt-4o-mini', systemPrompt, userPrompt);

    const { text } = await generateText({
      model: openai('gpt-4o-mini'),
      system: systemPrompt,
      prompt: userPrompt,
      temperature: 0.3, // Lower temperature for more consistent validation
      abortSignal: AbortSignal.timeout(25000), // 25 second timeout
    });

    const llmDuration = Date.now() - llmStartTime;
    debug.time('OpenAI LLM generation', llmStartTime);

    // Parse JSON response from OpenAI
    let validationResult;
    const parseJsonStartTime = Date.now();
    try {
      // Extract JSON from response (handle markdown code blocks)
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      const parsedJson = JSON.parse(jsonMatch[0]);
      validationResult = ValidationResponseSchema.parse(parsedJson);
      debug.time('JSON parsing and validation', parseJsonStartTime);

      // Server-side safety check: Reject past dates even if LLM approved them
      if (validationResult.extractedDate) {
        const extractedDate = new Date(validationResult.extractedDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Reset to start of day for fair comparison

        if (extractedDate < today) {
          debug.log('⚠️ SERVER-SIDE OVERRIDE: Detected past date, overriding LLM validation');
          debug.log('Extracted date:', validationResult.extractedDate);
          debug.log('Current date:', today.toISOString().split('T')[0]);

          validationResult = {
            isValid: false,
            feedback: 'This date is in the past. Prediction markets require future dates. Try asking about an upcoming event.',
            extractedDate: validationResult.extractedDate,
            confidence: 100
          };
        }
      }

      debug.llmResponse(text, validationResult, llmDuration);
    } catch (parseError) {
      debug.error('Failed to parse OpenAI response', { text, error: parseError });
      console.error('Failed to parse OpenAI response:', text);
      return NextResponse.json(
        { error: 'Failed to parse validation response' },
        { status: 500 }
      );
    }

    // Return validation result
    const totalDuration = Date.now() - apiStartTime;
    debug.time('Total API duration', apiStartTime);
    debug.log('=== Validation API Request Completed ===');

    return NextResponse.json(validationResult, {
      headers: {
        'X-RateLimit-Limit': String(limit),
        'X-RateLimit-Remaining': String(remaining),
        'X-RateLimit-Reset': String(reset),
        'X-Debug-Duration': String(totalDuration),
      },
    });
  } catch (error: any) {
    debug.error('Validation API error', error);
    console.error('Validation API error:', error);

    // Handle timeout
    if (error.name === 'TimeoutError' || error.name === 'AbortError') {
      debug.log('Request timed out after 25 seconds');
      return NextResponse.json(
        { error: 'Request timed out. Please try again.' },
        { status: 504 }
      );
    }

    // Handle OpenAI API errors
    if (error.statusCode) {
      debug.log('OpenAI API error:', error.statusCode, error.message);
      return NextResponse.json(
        { error: 'OpenAI API error', details: error.message },
        { status: error.statusCode }
      );
    }

    // Generic error
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
