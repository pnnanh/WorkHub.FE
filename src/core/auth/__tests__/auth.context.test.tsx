/**
 * Integration tests for AuthProvider / auth context
 *
 * These tests verify the authentication orchestration logic that was hardened
 * during the Deep Production Review:
 *
 * 1. Session restore on mount — when a refresh token exists the provider
 *    silently refreshes and fetches the full user profile before setting
 *    isAuthenticated:true. This prevents role-hydration races.
 *
 * 2. Login flow — isAuthenticated is only set after /users/me succeeds,
 *    so PrivateRoute role-guards never see an empty-roles window.
 *
 * 3. Logout — clears state and React Query cache.
 *
 * 4. session-expired event — dispatched by the Axios interceptor when a
 *    token refresh fails mid-flight; provider clears state and cache.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import { server } from '@/test/msw/server';
import { http, HttpResponse } from 'msw';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createSuccessResponse, createErrorResponse } from '@/test/msw/response-helpers';
import { AuthProvider, useAuthContext } from '../auth.context';
import { AuthService } from '../auth.service';
import { API_PREFIX } from '@/test/msw/constants';
import { UserRole, type User } from '@/core/types/auth.types';

// ─── Shared test helpers ─────────────────────────────────────────────────────

const mockUser: User = {
  id: 'user-1',
  email: 'test@example.com',
  firstName: 'Test',
  lastName: 'User',
  fullName: 'Test User',
  roles: [UserRole.Member],
  isActive: true,
  isEmailVerified: true,
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const Wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>{children}</AuthProvider>
    </QueryClientProvider>
  );
  return { Wrapper, queryClient };
};

/** Small probe component that exposes auth state to the test DOM. */
const AuthStateProbe: React.FC = () => {
  const { isAuthenticated, isLoading, user, error } = useAuthContext();
  return (
    <>
      <div data-testid="authenticated">{String(isAuthenticated)}</div>
      <div data-testid="loading">{String(isLoading)}</div>
      <div data-testid="user">{user?.email ?? 'null'}</div>
      <div data-testid="error">{error ?? 'null'}</div>
    </>
  );
};

// ─── MSW shortcuts ────────────────────────────────────────────────────────────

const mockRefreshSuccess = () =>
  server.use(
    http.post(`${API_PREFIX}/auth/refresh`, () =>
      HttpResponse.json(
        createSuccessResponse({
          accessToken: 'new-at',
          refreshToken: 'new-rt',
          expiresIn: 3600,
        })
      )
    )
  );

const mockRefreshFailure = () =>
  server.use(
    http.post(`${API_PREFIX}/auth/refresh`, () =>
      HttpResponse.json(createErrorResponse('Invalid refresh token', 401, 'Auth.InvalidRefreshToken'), {
        status: 401,
      })
    )
  );

const mockMeSuccess = () =>
  server.use(
    http.get(`${API_PREFIX}/users/me`, () =>
      HttpResponse.json(createSuccessResponse<User>(mockUser))
    )
  );

const mockMeFailure = () =>
  server.use(
    http.get(`${API_PREFIX}/users/me`, () =>
      HttpResponse.json(createErrorResponse('Unauthorized', 401), { status: 401 })
    )
  );

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('AuthProvider', () => {
  beforeEach(() => {
    AuthService.clearAll();
  });

  afterEach(() => {
    AuthService.clearAll();
  });

  // ─── Session restore ─────────────────────────────────────────────────────

  describe('session restore on mount', () => {
    it('starts as loading=false, authenticated=false when no refresh token', async () => {
      const { Wrapper } = createWrapper();
      render(
        <Wrapper>
          <AuthStateProbe />
        </Wrapper>
      );

      // No stored session — should resolve immediately
      await waitFor(() => {
        expect(screen.getByTestId('loading').textContent).toBe('false');
      });
      expect(screen.getByTestId('authenticated').textContent).toBe('false');
      expect(screen.getByTestId('user').textContent).toBe('null');
    });

    it('restores session when refresh token exists and /users/me succeeds', async () => {
      // Plant a refresh token in storage to simulate a returning user
      AuthService.saveTokens({ accessToken: 'old-at', refreshToken: 'mock-refresh-token', expiresIn: 0 });

      mockRefreshSuccess();
      mockMeSuccess();

      const { Wrapper } = createWrapper();
      render(
        <Wrapper>
          <AuthStateProbe />
        </Wrapper>
      );

      // Wait for the restore to finish
      await waitFor(() => {
        expect(screen.getByTestId('loading').textContent).toBe('false');
      });

      expect(screen.getByTestId('authenticated').textContent).toBe('true');
      expect(screen.getByTestId('user').textContent).toBe(mockUser.email);
    });

    it('clears state when token refresh fails during restore', async () => {
      AuthService.saveTokens({ accessToken: 'old-at', refreshToken: 'bad-token', expiresIn: 0 });

      mockRefreshFailure();

      const { Wrapper } = createWrapper();
      render(
        <Wrapper>
          <AuthStateProbe />
        </Wrapper>
      );

      await waitFor(() => {
        expect(screen.getByTestId('loading').textContent).toBe('false');
      });

      expect(screen.getByTestId('authenticated').textContent).toBe('false');
      expect(screen.getByTestId('user').textContent).toBe('null');
    });

    it('clears state when /users/me fails after successful refresh', async () => {
      AuthService.saveTokens({ accessToken: 'old-at', refreshToken: 'mock-refresh-token', expiresIn: 0 });

      mockRefreshSuccess();
      mockMeFailure();

      const { Wrapper } = createWrapper();
      render(
        <Wrapper>
          <AuthStateProbe />
        </Wrapper>
      );

      await waitFor(() => {
        expect(screen.getByTestId('loading').textContent).toBe('false');
      });

      expect(screen.getByTestId('authenticated').textContent).toBe('false');
    });
  });

  // ─── Login flow ──────────────────────────────────────────────────────────

  describe('login', () => {
    it('sets isAuthenticated=true with full user after successful login + profile fetch', async () => {
      mockMeSuccess();

      const { Wrapper } = createWrapper();

      const LoginTrigger: React.FC = () => {
        const { login, isAuthenticated, user } = useAuthContext();
        return (
          <>
            <button
              onClick={() => login({ email: 'test@example.com', password: 'password' })}
            >
              Login
            </button>
            <div data-testid="authenticated">{String(isAuthenticated)}</div>
            <div data-testid="user-email">{user?.email ?? 'null'}</div>
            <div data-testid="user-roles">{user?.roles.join(',') ?? 'null'}</div>
          </>
        );
      };

      const { getByText } = render(
        <Wrapper>
          <LoginTrigger />
        </Wrapper>
      );

      fireEvent.click(getByText('Login'));

      await waitFor(() => {
        expect(screen.getByTestId('authenticated').textContent).toBe('true');
      });

      // Roles come from /users/me, not from login response
      expect(screen.getByTestId('user-roles').textContent).toBe(UserRole.Member);
    });

    it('sets error state when credentials are incorrect', async () => {
      const { Wrapper } = createWrapper();

      const LoginTrigger: React.FC = () => {
        const { login, error } = useAuthContext();
        return (
          <>
            <button
              onClick={() => login({ email: 'test@example.com', password: 'wrong-password' })}
            >
              Login
            </button>
            <div data-testid="error">{error ?? 'null'}</div>
          </>
        );
      };

      const { getByText } = render(
        <Wrapper>
          <LoginTrigger />
        </Wrapper>
      );

      fireEvent.click(getByText('Login'));

      await waitFor(() => {
        expect(screen.getByTestId('error').textContent).not.toBe('null');
      });
      expect(screen.getByTestId('error').textContent).toContain('Invalid email or password');
    });
  });

  // ─── Logout ──────────────────────────────────────────────────────────────

  describe('logout', () => {
    it('resets auth state after logout', async () => {
      // Start with an authenticated session
      AuthService.saveTokens({ accessToken: 'at', refreshToken: 'mock-refresh-token', expiresIn: 3600 });
      mockRefreshSuccess();
      mockMeSuccess();

      const { Wrapper } = createWrapper();

      const LogoutTrigger: React.FC = () => {
        const { logout, isAuthenticated } = useAuthContext();
        return (
          <>
            <button onClick={() => logout()}>Logout</button>
            <div data-testid="authenticated">{String(isAuthenticated)}</div>
          </>
        );
      };

      const { getByText } = render(
        <Wrapper>
          <LogoutTrigger />
        </Wrapper>
      );

      // Wait for session to restore
      await waitFor(() => {
        expect(screen.getByTestId('authenticated').textContent).toBe('true');
      });

      fireEvent.click(getByText('Logout'));

      await waitFor(() => {
        expect(screen.getByTestId('authenticated').textContent).toBe('false');
      });
    });
  });

  // ─── session-expired event ───────────────────────────────────────────────

  describe('auth:session-expired event', () => {
    it('clears auth state when session-expired event is dispatched', async () => {
      // Start authenticated
      AuthService.saveTokens({ accessToken: 'at', refreshToken: 'mock-refresh-token', expiresIn: 3600 });
      mockRefreshSuccess();
      mockMeSuccess();

      const { Wrapper } = createWrapper();
      render(
        <Wrapper>
          <AuthStateProbe />
        </Wrapper>
      );

      await waitFor(() => {
        expect(screen.getByTestId('authenticated').textContent).toBe('true');
      });

      // Simulate axios interceptor dispatching the event
      act(() => {
        window.dispatchEvent(new Event('auth:session-expired'));
      });

      await waitFor(() => {
        expect(screen.getByTestId('authenticated').textContent).toBe('false');
      });
      expect(screen.getByTestId('user').textContent).toBe('null');
    });
  });
});
