/**
 * Privacy Settings Component
 * Manage privacy, security, and data preferences
 */

import React, { useCallback, useEffect, useState } from 'react';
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

  const syncPrivacyPreferences = useCallback(
    (nextPreferences: NonNullable<typeof preferences>) => {
      setProfileVisibility(nextPreferences.profileVisibility ?? true);
      setShowOnlineStatus(nextPreferences.showOnlineStatus ?? true);
      setActivityStatus(nextPreferences.activityStatus ?? true);
    },
    []
  );

  useEffect(() => {
    if (preferences) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      syncPrivacyPreferences(preferences);
    }
  }, [preferences, syncPrivacyPreferences]);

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
        <h2 className="text-xl font-semibold text-foreground mb-4">{t('privacySettings.security')}</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
            <div>
              <h3 className="font-medium text-foreground">{t('privacySettings.twoFactor')}</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {t('privacySettings.twoFactorDesc')}
              </p>
            </div>
            <button
              onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
              className={`px-4 py-2 rounded-lg font-medium ${
                twoFactorEnabled
                  ? 'bg-green-600 text-white hover:bg-green-700'
                  : 'bg-primary text-white hover:bg-primary/90'
              }`}
            >
              {twoFactorEnabled ? t('privacySettings.enabled') : t('privacySettings.enable')}
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
            <div>
              <h3 className="font-medium text-foreground">{t('privacySettings.activeSessions')}</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {t('privacySettings.activeSessionsDesc')}
              </p>
            </div>
            <button className="px-4 py-2 bg-card text-foreground border border-border rounded-lg hover:bg-accent">
              {t('privacySettings.viewSessions')}
            </button>
          </div>
        </div>
      </div>

      <hr className="border-border" />

      <div>
        <h2 className="text-xl font-semibold text-foreground mb-4">{t('privacySettings.privacy')}</h2>
        {error && <div className="text-sm text-red-600 mb-3">{error.message}</div>}
        {isLoading && <div className="text-sm text-muted-foreground mb-3">{t('privacySettings.loadingPrivacy')}</div>}
        <div className="space-y-3">
          <label className="flex items-center justify-between">
            <div>
              <span className="text-foreground font-medium">{t('privacySettings.profileVisibility')}</span>
              <p className="text-sm text-muted-foreground">
                {t('privacySettings.profileVisibilityDesc')}
              </p>
            </div>
            <input
              type="checkbox"
              checked={profileVisibility}
              onChange={(e) => setProfileVisibility(e.target.checked)}
              className="ml-4 text-primary focus:ring-ring rounded"
            />
          </label>

          <label className="flex items-center justify-between">
            <div>
              <span className="text-foreground font-medium">{t('privacySettings.showOnlineStatus')}</span>
              <p className="text-sm text-muted-foreground">
                {t('privacySettings.showOnlineStatusDesc')}
              </p>
            </div>
            <input
              type="checkbox"
              checked={showOnlineStatus}
              onChange={(e) => setShowOnlineStatus(e.target.checked)}
              className="ml-4 text-primary focus:ring-ring rounded"
            />
          </label>

          <label className="flex items-center justify-between">
            <div>
              <span className="text-foreground font-medium">{t('privacySettings.activityStatus')}</span>
              <p className="text-sm text-muted-foreground">
                {t('privacySettings.activityStatusDesc')}
              </p>
            </div>
            <input
              type="checkbox"
              checked={activityStatus}
              onChange={(e) => setActivityStatus(e.target.checked)}
              className="ml-4 text-primary focus:ring-ring rounded"
            />
          </label>
        </div>
      </div>

      <hr className="border-border" />

      <div>
        <h2 className="text-xl font-semibold text-foreground mb-4">{t('privacySettings.dataPrivacy')}</h2>
        <div className="space-y-4">
          <div>
            <button className="px-4 py-2 bg-card text-foreground border border-border rounded-lg hover:bg-accent">
              {t('privacySettings.downloadData')}
            </button>
            <p className="text-sm text-muted-foreground mt-2">
              {t('privacySettings.downloadDataDesc')}
            </p>
          </div>

          <div>
            <button className="px-4 py-2 bg-card text-foreground border border-border rounded-lg hover:bg-accent">
              {t('privacySettings.viewPolicy')}
            </button>
            <p className="text-sm text-muted-foreground mt-2">
              {t('privacySettings.viewPolicyDesc')}
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <button
          onClick={handleSave}
          className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
          disabled={updatePreferences.isPending}
        >
          {updatePreferences.isPending ? t('privacySettings.saving') : t('privacySettings.savePrivacy')}
        </button>
      </div>
    </div>
  );
};

export default PrivacySettings;

