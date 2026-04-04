/**
 * User profile edit form
 */

import React, { useEffect, useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { ApiError } from '../../../core/types/api.types';
import { getApiFormErrorMessage, useApiFormErrors } from '../../../core/hooks/useApiFormErrors';
import Button from '../../../shared/components/ui/Button';
import FormInput from '../../../shared/components/forms/FormInput';
import FormTextarea from '../../../shared/components/forms/FormTextarea';
import Alert from '../../../shared/components/ui/Alert';
import { createUserSchemas, type UpdateProfileFormValues } from '../validators';
import type { UserProfile } from '../types';

interface UserProfileEditProps {
  profile: UserProfile;
  onSubmit: (values: UpdateProfileFormValues) => void;
  isSubmitting?: boolean;
  apiError?: ApiError | null;
  successMessage?: string | null;
}

const UserProfileEdit: React.FC<UserProfileEditProps> = ({ profile, onSubmit, isSubmitting, apiError, successMessage }) => {
  const { t, i18n } = useTranslation('users');
  const { updateProfileSchema } = useMemo(() => createUserSchemas(t), [t, i18n.language]);

  const { control, handleSubmit, reset, setError } = useForm<UpdateProfileFormValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      firstName: profile.firstName,
      lastName: profile.lastName,
      phoneNumber: profile.phoneNumber || '',
      avatar: profile.avatar || '',
      bio: profile.bio || '',
    },
  });

  useEffect(() => {
    reset({
      firstName: profile.firstName,
      lastName: profile.lastName,
      phoneNumber: profile.phoneNumber || '',
      avatar: profile.avatar || '',
      bio: profile.bio || '',
    });
  }, [profile, reset]);

  useApiFormErrors(apiError, setError);
  const errorMessage = getApiFormErrorMessage(apiError);

  return (
    <div className="space-y-4">
      {errorMessage && <Alert variant="error" description={errorMessage} />}
      {successMessage && <Alert variant="success" description={successMessage} />}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="grid gap-3 md:grid-cols-2">
          <FormInput<UpdateProfileFormValues>
            name="firstName"
            control={control}
            label={t('form.firstName', { defaultValue: 'First name' })}
            inputProps={{ placeholder: 'Jane' }}
          />
          <FormInput<UpdateProfileFormValues>
            name="lastName"
            control={control}
            label={t('form.lastName', { defaultValue: 'Last name' })}
            inputProps={{ placeholder: 'Doe' }}
          />
        </div>

        <FormInput<UpdateProfileFormValues>
          name="phoneNumber"
          control={control}
          label={t('form.phoneNumber', { defaultValue: 'Phone' })}
          inputProps={{ placeholder: '+1 555 000 0000' }}
        />

        <FormInput<UpdateProfileFormValues>
          name="avatar"
          control={control}
          label={t('form.avatar', { defaultValue: 'Avatar URL' })}
          inputProps={{ placeholder: 'https://...' }}
        />

        <FormTextarea<UpdateProfileFormValues>
          name="bio"
          control={control}
          label={t('form.bio', { defaultValue: 'Bio' })}
          textareaProps={{ rows: 4, placeholder: 'A short bio (optional)' }}
        />

        <Button type="submit" isLoading={isSubmitting}>
          {t('form.saveChanges', { defaultValue: 'Save changes' })}
        </Button>
      </form>
    </div>
  );
};

export default UserProfileEdit;

