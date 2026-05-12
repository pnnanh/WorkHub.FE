import { http, HttpResponse } from 'msw';
import {
  type LoginRequest,
  type LoginResponse,
  type RegisterRequest,
  type ForgotPasswordRequest,
  type ResetPasswordRequest,
  type VerifyEmailRequest,
  type RefreshTokenRequest,
  type ChangePasswordRequest,
  type User,
  UserRole,
} from '@/core/types/auth.types';
import { createErrorResponse, createSuccessResponse } from '../response-helpers';
import { API_PREFIX } from '../constants';

const mockUser: User = {
  id: 'user-1',
  email: 'test@example.com',
  firstName: 'Test',
  lastName: 'User',
  fullName: 'Test User',
  roles: [UserRole.Member],
  isActive: true,
  isEmailVerified: true,
  phoneNumber: '+1234567890',
  createdAt: new Date('2024-01-01').toISOString(),
  updatedAt: new Date('2024-03-01').toISOString(),
};

const buildLoginResponse = (): LoginResponse => ({
  accessToken: 'mock-access-token',
  refreshToken: 'mock-refresh-token',
  expiresAt: new Date(Date.now() + 3600000).toISOString(),
  userId: mockUser.id,
  email: mockUser.email,
  firstName: mockUser.firstName,
  lastName: mockUser.lastName,
});

export const authHandlers = [
  http.post(`${API_PREFIX}/auth/login`, async ({ request }) => {
    const body = (await request.json()) as LoginRequest;

    if (body.email === mockUser.email && body.password === 'password') {
      return HttpResponse.json(createSuccessResponse<LoginResponse>(buildLoginResponse()));
    }

    return HttpResponse.json(createErrorResponse('Invalid email or password', 401, 'Auth.InvalidCredentials'), {
      status: 401,
    });
  }),

  http.post(`${API_PREFIX}/auth/register`, async ({ request }) => {
    const body = (await request.json()) as RegisterRequest;

    const newUser: User = {
      id: `user-${Date.now()}`,
      email: body.email,
      firstName: body.firstName,
      lastName: body.lastName,
      fullName: `${body.firstName} ${body.lastName}`,
      roles: [UserRole.Member],
      isActive: true,
      isEmailVerified: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return HttpResponse.json(createSuccessResponse<User>(newUser), { status: 201 });
  }),

  http.post(`${API_PREFIX}/auth/logout`, () => {
    return HttpResponse.json(createSuccessResponse<void>(undefined));
  }),

  http.post(`${API_PREFIX}/auth/refresh`, async ({ request }) => {
    const body = (await request.json()) as RefreshTokenRequest;

    if (body.refreshToken === 'mock-refresh-token') {
      return HttpResponse.json(
        createSuccessResponse({
          accessToken: 'new-mock-access-token',
          refreshToken: 'new-mock-refresh-token',
          expiresAt: new Date(Date.now() + 3600000).toISOString(),
        })
      );
    }

    return HttpResponse.json(createErrorResponse('Invalid refresh token', 401, 'Auth.InvalidRefreshToken'), {
      status: 401,
    });
  }),

  http.post(`${API_PREFIX}/auth/forgot-password`, async ({ request }) => {
    const body = (await request.json()) as ForgotPasswordRequest;
    void body;
    return HttpResponse.json(createSuccessResponse<void>(undefined));
  }),

  http.post(`${API_PREFIX}/auth/reset-password`, async ({ request }) => {
    const body = (await request.json()) as ResetPasswordRequest;

    if (body.token === 'valid-reset-token') {
      return HttpResponse.json(createSuccessResponse<void>(undefined));
    }

    return HttpResponse.json(createErrorResponse('Invalid or expired reset token', 400, 'User.InvalidToken'), {
      status: 400,
    });
  }),

  http.post(`${API_PREFIX}/auth/verify-email`, async ({ request }) => {
    const body = (await request.json()) as VerifyEmailRequest;

    if (body.verificationToken === 'valid-verification-token') {
      return HttpResponse.json(createSuccessResponse<void>(undefined));
    }

    return HttpResponse.json(createErrorResponse('Invalid or expired verification token', 400, 'User.InvalidToken'), {
      status: 400,
    });
  }),

  http.put(`${API_PREFIX}/auth/change-password`, async ({ request }) => {
    const body = (await request.json()) as ChangePasswordRequest;

    if (body.currentPassword !== 'oldpassword') {
      return HttpResponse.json(createErrorResponse('Current password is incorrect', 400, 'User.InvalidPassword'), {
        status: 400,
      });
    }

    return HttpResponse.json(createSuccessResponse<void>(undefined));
  }),
];
