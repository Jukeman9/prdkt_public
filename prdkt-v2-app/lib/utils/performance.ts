/**
 * Performance Monitoring Utility
 * Tracks Web Vitals and custom performance metrics in development
 */

// Performance metrics types
export interface WebVitalsMetric {
  name: 'CLS' | 'FID' | 'FCP' | 'LCP' | 'TTFB';
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  delta: number;
  id: string;
}

export interface CustomPerformanceMark {
  name: string;
  startTime: number;
  duration: number;
  metadata?: Record<string, unknown>;
}

// Thresholds for Web Vitals (based on Google guidelines)
const THRESHOLDS = {
  CLS: { good: 0.1, poor: 0.25 },
  FID: { good: 100, poor: 300 },
  FCP: { good: 1800, poor: 3000 },
  LCP: { good: 2500, poor: 4000 },
  TTFB: { good: 800, poor: 1800 },
};

// Performance marks storage
const customMarks: Map<string, number> = new Map();
const performanceMetrics: CustomPerformanceMark[] = [];

/**
 * Report Web Vitals metric
 */
export function reportWebVitals(metric: WebVitalsMetric) {
  if (process.env.NODE_ENV === 'development') {
    const emoji = metric.rating === 'good' ? '✅' : metric.rating === 'needs-improvement' ? '⚠️' : '❌';
    console.log(`${emoji} ${metric.name}: ${metric.value.toFixed(2)}ms (${metric.rating})`);
  }

  // In production, this would send to analytics service
  // Example: sendToAnalytics(metric);
}

/**
 * Start a custom performance mark
 */
export function startPerformanceMark(name: string) {
  if (typeof window === 'undefined') return;

  const startTime = performance.now();
  customMarks.set(name, startTime);

  if (process.env.NODE_ENV === 'development') {
    console.log(`⏱️ Performance mark started: ${name}`);
  }
}

/**
 * End a custom performance mark and calculate duration
 */
export function endPerformanceMark(name: string, metadata?: Record<string, unknown>) {
  if (typeof window === 'undefined') return;

  const startTime = customMarks.get(name);
  if (!startTime) {
    console.warn(`Performance mark "${name}" was never started`);
    return;
  }

  const endTime = performance.now();
  const duration = endTime - startTime;

  const mark: CustomPerformanceMark = {
    name,
    startTime,
    duration,
    metadata,
  };

  performanceMetrics.push(mark);
  customMarks.delete(name);

  if (process.env.NODE_ENV === 'development') {
    console.log(`⏱️ ${name}: ${duration.toFixed(2)}ms`, metadata || '');
  }

  return mark;
}

/**
 * Measure specific operations
 */
export function measureOperation<T>(name: string, operation: () => T): T {
  startPerformanceMark(name);
  try {
    const result = operation();
    endPerformanceMark(name);
    return result;
  } catch (error) {
    endPerformanceMark(name, { error: true });
    throw error;
  }
}

/**
 * Measure async operations
 */
export async function measureAsyncOperation<T>(
  name: string,
  operation: () => Promise<T>
): Promise<T> {
  startPerformanceMark(name);
  try {
    const result = await operation();
    endPerformanceMark(name);
    return result;
  } catch (error) {
    endPerformanceMark(name, { error: true });
    throw error;
  }
}

/**
 * Get all performance metrics
 */
export function getPerformanceMetrics(): CustomPerformanceMark[] {
  return [...performanceMetrics];
}

/**
 * Clear all performance metrics
 */
export function clearPerformanceMetrics() {
  performanceMetrics.length = 0;
  customMarks.clear();
}

/**
 * Get performance summary
 */
export function getPerformanceSummary() {
  const summary: Record<string, { count: number; avg: number; min: number; max: number }> = {};

  performanceMetrics.forEach((metric) => {
    if (!summary[metric.name]) {
      summary[metric.name] = {
        count: 0,
        avg: 0,
        min: Infinity,
        max: -Infinity,
      };
    }

    const s = summary[metric.name];
    s.count++;
    s.min = Math.min(s.min, metric.duration);
    s.max = Math.max(s.max, metric.duration);
  });

  // Calculate averages
  Object.keys(summary).forEach((name) => {
    const metrics = performanceMetrics.filter((m) => m.name === name);
    const total = metrics.reduce((sum, m) => sum + m.duration, 0);
    summary[name].avg = total / metrics.length;
  });

  return summary;
}

/**
 * Log performance summary to console
 */
export function logPerformanceSummary() {
  if (process.env.NODE_ENV !== 'development') return;

  const summary = getPerformanceSummary();
  console.log('📊 Performance Summary:');
  console.table(summary);
}

// Export for use in root layout
export { THRESHOLDS };
