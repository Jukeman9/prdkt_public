/**
 * Global Error Handling System
 *
 * Provides consistent error handling, categorization, and user-friendly messages
 */

export enum ErrorCategory {
  NETWORK = 'network',
  AUTH = 'auth',
  VALIDATION = 'validation',
  NOT_FOUND = 'not_found',
  SERVER = 'server',
  UNKNOWN = 'unknown',
}

export interface AppError {
  category: ErrorCategory;
  message: string;
  userMessage: string;
  originalError?: Error;
  timestamp: number;
  retryable: boolean;
}

/**
 * Categorize an error based on its properties
 */
export function categorizeError(error: unknown): ErrorCategory {
  if (error instanceof Error) {
    const message = error.message.toLowerCase();

    if (message.includes('network') || message.includes('fetch') || message.includes('timeout')) {
      return ErrorCategory.NETWORK;
    }

    if (message.includes('auth') || message.includes('unauthorized') || message.includes('forbidden')) {
      return ErrorCategory.AUTH;
    }

    if (message.includes('validation') || message.includes('invalid') || message.includes('required')) {
      return ErrorCategory.VALIDATION;
    }

    if (message.includes('not found') || message.includes('404')) {
      return ErrorCategory.NOT_FOUND;
    }

    if (message.includes('server') || message.includes('500') || message.includes('503')) {
      return ErrorCategory.SERVER;
    }
  }

  return ErrorCategory.UNKNOWN;
}

/**
 * Get user-friendly message for error category
 */
export function getUserFriendlyMessage(category: ErrorCategory): string {
  switch (category) {
    case ErrorCategory.NETWORK:
      return 'Unable to connect. Please check your internet connection and try again.';

    case ErrorCategory.AUTH:
      return 'Authentication failed. Please log in again.';

    case ErrorCategory.VALIDATION:
      return 'Invalid input. Please check your information and try again.';

    case ErrorCategory.NOT_FOUND:
      return 'The requested resource was not found.';

    case ErrorCategory.SERVER:
      return 'Server error. Our team has been notified. Please try again later.';

    case ErrorCategory.UNKNOWN:
      return 'Something went wrong. Please try again.';

    default:
      return 'An unexpected error occurred.';
  }
}

/**
 * Check if an error is retryable
 */
export function isRetryable(category: ErrorCategory): boolean {
  return category === ErrorCategory.NETWORK || category === ErrorCategory.SERVER;
}

/**
 * Create standardized app error
 */
export function createAppError(error: unknown): AppError {
  const category = categorizeError(error);
  const userMessage = getUserFriendlyMessage(category);
  const retryable = isRetryable(category);

  let message = 'Unknown error';
  let originalError: Error | undefined;

  if (error instanceof Error) {
    message = error.message;
    originalError = error;
  } else if (typeof error === 'string') {
    message = error;
  }

  return {
    category,
    message,
    userMessage,
    originalError,
    timestamp: Date.now(),
    retryable,
  };
}

/**
 * Error logging for debugging
 */
export function logError(error: AppError): void {
  if (process.env.NODE_ENV === 'development') {
    console.group('🚨 App Error');
    console.log('Category:', error.category);
    console.log('Message:', error.message);
    console.log('User Message:', error.userMessage);
    console.log('Retryable:', error.retryable);
    console.log('Timestamp:', new Date(error.timestamp).toISOString());
    if (error.originalError) {
      console.log('Original Error:', error.originalError);
    }
    console.groupEnd();
  } else {
    // In production, send to error tracking service (e.g., Sentry)
    console.error('App Error:', {
      category: error.category,
      message: error.message,
      timestamp: error.timestamp,
    });
  }
}

/**
 * Handle error with optional retry logic
 */
export async function handleError(
  error: unknown,
  options?: {
    retry?: () => Promise<unknown>;
    maxRetries?: number;
    onRetry?: (attempt: number) => void;
  }
): Promise<AppError> {
  const appError = createAppError(error);
  logError(appError);

  if (appError.retryable && options?.retry && options?.maxRetries) {
    const { retry, maxRetries, onRetry } = options;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        if (onRetry) onRetry(attempt);

        // Exponential backoff
        const delay = Math.min(1000 * Math.pow(2, attempt - 1), 10000);
        await new Promise((resolve) => setTimeout(resolve, delay));

        await retry();

        // If successful, no error to return
        return {
          ...appError,
          message: 'Recovered after retry',
          userMessage: 'Operation completed successfully',
        };
      } catch (retryError) {
        if (attempt === maxRetries) {
          return createAppError(retryError);
        }
      }
    }
  }

  return appError;
}

/**
 * Network recovery detection
 */
export function isOnline(): boolean {
  if (typeof navigator !== 'undefined') {
    return navigator.onLine;
  }
  return true; // Assume online if navigator not available
}

/**
 * Wait for network recovery
 */
export async function waitForNetwork(timeout: number = 30000): Promise<boolean> {
  if (typeof window === 'undefined') return false;

  return new Promise((resolve) => {
    const startTime = Date.now();

    const checkOnline = () => {
      if (isOnline()) {
        resolve(true);
      } else if (Date.now() - startTime > timeout) {
        resolve(false);
      } else {
        setTimeout(checkOnline, 1000);
      }
    };

    checkOnline();
  });
}

/**
 * Network status change listener
 */
export function onNetworkChange(
  callback: (isOnline: boolean) => void
): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const handleOnline = () => callback(true);
  const handleOffline = () => callback(false);

  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);

  // Return cleanup function
  return () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
  };
}

/**
 * Global error boundary wrapper
 */
export class ErrorBoundaryService {
  private static errorCount: number = 0;
  private static lastError: AppError | null = null;

  static recordError(error: AppError): void {
    this.errorCount++;
    this.lastError = error;
    logError(error);
  }

  static getErrorCount(): number {
    return this.errorCount;
  }

  static getLastError(): AppError | null {
    return this.lastError;
  }

  static reset(): void {
    this.errorCount = 0;
    this.lastError = null;
  }

  static shouldShowFallback(): boolean {
    // Show fallback UI if too many errors
    return this.errorCount >= 3;
  }
}
