/**
 * User Detail Page
 * Displays detailed information about a specific user
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getUserProfile } from '../api/users.api';
import ROUTES from '../../../config/routes.config';
import { useAuth } from '../../../core/hooks/useAuth';
import { UserRole } from '../../../core/types/auth.types';
import { UserStatus } from '../types';
import { useActivateUser, useDeactivateUser } from '../hooks';
import Button from '../../../shared/components/ui/Button';
import { formatLocaleDate } from '@/core/utils/date.utils';
import { useDialog } from '@/shared/components/ui';

const UserDetailPage: React.FC = () => {
  const { t } = useTranslation('users');
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const { confirm, prompt } = useDialog();

  const activateUser = useActivateUser(id);
  const deactivateUser = useDeactivateUser(id);

  const isAdmin = currentUser?.roles.includes(UserRole.Admin);

  const { data: user, isLoading, error } = useQuery({
    queryKey: ['user', id],
    queryFn: () => getUserProfile(id!).then((res) => res.value),
    enabled: !!id,
  });

  const handleActivate = async () => {
    const isConfirmed = await confirm({
      description: t('detail.confirmActivate'),
      confirmLabel: t('detail.activateUser'),
    });

    if (isConfirmed) {
      await activateUser.mutateAsync();
    }
  };

  const handleDeactivate = async () => {
    const reason = await prompt({
      title: t('detail.deactivateUser'),
      description: t('detail.deactivateReasonPrompt'),
      confirmLabel: t('detail.deactivateUser'),
      inputLabel: t('detail.deactivateUser'),
      multiline: true,
    });

    if (reason !== null) {
      await deactivateUser.mutateAsync({ reason });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">{t('detail.loading')}</p>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="text-red-800 font-semibold mb-2">{t('detail.errorLoading')}</h3>
          <p className="text-red-600">
            {error ? t('detail.failedToLoad') : t('detail.userNotFound')}
          </p>
          <button
            onClick={() => navigate(ROUTES.USERS)}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            {t('detail.backToUsers')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <button
          onClick={() => navigate(ROUTES.USERS)}
          className="flex items-center text-muted-foreground hover:text-foreground"
        >
          <svg
            className="w-5 h-5 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          {t('detail.backToUsers')}
        </button>

        {isAdmin && user.id !== currentUser?.id && (
          <div className="flex gap-2">
            {user.status === UserStatus.Active ? (
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDeactivate}
                isLoading={deactivateUser.isPending}
              >
                {t('detail.deactivateUser')}
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={handleActivate}
                isLoading={activateUser.isPending}
              >
                {t('detail.activateUser')}
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Profile Card */}
      <div className="bg-card rounded-lg shadow-md overflow-hidden mb-6">
        <div className="h-32 bg-linear-to-r from-blue-500 to-blue-600"></div>
        <div className="px-6 pb-6">
          <div className="flex items-end -mt-16 mb-4">
            <div className="w-32 h-32 rounded-full border-4 border-card bg-muted flex items-center justify-center text-4xl font-bold text-muted-foreground">
              {user.firstName?.charAt(0).toUpperCase()}
              {user.lastName?.charAt(0).toUpperCase()}
            </div>
            <div className="ml-6 mb-4">
              <h1 className="text-3xl font-bold text-foreground">
                {user.firstName} {user.lastName}
              </h1>
              <p className="text-muted-foreground">{user.email}</p>
            </div>
          </div>

          {/* User Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <div>
              <h3 className="text-sm font-semibold text-muted-foreground uppercase mb-2">
                {t('detail.contactInformation')}
              </h3>
              <div className="space-y-2">
                <div>
                  <span className="text-sm text-muted-foreground">{t('detail.email')}:</span>
                  <p className="text-foreground">{user.email}</p>
                </div>
                {user.phoneNumber && (
                  <div>
                    <span className="text-sm text-muted-foreground">{t('detail.phone')}:</span>
                    <p className="text-foreground">{user.phoneNumber}</p>
                  </div>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-muted-foreground uppercase mb-2">
                {t('detail.accountDetails')}
              </h3>
              <div className="space-y-2">
                <div>
                  <span className="text-sm text-muted-foreground">{t('detail.status')}:</span>
                  <p className="text-foreground">
                    <span
                      className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${user.status === 'Active'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                        }`}
                    >
                      {t(`list.status.${user.status.toLowerCase()}`)}
                    </span>
                  </p>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">{t('detail.memberSince')}:</span>
                  <p className="text-foreground">
                    {user.createdAt && formatLocaleDate(user.createdAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Teams */}
        <div className="bg-card rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">{t('detail.teams')}</h3>
          <p className="text-muted-foreground text-sm">
            {t('detail.teamsPlaceholder')}
          </p>
        </div>

        {/* Recent Activity */}
        <div className="bg-card rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            {t('detail.recentActivity')}
          </h3>
          <p className="text-muted-foreground text-sm">
            {t('detail.recentActivityPlaceholder')}
          </p>
        </div>
      </div>
    </div>
  );
};

export default UserDetailPage;


