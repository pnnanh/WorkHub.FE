import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/shared/components/ui/Button';
import FormInput from '@/shared/components/forms/FormInput';
import FormTextarea from '@/shared/components/forms/FormTextarea';
import { createMeetingSchema, type CreateMeetingFormData } from '../validators/meeting.validators';

interface MeetingFormProps {
  onSubmit: (data: CreateMeetingFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
  defaultValues?: Partial<CreateMeetingFormData>;
}

export const MeetingForm = ({ onSubmit, onCancel, isLoading, defaultValues }: MeetingFormProps) => {
  const { control, handleSubmit } = useForm<CreateMeetingFormData>({
    resolver: zodResolver(createMeetingSchema),
    defaultValues,
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <FormInput<CreateMeetingFormData>
        name="title"
        control={control}
        label="Title"
        inputProps={{ required: true }}
      />

      <FormTextarea<CreateMeetingFormData>
        name="description"
        control={control}
        label="Description"
      />

      <div className="grid grid-cols-2 gap-4">
        <FormInput<CreateMeetingFormData>
          name="startTime"
          control={control}
          label="Start Time"
          inputProps={{ type: 'datetime-local', required: true }}
        />

        <FormInput<CreateMeetingFormData>
          name="endTime"
          control={control}
          label="End Time"
          inputProps={{ type: 'datetime-local', required: true }}
        />
      </div>

      <FormInput<CreateMeetingFormData>
        name="location"
        control={control}
        label="Location"
        inputProps={{ placeholder: 'Conference Room A' }}
      />

      <FormInput<CreateMeetingFormData>
        name="meetingUrl"
        control={control}
        label="Meeting URL"
        inputProps={{ type: 'url', placeholder: 'https://zoom.us/j/...' }}
      />

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isLoading}>
          Create Meeting
        </Button>
      </div>
    </form>
  );
};
