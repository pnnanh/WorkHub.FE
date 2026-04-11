import React from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../shared/components/ui/Button';
import Card, { CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card';

const OrganizationIntegrationsPanel: React.FC = () => {
  const { t } = useTranslation('organizations');

  return (
    <div>
      <h2 className="text-xl font-semibold text-foreground mb-4">{t('pages.settingsPage.integrations.title')}</h2>
      <p className="text-muted-foreground mb-6">{t('pages.settingsPage.integrations.description')}</p>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t('pages.settingsPage.integrations.slackTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div>{t('pages.settingsPage.integrations.slackDescription')}</div>
            <Button variant="secondary" disabled>
              {t('pages.settingsPage.integrations.connect')}
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t('pages.settingsPage.integrations.googleCalendarTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div>{t('pages.settingsPage.integrations.googleCalendarDescription')}</div>
            <Button variant="secondary" disabled>
              {t('pages.settingsPage.integrations.connect')}
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t('pages.settingsPage.integrations.zoomTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div>{t('pages.settingsPage.integrations.zoomDescription')}</div>
            <Button variant="secondary" disabled>
              {t('pages.settingsPage.integrations.connect')}
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t('pages.settingsPage.integrations.webhookTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div>{t('pages.settingsPage.integrations.webhookDescription')}</div>
            <Button variant="secondary" disabled>
              {t('pages.settingsPage.integrations.configure')}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default OrganizationIntegrationsPanel;