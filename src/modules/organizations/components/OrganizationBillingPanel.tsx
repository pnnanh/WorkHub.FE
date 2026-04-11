import React from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../shared/components/ui/Button';
import Card, { CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card';

const OrganizationBillingPanel: React.FC = () => {
  const { t } = useTranslation('organizations');

  return (
    <div>
      <h2 className="text-xl font-semibold text-foreground mb-4">{t('pages.settingsPage.billing.title')}</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t('pages.settingsPage.billing.currentPlan')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="flex items-center justify-between">
              <span>{t('pages.settingsPage.billing.plan')}</span>
              <span className="font-semibold text-foreground">{t('pages.settingsPage.billing.business')}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>{t('pages.settingsPage.billing.seats')}</span>
              <span className="font-semibold text-foreground">25</span>
            </div>
            <div className="flex items-center justify-between">
              <span>{t('pages.settingsPage.billing.renewal')}</span>
              <span className="font-semibold text-foreground">{t('pages.settingsPage.billing.monthly')}</span>
            </div>
            <Button variant="secondary" disabled>
              {t('pages.settingsPage.billing.managePlan')}
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t('pages.settingsPage.billing.paymentMethod')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div>{t('pages.settingsPage.billing.noPaymentMethod')}</div>
            <Button variant="secondary" disabled>
              {t('pages.settingsPage.billing.addPaymentMethod')}
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>{t('pages.settingsPage.billing.invoices')}</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          <div>{t('pages.settingsPage.billing.noInvoices')}</div>
        </CardContent>
      </Card>
    </div>
  );
};

export default OrganizationBillingPanel;