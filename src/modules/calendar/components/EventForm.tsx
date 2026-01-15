import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/shared/components/ui/Button';
import FormInput from '@/shared/components/forms/FormInput';
import FormTextarea from '@/shared/components/forms/FormTextarea';
import FormSelect from '@/shared/components/forms/FormSelect';
import FormCheckbox from '@/shared/components/forms/FormCheckbox';
import { createEventSchema, type CreateEventFormData } from '../validators/calendar.validators';
import { EventType } from '../types/calendar.types';

interface EventFormProps {
  onSubmit: (data: CreateEventFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
  defaultValues?: Partial<CreateEventFormData>;
}

export const EventForm = ({ onSubmit, onCancel, isLoading, defaultValues }: EventFormProps) => {
  const { control, handleSubmit } = useForm<CreateEventFormData>({
    resolver: zodResolver(createEventSchema),
    defaultValues: {
      isAllDay: false,
      eventType: EventType.Meeting,
      ...defaultValues,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <FormInput<CreateEventFormData>
        name="title"
        control={control}
        label="Title"
        inputProps={{ required: true }}
      />

      <FormTextarea<CreateEventFormData>
        name="description"
        control={control}
        label="Description"
      />

      <div className="grid grid-cols-2 gap-4">
        <FormInput<CreateEventFormData>
          name="startTime"
          control={control}
          label="Start Time"
          inputProps={{ type: 'datetime-local', required: true }}
        />

        <FormInput<CreateEventFormData>
          name="endTime"
          control={control}
          label="End Time"
          inputProps={{ type: 'datetime-local', required: true }}
        />
      </div>

      <FormSelect<CreateEventFormData>
        name="eventType"
        control={control}
        label="Event Type"
        selectProps={{
          required: true,
          children: (
            <>
              <option value={EventType.Meeting}>Meeting</option>
              <option value={EventType.Personal}>Personal</option>
              <option value={EventType.Leave}>Leave</option>
              <option value={EventType.TaskDeadline}>Task Deadline</option>
            </>
          ),
        }}
      />

      <FormInput<CreateEventFormData>
        name="location"
        control={control}
        label="Location"
      />

      <div className="flex items-center">
        <FormCheckbox
          label="All Day Event"
          {...control.register('isAllDay')}
        />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isLoading}>
          Create Event
        </Button>
      </div>
    </form>
  );
};
