/**
 * Organization Form component
 */

import React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import Button from '../../../shared/components/ui/Button';
import FormInput from '../../../shared/components/forms/FormInput';
import FormTextarea from '../../../shared/components/forms/FormTextarea';
import { createOrganizationSchema, type CreateOrganizationFormValues } from '../validators';

interface OrganizationFormProps {
  onSubmit: (values: CreateOrganizationFormValues) => void;
  isSubmitting?: boolean;
  defaultValues?: Partial<CreateOrganizationFormValues>;
}

const OrganizationForm: React.FC<OrganizationFormProps> = ({
  onSubmit,
  isSubmitting,
  defaultValues,
}) => {
  const { control, handleSubmit } = useForm<CreateOrganizationFormValues>({
    resolver: zodResolver(createOrganizationSchema),
    defaultValues: defaultValues || { name: '', description: '', industry: '', logoUrl: '' },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <FormInput<CreateOrganizationFormValues>
        name="name"
        control={control}
        label="Organization Name"
        inputProps={{ placeholder: 'Acme Inc.' }}
      />

      <FormTextarea<CreateOrganizationFormValues>
        name="description"
        control={control}
        label="Description"
        textareaProps={{ rows: 3, placeholder: 'Brief description of your organization' }}
      />

      <FormInput<CreateOrganizationFormValues>
        name="industry"
        control={control}
        label="Industry"
        inputProps={{ placeholder: 'Technology, Healthcare, etc.' }}
      />

      <FormInput<CreateOrganizationFormValues>
        name="logoUrl"
        control={control}
        label="Logo URL"
        inputProps={{ placeholder: 'https://example.com/logo.png' }}
      />

      <Button type="submit" isLoading={isSubmitting} className="w-full">
        Create Organization
      </Button>
    </form>
  );
};

export default OrganizationForm;

