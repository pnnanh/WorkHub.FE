/**
 * Team Form component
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
import { createTeamSchemas, type CreateTeamFormValues } from '../validators';

interface TeamFormProps {
  organizationId: string;
  onSubmit: (values: CreateTeamFormValues) => void;
  isSubmitting?: boolean;
  defaultValues?: Partial<CreateTeamFormValues>;
  apiError?: ApiError | null;
}

const TeamForm: React.FC<TeamFormProps> = ({
  organizationId,
  onSubmit,
  isSubmitting,
  defaultValues,
  apiError,
}) => {
  const { t, i18n } = useTranslation('teams');
  const { createTeamSchema } = useMemo(() => createTeamSchemas(t), [t, i18n.language]);

  const { control, handleSubmit, setError } = useForm<CreateTeamFormValues>({
    resolver: zodResolver(createTeamSchema),
    defaultValues: defaultValues || {
      organizationId,
      name: '',
      description: '',
      leadId: '',
    },
  });

  useApiFormErrors(apiError, setError);
  const errorMessage = getApiFormErrorMessage(apiError);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {errorMessage && <Alert variant="error" description={errorMessage} />}
      <FormInput<CreateTeamFormValues>
        name="name"
        control={control}
        label={t('form.name', { defaultValue: 'Team Name' })}
        inputProps={{ placeholder: t('form.namePlaceholder', { defaultValue: 'Engineering Team' }) }}
      />

      <FormTextarea<CreateTeamFormValues>
        name="description"
        control={control}
        label={t('form.description', { defaultValue: 'Description' })}
        textareaProps={{ rows: 3, placeholder: t('form.descriptionPlaceholder', { defaultValue: 'Brief description of the team' }) }}
      />

      <FormInput<CreateTeamFormValues>
        name="leadId"
        control={control}
        label={t('form.leadId', { defaultValue: 'Team Lead ID (Optional)' })}
        inputProps={{ placeholder: t('form.leadIdPlaceholder', { defaultValue: 'Leave empty to assign yourself' }) }}
      />

      <Button type="submit" isLoading={isSubmitting} className="w-full">
        {t('form.submit', { defaultValue: 'Create Team' })}
      </Button>
    </form>
  );
};

export default TeamForm;

