import { useEffect, useRef, useCallback } from 'react';
import { APP_CONFIG } from '../../config/app.config';
import { useAuth } from './useAuth';

const ACTIVITY_EVENTS = ['mousedown', 'keydown', 'touchstart', 'scroll'] as const;

/**
 * Hook that monitors user activity and triggers logout after inactivity timeout.
 * Uses APP_CONFIG.SESSION_TIMEOUT (default 30 minutes).
 *
 * `logout` is captured in a stable ref so `resetTimer` is never recreated when
 * auth state changes — preventing the timer from restarting on every state
 * update (e.g. every new chat message, typing indicator, etc.).
 */
export const useSessionTimeout = () => {
  const { isAuthenticated, logout } = useAuth();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep logout in a ref so resetTimer has a stable identity even as the
  // logout function identity changes (AuthContext rebuilds it on state updates).
  const logoutRef = useRef(logout);
  logoutRef.current = logout;

  const resetTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      logoutRef.current();
    }, APP_CONFIG.SESSION_TIMEOUT);
  // resetTimer depends only on the timeout duration, not on logout identity.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
