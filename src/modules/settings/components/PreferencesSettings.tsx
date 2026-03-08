/**
 * Preferences Settings Component
 * Manage language, timezone, theme, and other user preferences
 */

import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../../core/hooks/useAuth';
import { useUpdatePreferences, useUserPreferences } from '../../users/hooks';
import { useAccessibilityPreferences } from '@/core/accessibility/AccessibilityProvider';

const PreferencesSettings: React.FC = () => {
  const { t } = useTranslation('settings');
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
          {t('preferencesSettings.displayPreferences')}
        </h2>
        {error && <div className="text-sm text-red-600 mb-3">{error.message}</div>}
        {isLoading && <div className="text-sm text-gray-500 mb-3">{t('preferencesSettings.loadingPreferences')}</div>}
        <div className="space-y-4 max-w-md">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('preferencesSettings.language')}
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="en">{t('preferencesSettings.languageEn')}</option>
              <option value="vi">{t('preferencesSettings.languageVi')}</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('preferencesSettings.timezone')}
            </label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="UTC">{t('preferencesSettings.timezoneUTC')}</option>
              <option value="America/New_York">{t('preferencesSettings.timezoneET')}</option>
              <option value="America/Chicago">{t('preferencesSettings.timezoneCT')}</option>
              <option value="America/Denver">{t('preferencesSettings.timezoneMT')}</option>
              <option value="America/Los_Angeles">{t('preferencesSettings.timezonePT')}</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('preferencesSettings.dateFormat')}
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
              {t('preferencesSettings.theme')}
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
          {t('preferencesSettings.accessibility')}
        </h2>
        <p className="text-sm text-gray-500 mb-6">
          {t('preferencesSettings.accessibilityDesc')}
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
                    {t('preferencesSettings.highContrast')}
                  </h3>
                  <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-medium">
                    Alt+Shift+H
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {t('preferencesSettings.highContrastDesc')}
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
                    {t('preferencesSettings.reduceMotion')}
                  </h3>
                  <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-medium">
                    Alt+Shift+R
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {t('preferencesSettings.reduceMotionDesc')}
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
                  {t('preferencesSettings.screenReader')}
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  {t('preferencesSettings.screenReaderDesc')}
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
              <strong>{t('preferencesSettings.quickAccessInfo').split(':')[0]}:</strong> {t('preferencesSettings.quickAccessInfo').split(':')[1]}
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
          {updatePreferences.isPending ? t('preferencesSettings.saving') : t('preferencesSettings.savePreferences')}
        </button>
      </div>
    </div>
  );
};

export default PreferencesSettings;
