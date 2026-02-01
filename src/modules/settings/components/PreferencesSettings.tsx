/**
 * Preferences Settings Component
 * Manage language, timezone, theme, and other user preferences
 */

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../core/hooks/useAuth';
import { useUpdatePreferences, useUserPreferences } from '../../users/hooks';

const PreferencesSettings: React.FC = () => {
  const { user } = useAuth();
  const { data: preferences, isLoading, error } = useUserPreferences(user?.id);
  const updatePreferences = useUpdatePreferences();

  const [language, setLanguage] = useState('en');
  const [timezone, setTimezone] = useState('UTC');
  const [theme, setTheme] = useState<'light' | 'dark' | 'auto'>('light');
  const [dateFormat, setDateFormat] = useState('MM/DD/YYYY');
  const [reduceMotion, setReduceMotion] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [screenReaderOptimizations, setScreenReaderOptimizations] = useState(false);

  useEffect(() => {
    if (preferences) {
      setLanguage(preferences.language || 'en');
      setTimezone(preferences.timezone || 'UTC');
      setTheme(preferences.theme || 'light');
      setDateFormat(preferences.dateFormat || 'MM/DD/YYYY');
      setReduceMotion(Boolean(preferences.reduceMotion));
      setHighContrast(Boolean(preferences.highContrast));
      setScreenReaderOptimizations(Boolean(preferences.screenReaderOptimizations));
    }
  }, [preferences]);

  const handleSave = async () => {
    await updatePreferences.mutateAsync({
      language,
      timezone,
      theme,
      dateFormat,
      reduceMotion,
      highContrast,
      screenReaderOptimizations,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Display Preferences
        </h2>
        {error && <div className="text-sm text-red-600 mb-3">{error.message}</div>}
        {isLoading && <div className="text-sm text-gray-500 mb-3">Loading preferences...</div>}
        <div className="space-y-4 max-w-md">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Timezone
            </label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="UTC">UTC (Coordinated Universal Time)</option>
              <option value="America/New_York">Eastern Time (ET)</option>
              <option value="America/Chicago">Central Time (CT)</option>
              <option value="America/Denver">Mountain Time (MT)</option>
              <option value="America/Los_Angeles">Pacific Time (PT)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date Format
            </label>
            <select
              value={dateFormat}
              onChange={(e) => setDateFormat(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Theme
            </label>
            <div className="space-y-2">
              {['light', 'dark', 'auto'].map((t) => (
                <label key={t} className="flex items-center">
                  <input
                    type="radio"
                    value={t}
                    checked={theme === t}
                    onChange={(e) => setTheme(e.target.value as 'light' | 'dark' | 'auto')}
                    className="mr-3 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-gray-700 capitalize">{t}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      <hr className="border-gray-200" />

      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Accessibility
        </h2>
        <div className="space-y-3">
          <label className="flex items-center">
            <input
              type="checkbox"
              className="mr-3 text-blue-600 focus:ring-blue-500 rounded"
              checked={reduceMotion}
              onChange={(e) => setReduceMotion(e.target.checked)}
            />
            <span className="text-gray-700">Reduce motion effects</span>
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              className="mr-3 text-blue-600 focus:ring-blue-500 rounded"
              checked={highContrast}
              onChange={(e) => setHighContrast(e.target.checked)}
            />
            <span className="text-gray-700">High contrast mode</span>
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              className="mr-3 text-blue-600 focus:ring-blue-500 rounded"
              checked={screenReaderOptimizations}
              onChange={(e) => setScreenReaderOptimizations(e.target.checked)}
            />
            <span className="text-gray-700">Screen reader optimizations</span>
          </label>
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <button
          onClick={handleSave}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          disabled={updatePreferences.isPending}
        >
          {updatePreferences.isPending ? 'Saving...' : 'Save Preferences'}
        </button>
      </div>
    </div>
  );
};

export default PreferencesSettings;
