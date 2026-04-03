/**
 * Team Form component
 */

import React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import type { ApiError } from '../../../core/types/api.types';
import { getApiFormErrorMessage, useApiFormErrors } from '../../../core/hooks/useApiFormErrors';
import Alert from '../../../shared/components/ui/Alert';
import Button from '../../../shared/components/ui/Button';
import FormInput from '../../../shared/components/forms/FormInput';
import FormTextarea from '../../../shared/components/forms/FormTextarea';
import { createTeamSchema, type CreateTeamFormValues } from '../validators';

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
        label="Team Name"
        inputProps={{ placeholder: 'Engineering Team' }}
      />

      <FormTextarea<CreateTeamFormValues>
        name="description"
        control={control}
        label="Description"
        textareaProps={{ rows: 3, placeholder: 'Brief description of the team' }}
      />

      <FormInput<CreateTeamFormValues>
        name="leadId"
        control={control}
        label="Team Lead ID (Optional)"
        inputProps={{ placeholder: 'Leave empty to assign yourself' }}
      />

      <Button type="submit" isLoading={isSubmitting} className="w-full">
        Create Team
      </Button>
    </form>
  );
};

export default TeamForm;

