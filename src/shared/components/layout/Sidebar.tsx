/**
 * Sidebar component
 */

import React from 'react';
import { NavLink } from 'react-router-dom';
import ROUTES from '../../../config/routes.config';

const navItems = [
  { label: 'Dashboard', to: ROUTES.DASHBOARD },
  { label: 'Users', to: ROUTES.USERS },
  { label: 'Organizations', to: ROUTES.ORGANIZATIONS },
  { label: 'Teams', to: ROUTES.TEAMS },
  { label: 'Tasks', to: ROUTES.TASKS },
  { label: 'Calendar', to: ROUTES.CALENDAR },
  { label: 'Meetings', to: ROUTES.MEETINGS },
  { label: 'Chat', to: ROUTES.CHAT },
  { label: 'Notifications', to: ROUTES.NOTIFICATIONS },
  { label: 'Files', to: ROUTES.FILES },
  { label: 'Audit Log', to: ROUTES.AUDIT_LOG },
];

const Sidebar: React.FC = () => {
  return (
    <aside className="w-56 border-r border-slate-200 bg-white px-4 py-6">
      <nav className="space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `block rounded px-3 py-2 text-sm font-medium ${
                isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
