/**
 * Organization Form component
 */

import React, { useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { ApiError } from '../../../core/types/api.types';
import { getApiFormErrorMessage, useApiFormErrors } from '../../../core/hooks/useApiFormErrors';
import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import FormInput from '../../../shared/components/forms/FormInput';
import FormTextarea from '../../../shared/components/forms/FormTextarea';
import { createOrganizationSchemas, type CreateOrganizationFormValues } from '../validators';

interface OrganizationFormProps {
  onSubmit: (values: CreateOrganizationFormValues) => void;
  isSubmitting?: boolean;
  defaultValues?: Partial<CreateOrganizationFormValues>;
  apiError?: ApiError | null;
}

const OrganizationForm: React.FC<OrganizationFormProps> = ({
  onSubmit,
  isSubmitting,
  defaultValues,
  apiError,
}) => {
  const { t, i18n } = useTranslation('organizations');
  const { createOrganizationSchema } = useMemo(() => createOrganizationSchemas(t), [t, i18n.language]);

  const { control, handleSubmit, setError } = useForm<CreateOrganizationFormValues>({
    resolver: zodResolver(createOrganizationSchema),
    defaultValues: defaultValues || { name: '', description: '', industry: '', logoUrl: '' },
  });

  useApiFormErrors(apiError, setError);
  const errorMessage = getApiFormErrorMessage(apiError);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {errorMessage && <Alert variant="error" description={errorMessage} />}
      <FormInput<CreateOrganizationFormValues>
        name="name"
        control={control}
        label={t('form.name', { defaultValue: 'Organization Name' })}
        inputProps={{ placeholder: t('form.namePlaceholder', { defaultValue: 'Acme Inc.' }) }}
      />

      <FormTextarea<CreateOrganizationFormValues>
        name="description"
        control={control}
        label={t('form.description', { defaultValue: 'Description' })}
        textareaProps={{ rows: 3, placeholder: t('form.descriptionPlaceholder', { defaultValue: 'Brief description of your organization' }) }}
      />

      <FormInput<CreateOrganizationFormValues>
        name="industry"
        control={control}
        label={t('form.industry', { defaultValue: 'Industry' })}
        inputProps={{ placeholder: t('form.industryPlaceholder', { defaultValue: 'Technology, Healthcare, etc.' }) }}
      />

      <FormInput<CreateOrganizationFormValues>
        name="logoUrl"
        control={control}
        label={t('form.logoUrl', { defaultValue: 'Logo URL' })}
        inputProps={{ placeholder: t('form.logoUrlPlaceholder', { defaultValue: 'https://example.com/logo.png' }) }}
      />

      <Button type="submit" isLoading={isSubmitting} className="w-full">
        {t('form.submit', { defaultValue: 'Create Organization' })}
      </Button>
    </form>
  );
};

export default OrganizationForm;

