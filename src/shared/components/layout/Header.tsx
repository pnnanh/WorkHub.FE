/**
 * Header component
 */

import React from 'react';
import { APP_CONFIG } from '../../../config/app.config';
import { NotificationBell } from '../../../modules/notifications/components/NotificationBell';

const Header: React.FC = () => {
  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3 shadow-sm">
      <div className="text-lg font-semibold text-slate-800">{APP_CONFIG.APP_NAME}</div>
      <div className="flex items-center gap-4">
        <NotificationBell />
        <div className="text-sm text-slate-500">{APP_CONFIG.APP_DESCRIPTION}</div>
      </div>
    </header>
  );
};

export default Header;
