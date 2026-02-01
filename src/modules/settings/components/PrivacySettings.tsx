/**
 * Privacy Settings Component
 * Manage privacy, security, and data preferences
 */

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../core/hooks/useAuth';
import { useUpdatePreferences, useUserPreferences } from '../../users/hooks';

const PrivacySettings: React.FC = () => {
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
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Security</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h3 className="font-medium text-gray-900">Two-Factor Authentication</h3>
              <p className="text-sm text-gray-600 mt-1">
                Add an extra layer of security to your account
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
              {twoFactorEnabled ? 'Enabled' : 'Enable'}
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h3 className="font-medium text-gray-900">Active Sessions</h3>
              <p className="text-sm text-gray-600 mt-1">
                Manage devices where you're currently logged in
              </p>
            </div>
            <button className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">
              View Sessions
            </button>
          </div>
        </div>
      </div>

      <hr className="border-gray-200" />

      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Privacy</h2>
        {error && <div className="text-sm text-red-600 mb-3">{error.message}</div>}
        {isLoading && <div className="text-sm text-gray-500 mb-3">Loading privacy settings...</div>}
        <div className="space-y-3">
          <label className="flex items-center justify-between">
            <div>
              <span className="text-gray-700 font-medium">Profile Visibility</span>
              <p className="text-sm text-gray-500">
                Make your profile visible to other organization members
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
              <span className="text-gray-700 font-medium">Show Online Status</span>
              <p className="text-sm text-gray-500">
                Let others see when you're online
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
              <span className="text-gray-700 font-medium">Activity Status</span>
              <p className="text-sm text-gray-500">
                Share your activity status with team members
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
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Data & Privacy</h2>
        <div className="space-y-4">
          <div>
            <button className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">
              Download My Data
            </button>
            <p className="text-sm text-gray-500 mt-2">
              Request a copy of your personal data
            </p>
          </div>

          <div>
            <button className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">
              View Privacy Policy
            </button>
            <p className="text-sm text-gray-500 mt-2">
              Read our privacy policy and data handling practices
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
          {updatePreferences.isPending ? 'Saving...' : 'Save Privacy Settings'}
        </button>
      </div>
    </div>
  );
};

export default PrivacySettings;
