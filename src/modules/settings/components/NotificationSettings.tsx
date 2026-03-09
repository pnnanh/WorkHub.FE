/**
 * Notification Settings Component
 * Manage notification preferences for email, push, and in-app notifications
 */

import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../../core/hooks/useAuth';
import { useNotificationSettings, useUpdateNotificationSettings } from '../../notifications/hooks/useNotificationSettings';

const NotificationSettings: React.FC = () => {
  const { t } = useTranslation('settings');
  const { user } = useAuth();
  const { data: settings, isLoading, error } = useNotificationSettings(user?.id);
  const updateSettings = useUpdateNotificationSettings();

  const [emailNotifications, setEmailNotifications] = useState({
    tasks: true,
    meetings: true,
    chat: false,
    mentions: true,
    digest: true,
  });

  const [pushNotifications, setPushNotifications] = useState({
    tasks: true,
    meetings: true,
    chat: true,
    mentions: true,
  });

  const syncNotificationSettings = (nextSettings: NonNullable<typeof settings>) => {
    if (nextSettings.emailNotifications) {
      setEmailNotifications((prev) => ({ ...prev, ...nextSettings.emailNotifications }));
    }
    if (nextSettings.pushNotifications) {
      setPushNotifications((prev) => ({ ...prev, ...nextSettings.pushNotifications }));
    }
  };

  useEffect(() => {
    if (settings) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      syncNotificationSettings(settings);
    }
  }, [settings]);

  const handleEmailChange = (key: keyof typeof emailNotifications) => {
    setEmailNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handlePushChange = (key: keyof typeof pushNotifications) => {
    setPushNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async () => {
    await updateSettings.mutateAsync({
      emailNotifications,
      pushNotifications,
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-4">
          {t('notificationSettings.emailNotifications')}
        </h2>
        {error && <div className="text-sm text-red-600 mb-3">{error.message}</div>}
        {isLoading && <div className="text-sm text-muted-foreground mb-3">{t('notificationSettings.loadingSettings')}</div>}
        <div className="space-y-3">
          <label className="flex items-center justify-between">
            <div>
              <span className="text-foreground font-medium">{t('notificationSettings.taskUpdates')}</span>
              <p className="text-sm text-muted-foreground">
                {t('notificationSettings.taskUpdatesDesc')}
              </p>
            </div>
            <input
              type="checkbox"
              checked={emailNotifications.tasks}
              onChange={() => handleEmailChange('tasks')}
              className="ml-4 text-primary focus:ring-ring rounded"
            />
          </label>

          <label className="flex items-center justify-between">
            <div>
              <span className="text-foreground font-medium">{t('notificationSettings.meetingReminders')}</span>
              <p className="text-sm text-muted-foreground">
                {t('notificationSettings.meetingRemindersDesc')}
              </p>
            </div>
            <input
              type="checkbox"
              checked={emailNotifications.meetings}
              onChange={() => handleEmailChange('meetings')}
              className="ml-4 text-primary focus:ring-ring rounded"
            />
          </label>

          <label className="flex items-center justify-between">
            <div>
              <span className="text-foreground font-medium">{t('notificationSettings.chatMessages')}</span>
              <p className="text-sm text-muted-foreground">
                {t('notificationSettings.chatMessagesDesc')}
              </p>
            </div>
            <input
              type="checkbox"
              checked={emailNotifications.chat}
              onChange={() => handleEmailChange('chat')}
              className="ml-4 text-primary focus:ring-ring rounded"
            />
          </label>

          <label className="flex items-center justify-between">
            <div>
              <span className="text-foreground font-medium">{t('notificationSettings.mentions')}</span>
              <p className="text-sm text-muted-foreground">
                {t('notificationSettings.mentionsDesc')}
              </p>
            </div>
            <input
              type="checkbox"
              checked={emailNotifications.mentions}
              onChange={() => handleEmailChange('mentions')}
              className="ml-4 text-primary focus:ring-ring rounded"
            />
          </label>

          <label className="flex items-center justify-between">
            <div>
              <span className="text-foreground font-medium">{t('notificationSettings.dailyDigest')}</span>
              <p className="text-sm text-muted-foreground">
                {t('notificationSettings.dailyDigestDesc')}
              </p>
            </div>
            <input
              type="checkbox"
              checked={emailNotifications.digest}
              onChange={() => handleEmailChange('digest')}
              className="ml-4 text-primary focus:ring-ring rounded"
            />
          </label>
        </div>
      </div>

      <hr className="border-border" />

      <div>
        <h2 className="text-xl font-semibold text-foreground mb-4">
          {t('notificationSettings.pushNotifications')}
        </h2>
        <div className="space-y-3">
          <label className="flex items-center justify-between">
            <span className="text-foreground font-medium">{t('notificationSettings.taskUpdates')}</span>
            <input
              type="checkbox"
              checked={pushNotifications.tasks}
              onChange={() => handlePushChange('tasks')}
              className="ml-4 text-primary focus:ring-ring rounded"
            />
          </label>

          <label className="flex items-center justify-between">
            <span className="text-foreground font-medium">{t('notificationSettings.meetingReminders')}</span>
            <input
              type="checkbox"
              checked={pushNotifications.meetings}
              onChange={() => handlePushChange('meetings')}
              className="ml-4 text-primary focus:ring-ring rounded"
            />
          </label>

          <label className="flex items-center justify-between">
            <span className="text-foreground font-medium">{t('notificationSettings.chatMessages')}</span>
            <input
              type="checkbox"
              checked={pushNotifications.chat}
              onChange={() => handlePushChange('chat')}
              className="ml-4 text-primary focus:ring-ring rounded"
            />
          </label>

          <label className="flex items-center justify-between">
            <span className="text-foreground font-medium">{t('notificationSettings.mentions')}</span>
            <input
              type="checkbox"
              checked={pushNotifications.mentions}
              onChange={() => handlePushChange('mentions')}
              className="ml-4 text-primary focus:ring-ring rounded"
            />
          </label>
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <button
          onClick={handleSave}
          className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
          disabled={updateSettings.isPending}
        >
          {updateSettings.isPending ? t('notificationSettings.saving') : t('notificationSettings.saveSettings')}
        </button>
      </div>
    </div>
  );
};

export default NotificationSettings;


