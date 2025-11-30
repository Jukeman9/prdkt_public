import { useState, useCallback, useRef } from 'react';
import { debug } from '@/lib/utils/debug';

export interface ValidationResult {
  isValid: boolean;
  feedback: string;
  extractedDate: string | null;
  confidence: number;
}

interface UseMarketValidationReturn {
  validateQuestion: (question: string) => Promise<ValidationResult | null>;
  isValidating: boolean;
  error: string | null;
  result: ValidationResult | null;
}

export function useMarketValidation(): UseMarketValidationReturn {
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ValidationResult | null>(null);

  // Debounce mechanism
  const lastCallTime = useRef<number>(0);
  const DEBOUNCE_DELAY = 2000; // 2 seconds

  const validateQuestion = useCallback(async (question: string): Promise<ValidationResult | null> => {
    const hookStartTime = Date.now();
    debug.log('=== Frontend Validation Started ===');
    debug.log('Question:', question);

    // Debounce: Prevent rapid calls
    const now = Date.now();
    if (now - lastCallTime.current < DEBOUNCE_DELAY) {
      debug.log('Debounced: Too soon since last call');
      setError('Please wait a moment before validating again.');
      return null;
    }
    lastCallTime.current = now;

    // Reset state
    setIsValidating(true);
    setError(null);
    setResult(null);

    try {
      const fetchStartTime = Date.now();
      debug.request('/api/validate-question', 'POST', { question });

      const response = await fetch('/api/validate-question', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question }),
      });

      const fetchDuration = Date.now() - fetchStartTime;
      const data = await response.json();

      debug.response('/api/validate-question', response.status, data, fetchDuration);

      // Handle rate limiting (429)
      if (response.status === 429) {
        const retryMinutes = Math.ceil((data.retryAfter || 60) / 60);
        debug.log('Rate limited:', retryMinutes, 'minutes');
        setError(`Too many validation requests. Please wait ${retryMinutes} minute${retryMinutes > 1 ? 's' : ''}.`);
        return null;
      }

      // Handle timeout (504)
      if (response.status === 504) {
        debug.log('Request timed out');
        setError('Validation is taking too long. Please try again.');
        return null;
      }

      // Handle other errors
      if (!response.ok) {
        debug.error('Validation failed', data);
        setError(data.error || 'Something went wrong. Please try again.');
        return null;
      }

      // Success
      const validationResult: ValidationResult = data;
      const totalDuration = Date.now() - hookStartTime;
      debug.time('Total frontend validation duration', hookStartTime);
      debug.log('Validation result:', validationResult);
      debug.log('=== Frontend Validation Completed ===');

      setResult(validationResult);
      return validationResult;
    } catch (err) {
      debug.error('Validation exception', err);
      // Network error
      if (err instanceof TypeError && err.message.includes('fetch')) {
        setError('Connection lost. Please check your internet.');
      } else {
        setError('Something went wrong. Please try again.');
      }
      return null;
    } finally {
      setIsValidating(false);
    }
  }, []);

  return {
    validateQuestion,
    isValidating,
    error,
    result,
  };
}
