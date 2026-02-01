/**
 * Notification Settings Component
 * Manage notification preferences for email, push, and in-app notifications
 */

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../core/hooks/useAuth';
import { useNotificationSettings, useUpdateNotificationSettings } from '../../notifications/hooks/useNotificationSettings';

const NotificationSettings: React.FC = () => {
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

  useEffect(() => {
    if (settings?.emailNotifications) {
      setEmailNotifications((prev) => ({ ...prev, ...settings.emailNotifications }));
    }
    if (settings?.pushNotifications) {
      setPushNotifications((prev) => ({ ...prev, ...settings.pushNotifications }));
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
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Email Notifications
        </h2>
        {error && <div className="text-sm text-red-600 mb-3">{error.message}</div>}
        {isLoading && <div className="text-sm text-gray-500 mb-3">Loading settings...</div>}
        <div className="space-y-3">
          <label className="flex items-center justify-between">
            <div>
              <span className="text-gray-700 font-medium">Task Updates</span>
              <p className="text-sm text-gray-500">
                Notifications about tasks assigned to you or updates
              </p>
            </div>
            <input
              type="checkbox"
              checked={emailNotifications.tasks}
              onChange={() => handleEmailChange('tasks')}
              className="ml-4 text-blue-600 focus:ring-blue-500 rounded"
            />
          </label>

          <label className="flex items-center justify-between">
            <div>
              <span className="text-gray-700 font-medium">Meeting Reminders</span>
              <p className="text-sm text-gray-500">
                Reminders before scheduled meetings
              </p>
            </div>
            <input
              type="checkbox"
              checked={emailNotifications.meetings}
              onChange={() => handleEmailChange('meetings')}
              className="ml-4 text-blue-600 focus:ring-blue-500 rounded"
            />
          </label>

          <label className="flex items-center justify-between">
            <div>
              <span className="text-gray-700 font-medium">Chat Messages</span>
              <p className="text-sm text-gray-500">
                Notifications for new chat messages
              </p>
            </div>
            <input
              type="checkbox"
              checked={emailNotifications.chat}
              onChange={() => handleEmailChange('chat')}
              className="ml-4 text-blue-600 focus:ring-blue-500 rounded"
            />
          </label>

          <label className="flex items-center justify-between">
            <div>
              <span className="text-gray-700 font-medium">Mentions</span>
              <p className="text-sm text-gray-500">
                When someone mentions you in a comment or message
              </p>
            </div>
            <input
              type="checkbox"
              checked={emailNotifications.mentions}
              onChange={() => handleEmailChange('mentions')}
              className="ml-4 text-blue-600 focus:ring-blue-500 rounded"
            />
          </label>

          <label className="flex items-center justify-between">
            <div>
              <span className="text-gray-700 font-medium">Daily Digest</span>
              <p className="text-sm text-gray-500">
                Summary of your daily activities and updates
              </p>
            </div>
            <input
              type="checkbox"
              checked={emailNotifications.digest}
              onChange={() => handleEmailChange('digest')}
              className="ml-4 text-blue-600 focus:ring-blue-500 rounded"
            />
          </label>
        </div>
      </div>

      <hr className="border-gray-200" />

      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Push Notifications
        </h2>
        <div className="space-y-3">
          <label className="flex items-center justify-between">
            <span className="text-gray-700 font-medium">Task Updates</span>
            <input
              type="checkbox"
              checked={pushNotifications.tasks}
              onChange={() => handlePushChange('tasks')}
              className="ml-4 text-blue-600 focus:ring-blue-500 rounded"
            />
          </label>

          <label className="flex items-center justify-between">
            <span className="text-gray-700 font-medium">Meeting Reminders</span>
            <input
              type="checkbox"
              checked={pushNotifications.meetings}
              onChange={() => handlePushChange('meetings')}
              className="ml-4 text-blue-600 focus:ring-blue-500 rounded"
            />
          </label>

          <label className="flex items-center justify-between">
            <span className="text-gray-700 font-medium">Chat Messages</span>
            <input
              type="checkbox"
              checked={pushNotifications.chat}
              onChange={() => handlePushChange('chat')}
              className="ml-4 text-blue-600 focus:ring-blue-500 rounded"
            />
          </label>

          <label className="flex items-center justify-between">
            <span className="text-gray-700 font-medium">Mentions</span>
            <input
              type="checkbox"
              checked={pushNotifications.mentions}
              onChange={() => handlePushChange('mentions')}
              className="ml-4 text-blue-600 focus:ring-blue-500 rounded"
            />
          </label>
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <button
          onClick={handleSave}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          disabled={updateSettings.isPending}
        >
          {updateSettings.isPending ? 'Saving...' : 'Save Notification Settings'}
        </button>
      </div>
    </div>
  );
};

export default NotificationSettings;
