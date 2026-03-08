/**
 * Account Settings Component
 * Manage account information, email, password, and profile
 */

import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { User } from '../../../core/types/auth.types';
import { useAuth } from '../../../core/hooks/useAuth';
import { useUpdateProfile, useUserProfile } from '../../users/hooks';
import { changePassword } from '../../auth/api/auth.api';
import { useApiMutation } from '../../../core/hooks/useApi';
import { deactivateUser } from '../../users/api/users.api';

interface AccountSettingsProps {
  user: User | null;
}

const AccountSettings: React.FC<AccountSettingsProps> = ({ user }) => {
  const { t } = useTranslation('settings');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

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

  useEffect(() => {
    if (profile) {
      setProfileForm((prev) => ({
        ...prev,
        firstName: profile.firstName || prev.firstName,
        lastName: profile.lastName || prev.lastName,
        phoneNumber: profile.phoneNumber || '',
        bio: profile.bio || '',
      }));
    }
  }, [profile]);

  useEffect(() => {
    if (user) {
      setProfileForm((prev) => ({
        ...prev,
        firstName: user.firstName || prev.firstName,
        lastName: user.lastName || prev.lastName,
        phoneNumber: user.phoneNumber || prev.phoneNumber,
      }));
    }
  }, [user]);

  const changePasswordMutation = useApiMutation<void, Error, typeof passwordForm>({
    mutationFn: async (payload) => {
      const response = await changePassword(payload);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to change password');
      }
    },
  });

  const deactivateMutation = useApiMutation<void, Error, void>({
    mutationFn: async () => {
      if (!user?.id) throw new Error('User ID is required');
      const response = await deactivateUser(user.id);
      if (!response.isSuccess) {
        throw new Error(response.error?.message || 'Failed to deactivate account');
      }
    },
  });

  if (!user) {
    return <div className="text-gray-600">{t('accountSettings.loading')}</div>;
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
    if (!window.confirm(t('accountSettings.deactivateConfirm'))) return;
    await deactivateMutation.mutateAsync();
    await logout();
  };

  return (
    <div className="space-y-8">
      {/* Profile Information */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">{t('accountSettings.profileInfo')}</h2>
        {message && <div className="text-sm text-blue-600 mb-3">{message}</div>}
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('accountSettings.firstName')}
              </label>
              <input
                type="text"
                value={profileForm.firstName}
                onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                disabled={!isEditingProfile}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('accountSettings.lastName')}
              </label>
              <input
                type="text"
                value={profileForm.lastName}
                onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                disabled={!isEditingProfile}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('accountSettings.phoneNumber')}
            </label>
            <input
              type="tel"
              value={profileForm.phoneNumber}
              onChange={(e) => setProfileForm({ ...profileForm, phoneNumber: e.target.value })}
              disabled={!isEditingProfile}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('accountSettings.bio')}
            </label>
            <textarea
              rows={3}
              value={profileForm.bio}
              onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
              disabled={!isEditingProfile}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{t('accountSettings.email')}</label>
            <input
              type="email"
              defaultValue={user.email}
              disabled
              className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
            />
            <p className="text-sm text-gray-500 mt-1">
              {t('accountSettings.emailNote')}
            </p>
          </div>
          <div className="flex gap-3">
            {!isEditingProfile ? (
              <button
                onClick={() => setIsEditingProfile(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                {t('accountSettings.editProfile')}
              </button>
            ) : (
              <>
                <button
                  onClick={handleProfileSave}
                  disabled={updateProfile.isPending}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {updateProfile.isPending ? t('accountSettings.saving') : t('accountSettings.saveChanges')}
                </button>
                <button
                  onClick={() => setIsEditingProfile(false)}
                  className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  {t('accountSettings.cancel')}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <hr className="border-gray-200" />

      {/* Change Password */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">{t('accountSettings.changePassword')}</h2>
        {!isChangingPassword ? (
          <button
            onClick={() => setIsChangingPassword(true)}
            className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            {t('accountSettings.changePassword')}
          </button>
        ) : (
          <div className="space-y-4 max-w-md">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('accountSettings.currentPassword')}
              </label>
              <input
                type="password"
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('accountSettings.newPassword')}
              </label>
              <input
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('accountSettings.confirmPassword')}
              </label>
              <input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={handlePasswordSave}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                disabled={changePasswordMutation.isPending}
              >
                {changePasswordMutation.isPending ? t('accountSettings.updating') : t('accountSettings.updatePassword')}
              </button>
              <button
                onClick={() => setIsChangingPassword(false)}
                className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                {t('accountSettings.cancel')}
              </button>
            </div>
          </div>
        )}
      </div>

      <hr className="border-gray-200" />

      {/* Danger Zone */}
      <div>
        <h2 className="text-xl font-semibold text-red-600 mb-4">{t('accountSettings.dangerZone')}</h2>
        <div className="border border-red-200 rounded-lg p-4 bg-red-50">
          <h3 className="font-semibold text-gray-900 mb-2">{t('accountSettings.deleteAccount')}</h3>
          <p className="text-sm text-gray-600 mb-4">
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
