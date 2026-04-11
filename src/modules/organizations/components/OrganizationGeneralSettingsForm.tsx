import React from 'react';
import { useTranslation } from 'react-i18next';
import type { useOrgGeneralForm } from '../hooks/useOrgGeneralForm';

interface OrganizationGeneralSettingsFormProps {
  generalForm: ReturnType<typeof useOrgGeneralForm>;
}

const OrganizationGeneralSettingsForm: React.FC<OrganizationGeneralSettingsFormProps> = ({ generalForm }) => {
  const { t } = useTranslation('organizations');

  return (
    <form onSubmit={generalForm.handleSubmit}>
      <h2 className="text-xl font-semibold text-foreground mb-4">{t('pages.settingsPage.general.title')}</h2>
      <div className="space-y-4">
        <div>
          <label htmlFor="org-settings-name" className="block text-sm font-medium text-foreground mb-2">
            {t('pages.settingsPage.general.organizationName')}
          </label>
          <input
            id="org-settings-name"
            type="text"
            value={generalForm.formData.name}
            onChange={(e) => generalForm.setFormData({ ...generalForm.formData, name: e.target.value })}
            className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-ring"
          />
        </div>
        <div>
          <label htmlFor="org-settings-description" className="block text-sm font-medium text-foreground mb-2">
            {t('pages.settingsPage.general.description')}
          </label>
          <textarea
            id="org-settings-description"
            rows={4}
            value={generalForm.formData.description}
            onChange={(e) => generalForm.setFormData({ ...generalForm.formData, description: e.target.value })}
            className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-ring"
          />
        </div>
        <div>
          <label htmlFor="org-settings-industry" className="block text-sm font-medium text-foreground mb-2">
            {t('pages.settingsPage.general.industry')}
          </label>
          <input
            id="org-settings-industry"
            type="text"
            value={generalForm.formData.industry}
            onChange={(e) => generalForm.setFormData({ ...generalForm.formData, industry: e.target.value })}
            className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-ring"
          />
        </div>
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={generalForm.isPending}
            className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50"
          >
            {generalForm.isPending ? t('pages.settingsPage.general.saving') : t('pages.settingsPage.general.saveChanges')}
          </button>
        </div>
      </div>
    </form>
  );
};

export default OrganizationGeneralSettingsForm;