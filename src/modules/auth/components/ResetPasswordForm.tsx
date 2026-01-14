/**
 * Reset password form
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import AuthLayout from './AuthLayout';
import { resetPasswordSchema } from '../validators';
import type { ResetPasswordFormValues } from '../types';
import { useResetPassword } from '../hooks';
import Button from '../../../shared/components/ui/Button';
import FormInput from '../../../shared/components/forms/FormInput';
import Alert from '../../../shared/components/ui/Alert';
import { ROUTES } from '../../../shared/constants/routes';
import { getApiErrorMessage } from '../../../core/hooks/useApi';

interface ResetPasswordFormProps {
  defaultEmail?: string;
  defaultToken?: string;
  onSuccess?: () => void;
}

const ResetPasswordForm: React.FC<ResetPasswordFormProps> = ({ defaultEmail = '', defaultToken = '', onSuccess }) => {
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const { control, handleSubmit, reset } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: defaultEmail,
      token: defaultToken,
      newPassword: '',
      confirmPassword: '',
    },
  });

  const { mutate, isPending, error } = useResetPassword();
  const errorMessage = error ? getApiErrorMessage(error) : null;

  const onSubmit = handleSubmit((values) => {
    mutate(values, {
      onSuccess: () => {
        setSuccessMessage('Password updated successfully. You can now sign in.');
        reset({ ...values, newPassword: '', confirmPassword: '' });
        onSuccess?.();
      },
    });
  });

  return (
    <AuthLayout
      title="Reset password"
      description="Enter your new password"
      footer={
        <div className="text-sm text-slate-600">
          <span>Back to </span>
          <Link to={ROUTES.LOGIN} className="font-semibold text-slate-900 hover:underline">
            sign in
          </Link>
        </div>
      }
    >
      {successMessage && <Alert variant="success" description={successMessage} />}
      {errorMessage && <Alert variant="error" description={errorMessage} />}

      <form onSubmit={onSubmit} className="space-y-3">
        <FormInput<ResetPasswordFormValues>
          name="email"
          control={control}
          label="Email"
          inputProps={{ type: 'email', autoComplete: 'email', placeholder: 'you@company.com' }}
        />

        <FormInput<ResetPasswordFormValues>
          name="token"
          control={control}
          label="Reset token"
          inputProps={{ placeholder: 'Paste the token from your email' }}
        />

        <FormInput<ResetPasswordFormValues>
          name="newPassword"
          control={control}
          label="New password"
          inputProps={{ type: 'password', autoComplete: 'new-password', placeholder: '••••••••' }}
        />

        <FormInput<ResetPasswordFormValues>
          name="confirmPassword"
          control={control}
          label="Confirm password"
          inputProps={{ type: 'password', autoComplete: 'new-password', placeholder: '••••••••' }}
        />

        <Button type="submit" className="w-full" isLoading={isPending}>
          Update password
        </Button>
      </form>
    </AuthLayout>
  );
};

export default ResetPasswordForm;
