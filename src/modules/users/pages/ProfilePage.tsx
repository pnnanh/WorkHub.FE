/**
 * Profile page for current user
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../../core/hooks/useAuth';
import Alert from '../../../shared/components/ui/Alert';
import Spinner from '../../../shared/components/ui/Spinner';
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
  if (isPending) return <div className="p-6"><Spinner /></div>;
  if (error || !data) return <Alert variant="error" description={error?.message || t('profilePage.failedToLoadProfile')} />;

  return (
    <div className="space-y-6 p-6">
      <UserProfile profile={data} />
      <UserProfileEdit
        profile={data}
        onSubmit={handleSubmit}
        isSubmitting={isUpdating}
        errorMessage={updateError?.message || null}
        successMessage={successMessage}
      />
    </div>
  );
};

export default ProfilePage;

