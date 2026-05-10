/**
 * Account Settings Component
 * Manage account information, email, password, and profile
 */

import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { User } from '../../../core/types/auth.types';
import { useAuth } from '../../../core/hooks/useAuth';
import { useUpdateProfile, useUserProfile } from '../../users/hooks';
import { changePassword } from '../../auth/api';
import { createClientApiError, ensureApiResponseSuccess, useApiMutation } from '../../../core/hooks/useApi';
import type { ApiError } from '../../../core/types/api.types';
import { deactivateUser } from '../../users/api';
import { useDialog } from '@/shared/components/ui';

interface AccountSettingsProps {
  user: User | null;
}

const AccountSettings: React.FC<AccountSettingsProps> = ({ user }) => {
  const { t } = useTranslation('settings');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const { confirm } = useDialog();

  const { updateUser, logout } = useAuth();
  const { data: profile } = useUserProfile(user?.id);
  const updateProfile = useUpdateProfile(user?.id);

  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phoneNumber: user?.phoneNumber || '',
    bio: '',
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const syncProfileFromServer = useCallback((serverProfile: NonNullable<typeof profile>) => {
    setProfileForm((prev) => ({
      ...prev,
      firstName: serverProfile.firstName || prev.firstName,
      lastName: serverProfile.lastName || prev.lastName,
      phoneNumber: serverProfile.phoneNumber || '',
      bio: serverProfile.bio || '',
    }));
  }, []);

  const syncProfileFromUser = useCallback((authUser: User) => {
    setProfileForm((prev) => ({
      ...prev,
      firstName: authUser.firstName || prev.firstName,
      lastName: authUser.lastName || prev.lastName,
      phoneNumber: authUser.phoneNumber || prev.phoneNumber,
    }));
  }, []);

  useEffect(() => {
    if (profile) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      syncProfileFromServer(profile);
    }
  }, [profile, syncProfileFromServer]);

  useEffect(() => {
    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      syncProfileFromUser(user);
    }
  }, [user, syncProfileFromUser]);

  const changePasswordMutation = useApiMutation<void, ApiError, typeof passwordForm>({
    mutationFn: async (payload) => {
      const response = await changePassword(payload);
      ensureApiResponseSuccess(response, 'Failed to change password');
    },
  });

  const deactivateMutation = useApiMutation<void, ApiError, void>({
    mutationFn: async () => {
      if (!user?.id) throw createClientApiError('User ID is required', { code: 'General.BadRequest', statusCode: 400 });
      const response = await deactivateUser(user.id);
      ensureApiResponseSuccess(response, 'Failed to deactivate account');
    },
  });

  if (!user) {
    return <div className="text-muted-foreground">{t('accountSettings.loading')}</div>;
  }

  const handleProfileSave = async () => {
    setMessage(null);
    await updateProfile.mutateAsync({
      firstName: profileForm.firstName,
      lastName: profileForm.lastName,
      phoneNumber: profileForm.phoneNumber || undefined,
      bio: profileForm.bio || undefined,
    });
    updateUser({
      ...user,
      firstName: profileForm.firstName,
      lastName: profileForm.lastName,
      phoneNumber: profileForm.phoneNumber || undefined,
    });
    setIsEditingProfile(false);
    setMessage(t('accountSettings.profileUpdated'));
  };

  const handlePasswordSave = async () => {
    setMessage(null);
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setMessage(t('accountSettings.passwordMismatch'));
      return;
    }
    await changePasswordMutation.mutateAsync(passwordForm);
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setIsChangingPassword(false);
    setMessage(t('accountSettings.passwordUpdated'));
  };

  const handleDeactivateAccount = async () => {
    const isConfirmed = await confirm({
      description: t('accountSettings.deactivateConfirm'),
      confirmLabel: t('accountSettings.deactivateAccount'),
      variant: 'destructive',
    });

    if (!isConfirmed) return;
    await deactivateMutation.mutateAsync();
    await logout();
  };

  return (
    <div className="space-y-8">
      {/* Profile Information */}
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-4">{t('accountSettings.profileInfo')}</h2>
        {message && <div className="text-sm text-primary mb-3">{message}</div>}
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t('accountSettings.firstName')}
              </label>
              <input
                type="text"
                value={profileForm.firstName}
                onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                disabled={!isEditingProfile}
                className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-ring disabled:bg-muted disabled:text-muted-foreground"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t('accountSettings.lastName')}
              </label>
              <input
                type="text"
                value={profileForm.lastName}
                onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                disabled={!isEditingProfile}
                className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-ring disabled:bg-muted disabled:text-muted-foreground"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              {t('accountSettings.phoneNumber')}
            </label>
            <input
              type="tel"
              value={profileForm.phoneNumber}
              onChange={(e) => setProfileForm({ ...profileForm, phoneNumber: e.target.value })}
              disabled={!isEditingProfile}
              className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-ring disabled:bg-muted disabled:text-muted-foreground"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              {t('accountSettings.bio')}
            </label>
            <textarea
              rows={3}
              value={profileForm.bio}
              onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
              disabled={!isEditingProfile}
              className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-ring disabled:bg-muted disabled:text-muted-foreground"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">{t('accountSettings.email')}</label>
            <input
              type="email"
              defaultValue={user.email}
              disabled
              className="w-full px-4 py-2 border border-border rounded-lg bg-muted text-muted-foreground"
            />
            <p className="text-sm text-muted-foreground mt-1">
              {t('accountSettings.emailNote')}
            </p>
          </div>
          <div className="flex gap-3">
            {!isEditingProfile ? (
              <button
                onClick={() => setIsEditingProfile(true)}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
              >
                {t('accountSettings.editProfile')}
              </button>
            ) : (
              <>
                <button
                  onClick={handleProfileSave}
                  disabled={updateProfile.isPending}
                  className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50"
                >
                  {updateProfile.isPending ? t('accountSettings.saving') : t('accountSettings.saveChanges')}
                </button>
                <button
                  onClick={() => setIsEditingProfile(false)}
                  className="px-4 py-2 bg-card text-foreground border border-border rounded-lg hover:bg-muted"
                >
                  {t('accountSettings.cancel')}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <hr className="border-border" />

      {/* Change Password */}
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-4">{t('accountSettings.changePassword')}</h2>
        {!isChangingPassword ? (
          <button
            onClick={() => setIsChangingPassword(true)}
            className="px-4 py-2 bg-card text-foreground border border-border rounded-lg hover:bg-muted"
          >
            {t('accountSettings.changePassword')}
          </button>
        ) : (
          <div className="space-y-4 max-w-md">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t('accountSettings.currentPassword')}
              </label>
              <input
                type="password"
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-ring"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t('accountSettings.newPassword')}
              </label>
              <input
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-ring"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t('accountSettings.confirmPassword')}
              </label>
              <input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-ring"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={handlePasswordSave}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
                disabled={changePasswordMutation.isPending}
              >
                {changePasswordMutation.isPending ? t('accountSettings.updating') : t('accountSettings.updatePassword')}
              </button>
              <button
                onClick={() => setIsChangingPassword(false)}
                className="px-4 py-2 bg-card text-foreground border border-border rounded-lg hover:bg-muted"
              >
                {t('accountSettings.cancel')}
              </button>
            </div>
          </div>
        )}
      </div>

      <hr className="border-border" />

      {/* Danger Zone */}
      <div>
        <h2 className="text-xl font-semibold text-red-600 mb-4">{t('accountSettings.dangerZone')}</h2>
        <div className="border border-red-200 rounded-lg p-4 bg-red-50">
          <h3 className="font-semibold text-foreground mb-2">{t('accountSettings.deleteAccount')}</h3>
          <p className="text-sm text-muted-foreground mb-4">
            {t('accountSettings.deleteWarning')}
          </p>
          <button
            onClick={handleDeactivateAccount}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            disabled={deactivateMutation.isPending}
          >
            {deactivateMutation.isPending ? t('accountSettings.processing') : t('accountSettings.deleteAccount')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AccountSettings;


