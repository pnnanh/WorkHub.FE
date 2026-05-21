/**
 * Admin Dashboard Page
 *
 * Central hub for system administration. Provides quick-access cards to all
 * admin-restricted areas: user management, organization management, audit log,
 * and system health.
 *
 * Route: /admin (Admin role required)
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ROUTES from '../../../config/routes.config';
import { Card, CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card';
import Button from '../../../shared/components/ui/Button';

interface AdminCard {
  icon: string;
  titleKey: string;
  descriptionKey: string;
  route: string;
  actionKey: string;
}

const ADMIN_CARDS: AdminCard[] = [
  {
    icon: '👥',
    titleKey: 'dashboard.cards.users.title',
    descriptionKey: 'dashboard.cards.users.description',
    route: ROUTES.USERS,
    actionKey: 'dashboard.cards.users.action',
  },
  {
    icon: '🏢',
    titleKey: 'dashboard.cards.organizations.title',
    descriptionKey: 'dashboard.cards.organizations.description',
    route: ROUTES.ORGANIZATIONS,
    actionKey: 'dashboard.cards.organizations.action',
  },
  {
    icon: '📋',
    titleKey: 'dashboard.cards.auditLog.title',
    descriptionKey: 'dashboard.cards.auditLog.description',
    route: ROUTES.AUDIT_LOG,
    actionKey: 'dashboard.cards.auditLog.action',
  },
  {
    icon: '🖥️',
    titleKey: 'dashboard.cards.systemHealth.title',
    descriptionKey: 'dashboard.cards.systemHealth.description',
    route: ROUTES.SYSTEM_HEALTH,
    actionKey: 'dashboard.cards.systemHealth.action',
  },
];

const AdminDashboardPage: React.FC = () => {
  const { t } = useTranslation('admin');
  const navigate = useNavigate();

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      {/* Page header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">{t('dashboard.title')}</h1>
        <p className="mt-1 text-muted-foreground">{t('dashboard.subtitle')}</p>
      </div>

      {/* Admin area cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
        {ADMIN_CARDS.map((card) => (
          <Card
            key={card.route}
            className="hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => navigate(card.route)}
          >
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-3 text-lg">
                <span className="text-2xl">{card.icon}</span>
                {t(card.titleKey)}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">{t(card.descriptionKey)}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(card.route);
                }}
              >
                {t(card.actionKey)}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboardPage;
