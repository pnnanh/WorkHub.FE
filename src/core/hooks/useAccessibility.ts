/**
 * Accessibility utilities and hooks
 */

import { useEffect, useRef, createElement, type RefObject } from 'react';

/**
 * Focus trap hook - keeps focus within an element
 */
export function useFocusTrap(active: boolean = true): RefObject<HTMLDivElement | null> {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!active || !ref.current) return;

    const element = ref.current;
    const focusableElements = element.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement?.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement?.focus();
        }
      }
    };

    element.addEventListener('keydown', handleTabKey);
    firstElement?.focus();

    return () => {
      element.removeEventListener('keydown', handleTabKey);
    };
  }, [active]);

  return ref;
}

/**
 * Keyboard navigation hook
 */
export function useKeyboardNavigation<T extends HTMLElement>(
  items: Array<T | null>,
  options: {
    onSelect?: (index: number) => void;
    loop?: boolean;
    orientation?: 'horizontal' | 'vertical';
  } = {}
) {
  const { onSelect, loop = true, orientation = 'vertical' } = options;
  const currentIndex = useRef(0);

  const handleKeyDown = (e: KeyboardEvent) => {
    const keys = orientation === 'vertical' ? ['ArrowUp', 'ArrowDown'] : ['ArrowLeft', 'ArrowRight'];
    const [prevKey, nextKey] = keys;

    if (e.key === prevKey) {
      e.preventDefault();
      currentIndex.current = loop
        ? (currentIndex.current - 1 + items.length) % items.length
        : Math.max(0, currentIndex.current - 1);
      items[currentIndex.current]?.focus();
    } else if (e.key === nextKey) {
      e.preventDefault();
      currentIndex.current = loop
        ? (currentIndex.current + 1) % items.length
        : Math.min(items.length - 1, currentIndex.current + 1);
      items[currentIndex.current]?.focus();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect?.(currentIndex.current);
    } else if (e.key === 'Home') {
      e.preventDefault();
      currentIndex.current = 0;
      items[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      currentIndex.current = items.length - 1;
      items[items.length - 1]?.focus();
    }
  };

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [items]);

  return currentIndex;
}

/**
 * Skip to content link component
 */
export function SkipToContent({
  targetId = 'main-content',
  label = 'Skip to main content',
}: {
  targetId?: string;
  label?: string;
}) {
  return createElement(
    'a',
    {
      href: `#${targetId}`,
      'data-skip-link': true,
      className:
        'sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded-md focus:shadow-lg',
    },
    label
  );
}

/**
 * Announce to screen readers
 */
export function announce(message: string, priority: 'polite' | 'assertive' = 'polite') {
  const announcement = document.createElement('div');
  announcement.setAttribute('role', 'status');
  announcement.setAttribute('aria-live', priority);
  announcement.setAttribute('aria-atomic', 'true');
  announcement.className = 'sr-only';
  announcement.textContent = message;

  document.body.appendChild(announcement);

  setTimeout(() => {
    document.body.removeChild(announcement);
  }, 1000);
}

/**
 * Generate unique ID for accessibility
 */
let idCounter = 0;
export function useId(prefix: string = 'id'): string {
  const id = useRef<string>(`${prefix}-${++idCounter}`);

  return id.current;
}

/**
 * ARIA live region hook
 */
export function useAriaLive(message: string | null, priority: 'polite' | 'assertive' = 'polite') {
  useEffect(() => {
    if (message) {
      announce(message, priority);
    }
  }, [message, priority]);
}
