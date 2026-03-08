/**
 * Settings Page
 * User preferences, account settings, and application configuration
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../../core/hooks/useAuth';
import {
  AccountSettings,
  PreferencesSettings,
  NotificationSettings,
  PrivacySettings,
} from '../components';

type SettingsTab = 'account' | 'preferences' | 'notifications' | 'privacy';

const SettingsPage: React.FC = () => {
  const { t } = useTranslation('settings');
  const [activeTab, setActiveTab] = useState<SettingsTab>('account');
  const { user } = useAuth();

  const tabs: { key: SettingsTab; label: string; icon: string }[] = [
    { key: 'account', label: t('tabs.account'), icon: '👤' },
    { key: 'preferences', label: t('tabs.preferences'), icon: '⚙️' },
    { key: 'notifications', label: t('tabs.notifications'), icon: '🔔' },
    { key: 'privacy', label: t('tabs.privacy'), icon: '🔐' },
  ];

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">{t('title')}</h1>
        <p className="text-gray-600 mt-1">
          {t('subtitle')}
        </p>
      </div>

      {/* Settings Container */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.key
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'account' && <AccountSettings user={user} />}
          {activeTab === 'preferences' && <PreferencesSettings />}
          {activeTab === 'notifications' && <NotificationSettings />}
          {activeTab === 'privacy' && <PrivacySettings />}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
