/**
 * Task Form component
 */

import React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import Button from '../../../shared/components/ui/Button';
import FormInput from '../../../shared/components/forms/FormInput';
import FormTextarea from '../../../shared/components/forms/FormTextarea';
import FormSelect from '../../../shared/components/forms/FormSelect';
import { createTaskSchema, type CreateTaskFormValues } from '../validators';
import { TaskPriority } from '../types';

interface TaskFormProps {
  organizationId: string;
  teamId?: string;
  onSubmit: (values: CreateTaskFormValues) => void;
  isSubmitting?: boolean;
  defaultValues?: Partial<CreateTaskFormValues>;
}

const TaskForm: React.FC<TaskFormProps> = ({
  organizationId,
  teamId,
  onSubmit,
  isSubmitting,
  defaultValues,
}) => {
  const { control, handleSubmit } = useForm<CreateTaskFormValues>({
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

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <FormInput<CreateTaskFormValues>
        name="title"
        control={control}
        label="Task Title"
        inputProps={{ placeholder: 'Complete the feature' }}
      />

      <FormTextarea<CreateTaskFormValues>
        name="description"
        control={control}
        label="Description"
        textareaProps={{ rows: 4, placeholder: 'Detailed description of the task' }}
      />

      <FormSelect<CreateTaskFormValues>
        name="priority"
        control={control}
        label="Priority"
        selectProps={{
          children: (
            <>
              <option value={TaskPriority.Low}>Low</option>
              <option value={TaskPriority.Medium}>Medium</option>
              <option value={TaskPriority.High}>High</option>
              <option value={TaskPriority.Urgent}>Urgent</option>
            </>
          ),
        }}
      />

      <FormInput<CreateTaskFormValues>
        name="assigneeId"
        control={control}
        label="Assignee ID (Optional)"
        inputProps={{ placeholder: 'User ID to assign' }}
      />

      <FormInput<CreateTaskFormValues>
        name="dueDate"
        control={control}
        label="Due Date (Optional)"
        inputProps={{ type: 'datetime-local', placeholder: '' }}
      />

      <Button type="submit" isLoading={isSubmitting} className="w-full">
        Create Task
      </Button>
    </form>
  );
};

export default TaskForm;
