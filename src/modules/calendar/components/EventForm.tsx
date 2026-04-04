import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { useMemo } from 'react';
import type { ApiError } from '@/core/types/api.types';
import { getApiFormErrorMessage, useApiFormErrors } from '@/core/hooks/useApiFormErrors';
import { Button } from '@/shared/components/ui/Button';
import Alert from '@/shared/components/ui/Alert';
import FormInput from '@/shared/components/forms/FormInput';
import FormTextarea from '@/shared/components/forms/FormTextarea';
import FormSelect from '@/shared/components/forms/FormSelect';
import FormCheckbox from '@/shared/components/forms/FormCheckbox';
import { createCalendarSchemas, type CreateEventFormData } from '../validators/calendar.validators';
import { EventType } from '../types/calendar.types';

interface EventFormProps {
  onSubmit: (data: CreateEventFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
  defaultValues?: Partial<CreateEventFormData>;
  apiError?: ApiError | null;
}

export const EventForm = ({ onSubmit, onCancel, isLoading, defaultValues, apiError }: EventFormProps) => {
  const { t, i18n } = useTranslation('calendar');
  const { createEventSchema } = useMemo(() => createCalendarSchemas(t), [t, i18n.language]);
  const { control, handleSubmit, setError } = useForm<CreateEventFormData>({
    resolver: zodResolver(createEventSchema),
    defaultValues: {
      isAllDay: false,
      eventType: EventType.Meeting,
      ...defaultValues,
    },
  });

  useApiFormErrors(apiError, setError);
  const errorMessage = getApiFormErrorMessage(apiError);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {errorMessage && <Alert variant="error" description={errorMessage} />}
      <FormInput<CreateEventFormData>
        name="title"
        control={control}
        label={t('form.title')}
        inputProps={{ required: true }}
      />

      <FormTextarea<CreateEventFormData>
        name="description"
        control={control}
        label={t('form.description')}
      />

      <div className="grid grid-cols-2 gap-4">
        <FormInput<CreateEventFormData>
          name="startTime"
          control={control}
          label={t('form.startTime')}
          inputProps={{ type: 'datetime-local', required: true }}
        />

        <FormInput<CreateEventFormData>
          name="endTime"
          control={control}
          label={t('form.endTime')}
          inputProps={{ type: 'datetime-local', required: true }}
        />
      </div>

      <FormSelect<CreateEventFormData>
        name="eventType"
        control={control}
        label={t('form.eventType')}
        selectProps={{
          required: true,
          children: (
            <>
              <option value={EventType.Meeting}>{t('eventTypes.meeting')}</option>
              <option value={EventType.Personal}>{t('eventTypes.personal')}</option>
              <option value={EventType.Leave}>{t('eventTypes.leave')}</option>
              <option value={EventType.TaskDeadline}>{t('eventTypes.taskDeadline')}</option>
            </>
          ),
        }}
      />

      <FormInput<CreateEventFormData>
        name="location"
        control={control}
        label={t('form.location')}
      />

      <div className="flex items-center">
        <FormCheckbox
          label={t('form.isAllDay')}
          {...(useForm<CreateEventFormData>().register('isAllDay'))}
        />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          {t('form.cancel')}
        </Button>
        <Button type="submit" isLoading={isLoading}>
          {t('form.submit')}
        </Button>
      </div>
    </form>
  );
};

