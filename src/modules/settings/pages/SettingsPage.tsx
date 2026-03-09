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
        <h1 className="text-3xl font-bold text-foreground">{t('title')}</h1>
        <p className="text-muted-foreground mt-1">
          {t('subtitle')}
        </p>
      </div>

      {/* Settings Container */}
      <div className="bg-card rounded-lg shadow-md overflow-hidden border border-border">
        {/* Tabs */}
        <div className="border-b border-border">
          <nav className="flex -mb-px overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.key
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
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

