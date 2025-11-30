'use client';

import { Component, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { createAppError, type AppError } from '@/lib/utils/error-handler';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: (error: Error, reset: () => void) => ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  appError: AppError | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      appError: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log error to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('❌ Error Boundary caught an error:', error, errorInfo);
    }

    // Process error through error handler
    try {
      const appError = createAppError(error);
      this.setState({ appError });

      // In production, you would send to error reporting service
      // Example: Sentry.captureException(error, { contexts: { react: errorInfo } });
    } catch (handlingError) {
      console.error('Error while handling error:', handlingError);
    }
  }

  reset = () => {
    this.setState({
      hasError: false,
      error: null,
      appError: null,
    });
  };

  render() {
    if (this.state.hasError && this.state.error) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.reset);
      }

      // Default error UI
      return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-background">
          <div className="max-w-md w-full space-y-6">
            {/* Error Icon */}
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-500/20 mb-4">
                <span className="text-4xl" role="img" aria-label="Error">⚠️</span>
              </div>
              <h1 className="text-2xl font-bold text-white mb-2">Something went wrong</h1>
              <p className="text-text-secondary">
                {this.state.appError?.userMessage ||
                  "We're sorry, but something unexpected happened. Please try again."}
              </p>
            </div>

            {/* Error Details (Development Only) */}
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <div className="bg-surface-raised border border-red-500/30 rounded-lg p-4">
                <h3 className="text-sm font-medium text-red-400 mb-2">Error Details:</h3>
                <pre className="text-xs text-text-tertiary overflow-x-auto whitespace-pre-wrap">
                  {this.state.error.message}
                </pre>
                {this.state.error.stack && (
                  <details className="mt-2">
                    <summary className="text-xs text-text-tertiary cursor-pointer hover:text-text-secondary">
                      Stack Trace
                    </summary>
                    <pre className="text-xs text-text-tertiary mt-2 overflow-x-auto whitespace-pre-wrap">
                      {this.state.error.stack}
                    </pre>
                  </details>
                )}
              </div>
            )}

            {/* Recovery Actions */}
            <div className="space-y-3">
              <Button
                onClick={this.reset}
                className="w-full bg-gradient-to-r from-neon-cyan to-neon-blue hover:opacity-90"
                aria-label="Try again to recover from error"
              >
                Try Again
              </Button>

              <Button
                onClick={() => (window.location.href = '/')}
                variant="outline"
                className="w-full border-neon-cyan/30 hover:bg-neon-cyan/10"
                aria-label="Go to home page"
              >
                Go Home
              </Button>

              {this.state.appError?.retryable && (
                <Button
                  onClick={() => window.location.reload()}
                  variant="outline"
                  className="w-full border-border-default hover:bg-surface-raised"
                  aria-label="Refresh page"
                >
                  Refresh Page
                </Button>
              )}
            </div>

            {/* Help Text */}
            <p className="text-xs text-center text-text-tertiary">
              If this problem persists, please{' '}
              <a
                href="mailto:support@prdkt.it"
                className="text-neon-cyan hover:underline"
              >
                contact support
              </a>
              .
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
