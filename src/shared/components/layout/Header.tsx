/**
 * Header component
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import { APP_CONFIG } from '../../../config/app.config';
import { NotificationBell } from '../../../modules/notifications/components/NotificationBell';
import { LanguageSwitcher } from '@/shared/components/ui/LanguageSwitcher';
import { AccessibilityPreferences } from '@/shared/components/ui/AccessibilityPreferences';

const Header: React.FC = () => {
  const { t } = useTranslation('common');

  return (
    <header
      className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3 shadow-sm"
      aria-label={t('app.name', { defaultValue: APP_CONFIG.APP_NAME })}
    >
      <div className="text-lg font-semibold text-slate-800" aria-label={APP_CONFIG.APP_NAME}>
        {t('app.name', { defaultValue: APP_CONFIG.APP_NAME })}
      </div>
      <div className="flex items-center gap-4">
        <NotificationBell />
        <LanguageSwitcher />
        <AccessibilityPreferences />
        <div className="text-sm text-slate-500" aria-label={APP_CONFIG.APP_DESCRIPTION}>
          {t('app.tagline', { defaultValue: APP_CONFIG.APP_DESCRIPTION })}
        </div>
      </div>
    </header>
  );
};

export default Header;
