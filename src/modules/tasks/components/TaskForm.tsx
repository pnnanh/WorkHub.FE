/**
 * Task Form component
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
import FormSelect from '../../../shared/components/forms/FormSelect';
import { createTaskSchemas, type CreateTaskFormValues } from '../validators';
import { TaskPriority } from '../types';

interface TaskFormProps {
  organizationId: string;
  teamId?: string;
  onSubmit: (values: CreateTaskFormValues) => void;
  isSubmitting?: boolean;
  defaultValues?: Partial<CreateTaskFormValues>;
  apiError?: ApiError | null;
}

const TaskForm: React.FC<TaskFormProps> = ({
  organizationId,
  teamId,
  onSubmit,
  isSubmitting,
  defaultValues,
  apiError,
}) => {
  const { t, i18n } = useTranslation('tasks');
  const { createTaskSchema } = useMemo(() => createTaskSchemas(t), [t, i18n.language]);
  
  const { control, handleSubmit, setError } = useForm<CreateTaskFormValues>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: defaultValues || {
      organizationId,
      teamId: teamId || '',
      title: '',
      description: '',
      priority: TaskPriority.Medium,
      assigneeId: '',
      dueDate: '',
    },
  });

  useApiFormErrors(apiError, setError);
  const errorMessage = getApiFormErrorMessage(apiError);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {errorMessage && <Alert variant="error" description={errorMessage} />}
      <FormInput<CreateTaskFormValues>
        name="title"
        control={control}
        label={t('form.title')}
        inputProps={{ placeholder: t('form.titlePlaceholder') }}
      />

      <FormTextarea<CreateTaskFormValues>
        name="description"
        control={control}
        label={t('form.description')}
        textareaProps={{ rows: 4, placeholder: t('form.descriptionPlaceholder') }}
      />

      <FormSelect<CreateTaskFormValues>
        name="priority"
        control={control}
        label={t('form.priority')}
        selectProps={{
          children: (
            <>
              <option value={TaskPriority.Low}>{t('priority.low')}</option>
              <option value={TaskPriority.Medium}>{t('priority.medium')}</option>
              <option value={TaskPriority.High}>{t('priority.high')}</option>
              <option value={TaskPriority.Urgent}>{t('priority.urgent')}</option>
            </>
          ),
        }}
      />

      <FormInput<CreateTaskFormValues>
        name="assigneeId"
        control={control}
        label={t('form.assigneeId')}
        inputProps={{ placeholder: t('form.assigneeIdPlaceholder') }}
      />

      <FormInput<CreateTaskFormValues>
        name="dueDate"
        control={control}
        label={t('form.dueDate')}
        inputProps={{ type: 'datetime-local', placeholder: '' }}
      />

      <Button type="submit" isLoading={isSubmitting} className="w-full">
        {t('form.submit')}
      </Button>
    </form>
  );
};

export default TaskForm;


