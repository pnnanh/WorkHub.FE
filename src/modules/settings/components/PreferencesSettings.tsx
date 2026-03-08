/**
 * Preferences Settings Component
 * Manage language, timezone, theme, and other user preferences
 */

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../core/hooks/useAuth';
import { useUpdatePreferences, useUserPreferences } from '../../users/hooks';
import { useAccessibilityPreferences } from '@/core/accessibility/AccessibilityProvider';

const PreferencesSettings: React.FC = () => {
  const { user } = useAuth();
  const { data: preferences, isLoading, error } = useUserPreferences(user?.id);
  const updatePreferences = useUpdatePreferences();
  const { 
    highContrast, 
    reducedMotion, 
    toggleHighContrast, 
    toggleReducedMotion,
    setHighContrastEnabled,
    setReducedMotionEnabled
  } = useAccessibilityPreferences();

  const [language, setLanguage] = useState('en');
  const [timezone, setTimezone] = useState('UTC');
  const [theme, setTheme] = useState<'light' | 'dark' | 'auto'>('light');
  const [dateFormat, setDateFormat] = useState('MM/DD/YYYY');
  const [screenReaderOptimizations, setScreenReaderOptimizations] = useState(false);

  useEffect(() => {
    if (preferences) {
      setLanguage(preferences.language || 'en');
      setTimezone(preferences.timezone || 'UTC');
      setTheme(preferences.theme || 'light');
      setDateFormat(preferences.dateFormat || 'MM/DD/YYYY');
      setScreenReaderOptimizations(Boolean(preferences.screenReaderOptimizations));
      
      // Sync accessibility preferences from server
      if (preferences.highContrast !== undefined) {
        setHighContrastEnabled(Boolean(preferences.highContrast));
      }
      if (preferences.reduceMotion !== undefined) {
        setReducedMotionEnabled(Boolean(preferences.reduceMotion));
      }
    }
  }, [preferences, setHighContrastEnabled, setReducedMotionEnabled]);

  const handleSave = async () => {
    await updatePreferences.mutateAsync({
      language,
      timezone,
      theme,
      dateFormat,
      reduceMotion: reducedMotion,
      highContrast: highContrast,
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
              <option value="en">English (US)</option>
              <option value="vi">Tiếng Việt</option>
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
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Accessibility
        </h2>
        <p className="text-sm text-gray-500 mb-6">
          Customize your experience to make the app more accessible and comfortable to use
        </p>
        
        <div className="space-y-6 max-w-2xl">
          {/* High Contrast */}
          <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors">
            <div className="flex items-start gap-3 flex-1">
              <div className="text-2xl mt-1">
                {highContrast ? '🌓' : '☀️'}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-semibold text-gray-900">
                    High Contrast Mode
                  </h3>
                  <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-medium">
                    Alt+Shift+H
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  Increase color contrast for better visibility and reduced eye strain. 
                  Helpful for users with visual impairments or in bright environments.
                </p>
              </div>
            </div>
            <div className="ml-4">
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={highContrast}
                  onChange={toggleHighContrast}
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>

          {/* Reduced Motion */}
          <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors">
            <div className="flex items-start gap-3 flex-1">
              <div className="text-2xl mt-1">
                {reducedMotion ? '⏸️' : '▶️'}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-semibold text-gray-900">
                    Reduce Motion
                  </h3>
                  <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-medium">
                    Alt+Shift+R
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  Minimize animations and transitions throughout the app. 
                  Reduces visual distractions and helps prevent motion sickness or vestibular disorders.
                </p>
              </div>
            </div>
            <div className="ml-4">
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={reducedMotion}
                  onChange={toggleReducedMotion}
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>

          {/* Screen Reader Optimizations */}
          <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors">
            <div className="flex items-start gap-3 flex-1">
              <div className="text-2xl mt-1">
                🔊
              </div>
              <div className="flex-1">
                <h3 className="text-base font-semibold text-gray-900">
                  Screen Reader Optimizations
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  Enhanced support for screen readers with additional ARIA labels and announcements. 
                  Improves navigation and context for visually impaired users.
                </p>
              </div>
            </div>
            <div className="ml-4">
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={screenReaderOptimizations}
                  onChange={(e) => setScreenReaderOptimizations(e.target.checked)}
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
          
          <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <span className="text-blue-600">ℹ️</span>
            <p className="text-sm text-blue-800">
              <strong>Quick Access:</strong> Use keyboard shortcuts to toggle accessibility features anywhere in the app. 
              Changes are applied immediately and synced across all your devices.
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
          {updatePreferences.isPending ? 'Saving...' : 'Save Preferences'}
        </button>
      </div>
    </div>
  );
};

export default PreferencesSettings;
