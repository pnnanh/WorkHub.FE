import { useEffect, useState, useRef, type DependencyList } from 'react';

/**
 * Hook to detect if a component is in viewport
 * Useful for lazy loading components/images
 */
export function useIntersectionObserver(
  options: IntersectionObserverInit = {}
): [React.RefObject<HTMLElement | null>, boolean] {
  const [isIntersecting, setIsIntersecting] = useState(false);
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsIntersecting(entry.isIntersecting);
    }, options);

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [options]);

  return [ref, isIntersecting];
}

/**
 * Hook to preload images
 */
export function useImagePreload(src: string) {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.src = src;
    img.onload = () => setIsLoaded(true);
  }, [src]);

  return isLoaded;
}

/**
 * Hook to measure component render time
 */
export function useRenderTime(componentName: string) {
  useEffect(() => {
    const startTime = performance.now();

    return () => {
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      if (import.meta.env.DEV && duration > 16) {
        console.warn(`[Performance] ${componentName} took ${duration.toFixed(2)}ms to render`);
      }
    };
  });
}

/**
 * Hook to throttle window resize events
 */
export function useThrottledResize(callback: () => void, delay: number = 200) {
  useEffect(() => {
    let timeoutId: number | null = null;

    const handleResize = () => {
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }

      timeoutId = window.setTimeout(() => {
        callback();
        timeoutId = null;
      }, delay);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
      window.removeEventListener('resize', handleResize);
    };
  }, [callback, delay]);
}

/**
 * Hook to detect idle time (for prefetching)
 */
export function useIdle(timeout: number = 5000): boolean {
  const [isIdle, setIsIdle] = useState(false);

  useEffect(() => {
    let timeoutId: number;

    const handleActivity = () => {
      setIsIdle(false);
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => setIsIdle(true), timeout);
    };

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach((event) => document.addEventListener(event, handleActivity));

    timeoutId = window.setTimeout(() => setIsIdle(true), timeout);

    return () => {
      events.forEach((event) => document.removeEventListener(event, handleActivity));
      window.clearTimeout(timeoutId);
    };
  }, [timeout]);

  return isIdle;
}

/**
 * Hook to prefetch data when component is likely to be visited
 */
export function usePrefetch<T>(
  fetchFn: () => Promise<T>,
  deps: DependencyList = []
) {
  const isIdle = useIdle();

  useEffect(() => {
    if (isIdle) {
      fetchFn().catch(() => {
        // Prefetch failures are silent
      });
    }
  }, [isIdle, ...deps]);
}
