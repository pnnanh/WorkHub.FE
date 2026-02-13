/**
 * Sidebar component
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router-dom';
import ROUTES from '../../../config/routes.config';

const navItems = [
  { labelKey: 'navigation.dashboard', to: ROUTES.DASHBOARD },
  { labelKey: 'navigation.users', to: ROUTES.USERS },
  { labelKey: 'navigation.organizations', to: ROUTES.ORGANIZATIONS },
  { labelKey: 'navigation.teams', to: ROUTES.TEAMS },
  { labelKey: 'navigation.tasks', to: ROUTES.TASKS },
  { labelKey: 'navigation.calendar', to: ROUTES.CALENDAR },
  { labelKey: 'navigation.meetings', to: ROUTES.MEETINGS },
  { labelKey: 'navigation.chat', to: ROUTES.CHAT },
  { labelKey: 'navigation.notifications', to: ROUTES.NOTIFICATIONS },
  { labelKey: 'navigation.files', to: ROUTES.FILES },
  { labelKey: 'navigation.auditLog', to: ROUTES.AUDIT_LOG },
  { labelKey: 'navigation.systemHealth', to: ROUTES.SYSTEM_HEALTH },
  { labelKey: 'navigation.settings', to: ROUTES.SETTINGS },
];

const Sidebar: React.FC = () => {
  const { t } = useTranslation('common');

  return (
    <aside
      className="w-56 border-r border-slate-200 bg-white px-4 py-6"
      aria-label={t('accessibility.navigation')}
    >
      <nav className="space-y-2" aria-label={t('accessibility.navigation')}>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `block rounded px-3 py-2 text-sm font-medium ${isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
              }`
            }
          >
            {t(item.labelKey)}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
