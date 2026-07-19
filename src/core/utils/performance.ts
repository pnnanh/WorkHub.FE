/**
 * Performance monitoring utilities
 */

import { trackMetric } from './telemetry';

export interface PerformanceMetric {
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  timestamp: number;
}

export class PerformanceMonitor {
  private static metrics: PerformanceMetric[] = [];
  private static observers: PerformanceObserver[] = [];

  /**
   * Initialize performance monitoring
   */
  static init() {
    if (typeof window === 'undefined') return;

    // Monitor Core Web Vitals
    this.observeWebVitals();

    // Monitor long tasks
    this.observeLongTasks();

    // Monitor resource timing
    this.observeResourceTiming();
  }

  /**
   * Observe Core Web Vitals (LCP, FID, CLS)
   */
  private static observeWebVitals() {
    if (!('PerformanceObserver' in window)) return;

    try {
      // Largest Contentful Paint (LCP)
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1] as PerformanceEntry & { renderTime?: number; loadTime?: number };
        const value = lastEntry.renderTime || lastEntry.loadTime || 0;

        this.recordMetric({
          name: 'LCP',
          value,
          rating: value <= 2500 ? 'good' : value <= 4000 ? 'needs-improvement' : 'poor',
          timestamp: Date.now(),
        });
      });
      lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
      this.observers.push(lcpObserver);
    } catch (e) {
      if (import.meta.env.DEV) console.warn('LCP observation not supported', e);
    }

    try {
      // First Input Delay (FID)
      const fidObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry) => {
          const fidEntry = entry as PerformanceEntry & { processingStart?: number };
          const value = fidEntry.processingStart ? fidEntry.processingStart - entry.startTime : 0;

          this.recordMetric({
            name: 'FID',
            value,
            rating: value <= 100 ? 'good' : value <= 300 ? 'needs-improvement' : 'poor',
            timestamp: Date.now(),
          });
        });
      });
      fidObserver.observe({ type: 'first-input', buffered: true });
      this.observers.push(fidObserver);
    } catch (e) {
      if (import.meta.env.DEV) console.warn('FID observation not supported', e);
    }

    try {
      // Cumulative Layout Shift (CLS)
      let clsValue = 0;
      const clsObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry) => {
          const layoutEntry = entry as PerformanceEntry & { hadRecentInput?: boolean; value?: number };
          if (!layoutEntry.hadRecentInput) {
            clsValue += layoutEntry.value || 0;
          }
        });

        this.recordMetric({
          name: 'CLS',
          value: clsValue,
          rating: clsValue <= 0.1 ? 'good' : clsValue <= 0.25 ? 'needs-improvement' : 'poor',
          timestamp: Date.now(),
        });
      });
      clsObserver.observe({ type: 'layout-shift', buffered: true });
      this.observers.push(clsObserver);
    } catch (e) {
      if (import.meta.env.DEV) console.warn('CLS observation not supported', e);
    }
  }

  /**
   * Observe long tasks (> 50ms)
   */
  private static observeLongTasks() {
    if (!('PerformanceObserver' in window)) return;

    try {
      const longTaskObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry) => {
          if (entry.duration > 50) {
            this.recordMetric({
              name: 'LongTask',
              value: entry.duration,
              rating: entry.duration <= 100 ? 'needs-improvement' : 'poor',
              timestamp: Date.now(),
            });
          }
        });
      });
      longTaskObserver.observe({ type: 'longtask', buffered: true });
      this.observers.push(longTaskObserver);
    } catch (e) {
      if (import.meta.env.DEV) console.warn('Long task observation not supported', e);
    }
  }

  /**
   * Observe resource timing
   */
  private static observeResourceTiming() {
    if (!('PerformanceObserver' in window)) return;

    try {
      const resourceObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry) => {
          const resourceEntry = entry as PerformanceResourceTiming;
          const duration = resourceEntry.responseEnd - resourceEntry.requestStart;

          // Only track slow resources
          if (duration > 1000) {
            this.recordMetric({
              name: 'SlowResource',
              value: duration,
              rating: duration <= 1000 ? 'good' : duration <= 3000 ? 'needs-improvement' : 'poor',
              timestamp: Date.now(),
            });
          }
        });
      });
      resourceObserver.observe({ type: 'resource', buffered: true });
      this.observers.push(resourceObserver);
    } catch (e) {
      if (import.meta.env.DEV) console.warn('Resource timing observation not supported', e);
    }
  }

  /**
   * Record a performance metric
   */
  private static readonly MAX_METRICS = 100;

  private static recordMetric(metric: PerformanceMetric) {
    if (this.metrics.length >= this.MAX_METRICS) {
      this.metrics.shift();
    }
    this.metrics.push(metric);

    // Log in development
    if (import.meta.env.DEV) {
      console.log(`[Performance] ${metric.name}: ${metric.value.toFixed(2)}ms (${metric.rating})`);
    }

    // Send to analytics in production
    if (import.meta.env.PROD) {
      this.sendToAnalytics(metric);
    }
  }

  /**
   * Send metric to analytics service
   */
  private static sendToAnalytics(_metric: PerformanceMetric) {
    // Lightweight telemetry hook (configure VITE_TELEMETRY_URL to enable)
    trackMetric(_metric.name, _metric.value, _metric.rating);
  }

  /**
   * Get all recorded metrics
   */
  static getMetrics(): PerformanceMetric[] {
    return [...this.metrics];
  }

  /**
   * Clear all recorded metrics
   */
  static clearMetrics() {
    this.metrics = [];
  }

  /**
   * Cleanup observers
   */
  static cleanup() {
    this.observers.forEach((observer) => observer.disconnect());
    this.observers = [];
  }

  /**
   * Mark a custom timing
   */
  static mark(name: string) {
    if ('performance' in window && 'mark' in performance) {
      performance.mark(name);
    }
  }

  /**
   * Measure time between two marks
   */
  static measure(name: string, startMark: string, endMark: string) {
    if ('performance' in window && 'measure' in performance) {
      try {
        performance.measure(name, startMark, endMark);
        const measure = performance.getEntriesByName(name, 'measure')[0];
        if (measure) {
          this.recordMetric({
            name,
            value: measure.duration,
            rating: measure.duration <= 100 ? 'good' : measure.duration <= 300 ? 'needs-improvement' : 'poor',
            timestamp: Date.now(),
          });
        }
      } catch (e) {
        if (import.meta.env.DEV) console.warn(`Failed to measure ${name}`, e);
      }
    }
  }
}

/**
 * Hook to track component render performance
 */
export function trackComponentRender(componentName: string) {
  const startMark = `${componentName}-render-start`;
  const endMark = `${componentName}-render-end`;

  PerformanceMonitor.mark(startMark);

  return () => {
    PerformanceMonitor.mark(endMark);
    PerformanceMonitor.measure(`${componentName}-render`, startMark, endMark);
  };
}
