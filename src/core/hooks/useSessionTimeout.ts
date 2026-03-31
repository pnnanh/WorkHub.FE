import { useEffect, useRef, useCallback } from 'react';
import { APP_CONFIG } from '../../config/app.config';
import { useAuth } from './useAuth';

const ACTIVITY_EVENTS = ['mousedown', 'keydown', 'touchstart', 'scroll'] as const;

/**
 * Hook that monitors user activity and triggers logout after inactivity timeout.
 * Uses APP_CONFIG.SESSION_TIMEOUT (default 30 minutes).
 */
export const useSessionTimeout = () => {
  const { isAuthenticated, logout } = useAuth();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resetTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      if (isAuthenticated) {
        logout();
      }
    }, APP_CONFIG.SESSION_TIMEOUT);
  }, [isAuthenticated, logout]);

  useEffect(() => {
    if (!isAuthenticated) return;

    resetTimer();

    for (const event of ACTIVITY_EVENTS) {
      window.addEventListener(event, resetTimer, { passive: true });
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      for (const event of ACTIVITY_EVENTS) {
        window.removeEventListener(event, resetTimer);
      }
    };
  }, [isAuthenticated, resetTimer]);
};
