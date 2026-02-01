import { useEffect } from 'react';
import i18n from '../../config/i18n.config';
import { useAuth } from '../hooks/useAuth';
import { useUserPreferences } from '../../modules/users/hooks';
import { useAccessibilityPreferences } from '../accessibility/AccessibilityProvider';

const PreferencesSync = () => {
  const { user } = useAuth();
  const { data: preferences } = useUserPreferences(user?.id);
  const { setHighContrastEnabled, setReducedMotionEnabled } = useAccessibilityPreferences();

  useEffect(() => {
    if (preferences?.language) {
      i18n.changeLanguage(preferences.language);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('i18nextLng', preferences.language);
      }
    }
  }, [preferences?.language]);

  useEffect(() => {
    if (preferences?.highContrast !== undefined) {
      setHighContrastEnabled(Boolean(preferences.highContrast));
    }
  }, [preferences?.highContrast, setHighContrastEnabled]);

  useEffect(() => {
    if (preferences?.reduceMotion !== undefined) {
      setReducedMotionEnabled(Boolean(preferences.reduceMotion));
    }
  }, [preferences?.reduceMotion, setReducedMotionEnabled]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const theme = preferences?.theme || 'light';
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const isDark = theme === 'dark' || (theme === 'auto' && media.matches);
      root.classList.toggle('dark', isDark);
      root.style.colorScheme = isDark ? 'dark' : 'light';
    };

    applyTheme();

    if (theme === 'auto') {
      media.addEventListener('change', applyTheme);
      return () => media.removeEventListener('change', applyTheme);
    }

    return undefined;
  }, [preferences?.theme]);

  return null;
};

export default PreferencesSync;
