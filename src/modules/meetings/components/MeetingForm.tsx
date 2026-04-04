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
import { createMeetingSchemas, type CreateMeetingFormData } from '../validators/meeting.validators';

interface MeetingFormProps {
  onSubmit: (data: CreateMeetingFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
  defaultValues?: Partial<CreateMeetingFormData>;
  apiError?: ApiError | null;
}

export const MeetingForm = ({ onSubmit, onCancel, isLoading, defaultValues, apiError }: MeetingFormProps) => {
  const { t, i18n } = useTranslation('meetings');
  const { createMeetingSchema } = useMemo(() => createMeetingSchemas(t), [t, i18n.language]);
  const { control, handleSubmit, setError } = useForm<CreateMeetingFormData>({
    resolver: zodResolver(createMeetingSchema),
    defaultValues,
  });

  useApiFormErrors(apiError, setError);
  const errorMessage = getApiFormErrorMessage(apiError);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {errorMessage && <Alert variant="error" description={errorMessage} />}
      <FormInput<CreateMeetingFormData>
        name="title"
        control={control}
        label={t('form.title')}
        inputProps={{ required: true }}
      />

      <FormTextarea<CreateMeetingFormData>
        name="description"
        control={control}
        label={t('form.description')}
      />

      <div className="grid grid-cols-2 gap-4">
        <FormInput<CreateMeetingFormData>
          name="startTime"
          control={control}
          label={t('form.startTime')}
          inputProps={{ type: 'datetime-local', required: true }}
        />

        <FormInput<CreateMeetingFormData>
          name="endTime"
          control={control}
          label={t('form.endTime')}
          inputProps={{ type: 'datetime-local', required: true }}
        />
      </div>

      <FormInput<CreateMeetingFormData>
        name="location"
        control={control}
        label={t('form.location')}
        inputProps={{ placeholder: 'Conference Room A' }}
      />

      <FormInput<CreateMeetingFormData>
        name="meetingUrl"
        control={control}
        label={t('form.meetingUrl')}
        inputProps={{ type: 'url', placeholder: 'https://zoom.us/j/...' }}
      />

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          {t('actions.cancel')}
        </Button>
        <Button type="submit" isLoading={isLoading}>
          {t('form.submit')}
        </Button>
      </div>
    </form>
  );
};


