/**
 * Debug utility for conditional console logging
 * Controlled by NEXT_PUBLIC_DEBUG_VALIDATION environment variable
 */

const isDebugEnabled = () => process.env.NEXT_PUBLIC_DEBUG_VALIDATION === 'true';

export const debug = {
  /**
   * Log general debug information
   */
  log: (...args: any[]) => {
    if (isDebugEnabled()) {
      console.log('[DEBUG]', ...args);
    }
  },

  /**
   * Log timing information with elapsed time
   */
  time: (label: string, startTime: number) => {
    if (isDebugEnabled()) {
      const elapsed = Date.now() - startTime;
      console.log(`[TIMING] ${label}: ${elapsed}ms`);
    }
  },

  /**
   * Log API request details
   */
  request: (url: string, method: string, body?: any) => {
    if (isDebugEnabled()) {
      console.group('[API REQUEST]');
      console.log('URL:', url);
      console.log('Method:', method);
      if (body) {
        console.log('Body:', JSON.stringify(body, null, 2));
      }
      console.groupEnd();
    }
  },

  /**
   * Log API response details
   */
  response: (url: string, status: number, data?: any, timing?: number) => {
    if (isDebugEnabled()) {
      console.group('[API RESPONSE]');
      console.log('URL:', url);
      console.log('Status:', status);
      if (timing !== undefined) {
        console.log('Duration:', `${timing}ms`);
      }
      if (data) {
        console.log('Data:', JSON.stringify(data, null, 2));
      }
      console.groupEnd();
    }
  },

  /**
   * Log LLM prompt details
   */
  llmPrompt: (model: string, systemPrompt: string, userPrompt: string) => {
    if (isDebugEnabled()) {
      console.group('[LLM PROMPT]');
      console.log('Model:', model);
      console.log('\n=== FULL SYSTEM PROMPT ===');
      console.log(systemPrompt);
      console.log('=== END SYSTEM PROMPT ===\n');
      console.log('User Prompt:', userPrompt);
      console.groupEnd();
    }
  },

  /**
   * Log LLM response details
   */
  llmResponse: (rawText: string, parsedResult?: any, timing?: number) => {
    if (isDebugEnabled()) {
      console.group('[LLM RESPONSE]');
      if (timing !== undefined) {
        console.log('Generation Time:', `${timing}ms`);
      }
      console.log('Raw Text:', rawText);
      if (parsedResult) {
        console.log('Parsed Result:', JSON.stringify(parsedResult, null, 2));
      }
      console.groupEnd();
    }
  },

  /**
   * Log error details
   */
  error: (context: string, error: any) => {
    if (isDebugEnabled()) {
      console.group('[ERROR]', context);
      console.error(error);
      console.groupEnd();
    }
  },

  /**
   * Check if debug mode is enabled
   */
  isEnabled: () => isDebugEnabled(),
};
