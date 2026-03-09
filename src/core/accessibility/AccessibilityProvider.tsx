import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { type SupportedLanguage } from '../../config/i18n.config';
import { announce } from '../hooks/useAccessibility';
/* eslint-disable react-refresh/only-export-components */

interface AccessibilityPreferences {
  lang: SupportedLanguage;
  dir: 'ltr' | 'rtl';
  highContrast: boolean;
  reducedMotion: boolean;
  toggleHighContrast: () => void;
  toggleReducedMotion: () => void;
  setHighContrastEnabled: (value: boolean) => void;
  setReducedMotionEnabled: (value: boolean) => void;
  focusSkipLink: () => void;
}

const STORAGE_KEYS = {
  contrast: 'workhub_accessibility_contrast',
  motion: 'workhub_accessibility_motion',
} as const;

const AccessibilityContext = createContext<AccessibilityPreferences | undefined>(undefined);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { i18n, t } = useTranslation('common');
  const normalizedLang = (i18n.language?.split('-')[0] || 'en') as SupportedLanguage;
  const dir: 'ltr' | 'rtl' = 'ltr';

  const [highContrast, setHighContrast] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const stored = window.localStorage.getItem(STORAGE_KEYS.contrast);
    return stored ? stored === 'true' : false;
  });

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const stored = window.localStorage.getItem(STORAGE_KEYS.motion);
    if (stored !== null) return stored === 'true';
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const hasAnnouncedContrast = useRef(false);
  const hasAnnouncedMotion = useRef(false);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.lang = normalizedLang;
    root.dir = dir;
  }, [dir, normalizedLang]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.classList.toggle('high-contrast', highContrast);
    window.localStorage.setItem(STORAGE_KEYS.contrast, String(highContrast));
    if (hasAnnouncedContrast.current) {
      const message = highContrast ? t('accessibility.announceContrastOn') : t('accessibility.announceContrastOff');
      announce(message);
    }
    hasAnnouncedContrast.current = true;
  }, [highContrast, t]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.classList.toggle('reduced-motion', reducedMotion);
    window.localStorage.setItem(STORAGE_KEYS.motion, String(reducedMotion));
    if (hasAnnouncedMotion.current) {
      const message = reducedMotion ? t('accessibility.announceMotionOn') : t('accessibility.announceMotionOff');
      announce(message);
    }
    hasAnnouncedMotion.current = true;
  }, [reducedMotion, t]);

  const toggleHighContrast = useCallback(() => setHighContrast((prev) => !prev), []);
  const toggleReducedMotion = useCallback(() => setReducedMotion((prev) => !prev), []);
  const setHighContrastEnabled = useCallback((value: boolean) => setHighContrast(value), []);
  const setReducedMotionEnabled = useCallback((value: boolean) => setReducedMotion(value), []);

  const focusSkipLink = useCallback(() => {
    if (typeof document === 'undefined') return;
    const skipLink = document.querySelector('[data-skip-link]') as HTMLAnchorElement | null;
    skipLink?.focus();
  }, []);

  useEffect(() => {
    const handleKeydown = (event: KeyboardEvent) => {
      if (!event.altKey || !event.shiftKey) return;
      const key = event.key.toLowerCase();

      if (key === 'h') {
        event.preventDefault();
        toggleHighContrast();
      }

      if (key === 'r') {
        event.preventDefault();
        toggleReducedMotion();
      }

      if (key === 's') {
        event.preventDefault();
        focusSkipLink();
      }
    };

    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  }, [focusSkipLink, toggleHighContrast, toggleReducedMotion]);

  const value = useMemo<AccessibilityPreferences>(
    () => ({
      lang: normalizedLang,
      dir,
      highContrast,
      reducedMotion,
      toggleHighContrast,
      toggleReducedMotion,
      setHighContrastEnabled,
      setReducedMotionEnabled,
      focusSkipLink,
    }),
    [
      dir,
      focusSkipLink,
      highContrast,
      normalizedLang,
      reducedMotion,
      toggleHighContrast,
      toggleReducedMotion,
      setHighContrastEnabled,
      setReducedMotionEnabled,
    ]
  );

  return <AccessibilityContext.Provider value={value}>{children}</AccessibilityContext.Provider>;
};

export function useAccessibilityPreferences(): AccessibilityPreferences {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error('useAccessibilityPreferences must be used within AccessibilityProvider');
  }
  return ctx;
}
