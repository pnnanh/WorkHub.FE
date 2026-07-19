import { describe, expect, it, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render } from '@testing-library/react';
import PrivateRoute from '../PrivateRoute';
import { UserRole } from '@/core/types/auth.types';

vi.mock('@/core/hooks/useAuth');

import * as authModule from '@/core/hooks/useAuth';

const renderWithRoute = (ui: React.ReactElement, initialEntry = '/protected') => {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      {ui}
    </MemoryRouter>
  );
};

const buildAuthUser = (roles: UserRole[] = [UserRole.Member]) => ({
  id: 'user-1',
  email: 'user@test.com',
  firstName: 'Test',
  lastName: 'User',
  fullName: 'Test User',
  roles,
  isActive: true,
  isEmailVerified: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

const ProtectedContent = () => <div>Protected Content</div>;

const renderPrivateRoute = (requiredRoles?: UserRole[]) =>
  renderWithRoute(
    <Routes>
      <Route path="/login" element={<div>Login Page</div>} />
      <Route path="/403" element={<div>Forbidden Page</div>} />
      <Route element={<PrivateRoute requiredRoles={requiredRoles} />}>
        <Route path="/protected" element={<ProtectedContent />} />
      </Route>
    </Routes>
  );

describe('PrivateRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('role-guard: unauthenticated access', () => {
    it('redirects to login when user is not authenticated', () => {
      vi.spyOn(authModule, 'useAuth').mockReturnValue({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
        login: vi.fn(),
        register: vi.fn(),
        logout: vi.fn(),
        refreshToken: vi.fn(),
        updateUser: vi.fn(),
        clearError: vi.fn(),
      });

      renderPrivateRoute();

      expect(screen.getByText('Login Page')).toBeInTheDocument();
      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    });
  });

  describe('role-guard: loading state', () => {
    it('shows loading indicator while authentication is being verified', () => {
      vi.spyOn(authModule, 'useAuth').mockReturnValue({
        user: null,
        isAuthenticated: false,
        isLoading: true,
        error: null,
        login: vi.fn(),
        register: vi.fn(),
        logout: vi.fn(),
        refreshToken: vi.fn(),
        updateUser: vi.fn(),
        clearError: vi.fn(),
      });

      renderPrivateRoute();

      expect(screen.getByText('Verifying authentication...')).toBeInTheDocument();
      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    });
  });

  describe('role-guard: authenticated access without role requirement', () => {
    it('renders protected content when authenticated with no required roles', () => {
      vi.spyOn(authModule, 'useAuth').mockReturnValue({
        user: buildAuthUser([UserRole.Member]),
        isAuthenticated: true,
        isLoading: false,
        error: null,
        login: vi.fn(),
        register: vi.fn(),
        logout: vi.fn(),
        refreshToken: vi.fn(),
        updateUser: vi.fn(),
        clearError: vi.fn(),
      });

      renderPrivateRoute();

      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });
  });

  describe('role-guard: role-restricted access', () => {
    it('redirects to forbidden when authenticated user lacks required role', () => {
      vi.spyOn(authModule, 'useAuth').mockReturnValue({
        user: buildAuthUser([UserRole.Member]),
        isAuthenticated: true,
        isLoading: false,
        error: null,
        login: vi.fn(),
        register: vi.fn(),
        logout: vi.fn(),
        refreshToken: vi.fn(),
        updateUser: vi.fn(),
        clearError: vi.fn(),
      });

      renderPrivateRoute([UserRole.Admin]);

      expect(screen.getByText('Forbidden Page')).toBeInTheDocument();
      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    });

    it('renders protected content when authenticated user has a required role', () => {
      vi.spyOn(authModule, 'useAuth').mockReturnValue({
        user: buildAuthUser([UserRole.Admin]),
        isAuthenticated: true,
        isLoading: false,
        error: null,
        login: vi.fn(),
        register: vi.fn(),
        logout: vi.fn(),
        refreshToken: vi.fn(),
        updateUser: vi.fn(),
        clearError: vi.fn(),
      });

      renderPrivateRoute([UserRole.Admin]);

      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });

    it('renders protected content when user has one of multiple accepted roles', () => {
      vi.spyOn(authModule, 'useAuth').mockReturnValue({
        user: buildAuthUser([UserRole.Manager]),
        isAuthenticated: true,
        isLoading: false,
        error: null,
        login: vi.fn(),
        register: vi.fn(),
        logout: vi.fn(),
        refreshToken: vi.fn(),
        updateUser: vi.fn(),
        clearError: vi.fn(),
      });

      renderPrivateRoute([UserRole.Admin, UserRole.Manager]);

      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });
  });
});
