/**
 * Privacy Settings Component
 * Manage privacy, security, and data preferences
 */

import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../../core/hooks/useAuth';
import { useUpdatePreferences, useUserPreferences } from '../../users/hooks';

const PrivacySettings: React.FC = () => {
  const { t } = useTranslation('settings');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const { user } = useAuth();
  const { data: preferences, isLoading, error } = useUserPreferences(user?.id);
  const updatePreferences = useUpdatePreferences();

  const [profileVisibility, setProfileVisibility] = useState(true);
  const [showOnlineStatus, setShowOnlineStatus] = useState(true);
  const [activityStatus, setActivityStatus] = useState(true);

  useEffect(() => {
    if (preferences) {
      setProfileVisibility(preferences.profileVisibility ?? true);
      setShowOnlineStatus(preferences.showOnlineStatus ?? true);
      setActivityStatus(preferences.activityStatus ?? true);
    }
  }, [preferences]);

  const handleSave = async () => {
    await updatePreferences.mutateAsync({
      profileVisibility,
      showOnlineStatus,
      activityStatus,
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">{t('privacySettings.security')}</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h3 className="font-medium text-gray-900">{t('privacySettings.twoFactor')}</h3>
              <p className="text-sm text-gray-600 mt-1">
                {t('privacySettings.twoFactorDesc')}
              </p>
            </div>
            <button
              onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
              className={`px-4 py-2 rounded-lg font-medium ${
                twoFactorEnabled
                  ? 'bg-green-600 text-white hover:bg-green-700'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {twoFactorEnabled ? t('privacySettings.enabled') : t('privacySettings.enable')}
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h3 className="font-medium text-gray-900">{t('privacySettings.activeSessions')}</h3>
              <p className="text-sm text-gray-600 mt-1">
                {t('privacySettings.activeSessionsDesc')}
              </p>
            </div>
            <button className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">
              {t('privacySettings.viewSessions')}
            </button>
          </div>
        </div>
      </div>

      <hr className="border-gray-200" />

      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">{t('privacySettings.privacy')}</h2>
        {error && <div className="text-sm text-red-600 mb-3">{error.message}</div>}
        {isLoading && <div className="text-sm text-gray-500 mb-3">{t('privacySettings.loadingPrivacy')}</div>}
        <div className="space-y-3">
          <label className="flex items-center justify-between">
            <div>
              <span className="text-gray-700 font-medium">{t('privacySettings.profileVisibility')}</span>
              <p className="text-sm text-gray-500">
                {t('privacySettings.profileVisibilityDesc')}
              </p>
            </div>
            <input
              type="checkbox"
              checked={profileVisibility}
              onChange={(e) => setProfileVisibility(e.target.checked)}
              className="ml-4 text-blue-600 focus:ring-blue-500 rounded"
            />
          </label>

          <label className="flex items-center justify-between">
            <div>
              <span className="text-gray-700 font-medium">{t('privacySettings.showOnlineStatus')}</span>
              <p className="text-sm text-gray-500">
                {t('privacySettings.showOnlineStatusDesc')}
              </p>
            </div>
            <input
              type="checkbox"
              checked={showOnlineStatus}
              onChange={(e) => setShowOnlineStatus(e.target.checked)}
              className="ml-4 text-blue-600 focus:ring-blue-500 rounded"
            />
          </label>

          <label className="flex items-center justify-between">
            <div>
              <span className="text-gray-700 font-medium">{t('privacySettings.activityStatus')}</span>
              <p className="text-sm text-gray-500">
                {t('privacySettings.activityStatusDesc')}
              </p>
            </div>
            <input
              type="checkbox"
              checked={activityStatus}
              onChange={(e) => setActivityStatus(e.target.checked)}
              className="ml-4 text-blue-600 focus:ring-blue-500 rounded"
            />
          </label>
        </div>
      </div>

      <hr className="border-gray-200" />

      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">{t('privacySettings.dataPrivacy')}</h2>
        <div className="space-y-4">
          <div>
            <button className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">
              {t('privacySettings.downloadData')}
            </button>
            <p className="text-sm text-gray-500 mt-2">
              {t('privacySettings.downloadDataDesc')}
            </p>
          </div>

          <div>
            <button className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">
              {t('privacySettings.viewPolicy')}
            </button>
            <p className="text-sm text-gray-500 mt-2">
              {t('privacySettings.viewPolicyDesc')}
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <button
          onClick={handleSave}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          disabled={updatePreferences.isPending}
        >
          {updatePreferences.isPending ? t('privacySettings.saving') : t('privacySettings.savePrivacy')}
        </button>
      </div>
    </div>
  );
};

export default PrivacySettings;
