/**
 * Profile page for current user
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../../core/hooks/useAuth';
import Alert from '../../../shared/components/ui/Alert';
import DataState from '../../../shared/components/feedback/DataState';
import { UserProfile, UserProfileEdit } from '../components';
import { useUpdateProfile, useUserProfile } from '../hooks';
import type { UpdateProfileFormValues } from '../types';

const ProfilePage: React.FC = () => {
  const { t } = useTranslation('users');
  const { user } = useAuth();
  const userId = user?.id;
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const { data, isPending, error, refetch } = useUserProfile(userId);
  const { mutateAsync, isPending: isUpdating, error: updateError } = useUpdateProfile(userId);

  const handleSubmit = async (values: UpdateProfileFormValues) => {
    await mutateAsync(values);
    setSuccessMessage(t('profilePage.profileUpdated'));
    await refetch();
  };

  if (!userId) return <Alert variant="warning" description={t('profilePage.noSession')} />;

  return (
    <DataState
      isLoading={isPending}
      error={error}
      isEmpty={!data}
      onRetry={refetch}
      emptyTitle={t('profilePage.failedToLoadProfile')}
    >
      <div className="space-y-6 p-6">
        <UserProfile profile={data!} />
        <UserProfileEdit
          profile={data!}
          onSubmit={handleSubmit}
          isSubmitting={isUpdating}
          apiError={updateError ?? null}
          successMessage={successMessage}
        />
      </div>
    </DataState>
  );
};

export default ProfilePage;

