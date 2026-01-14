/**
 * Verify email form
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import AuthLayout from './AuthLayout';
import { verifyEmailSchema } from '../validators';
import type { VerifyEmailFormValues } from '../types';
import { useVerifyEmail } from '../hooks';
import Button from '../../../shared/components/ui/Button';
import FormInput from '../../../shared/components/forms/FormInput';
import Alert from '../../../shared/components/ui/Alert';
import { ROUTES } from '../../../shared/constants/routes';
import { getApiErrorMessage } from '../../../core/hooks/useApi';

interface VerifyEmailFormProps {
  defaultEmail?: string;
}

const VerifyEmailForm: React.FC<VerifyEmailFormProps> = ({ defaultEmail = '' }) => {
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const { control, handleSubmit } = useForm<VerifyEmailFormValues>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: {
      email: defaultEmail,
      token: '',
    },
  });

  const { mutate, isPending, error } = useVerifyEmail();
  const errorMessage = error ? getApiErrorMessage(error) : null;

  const onSubmit = handleSubmit((values) => {
    mutate(values, {
      onSuccess: () => setSuccessMessage('Email verified successfully. You can sign in now.'),
    });
  });

  return (
    <AuthLayout
      title="Verify your email"
      description="Paste the verification code we emailed you"
      footer={
        <div className="text-sm text-slate-600">
          Already verified?{' '}
          <Link to={ROUTES.LOGIN} className="font-semibold text-slate-900 hover:underline">
            Sign in
          </Link>
        </div>
      }
    >
      {successMessage && <Alert variant="success" description={successMessage} />}
      {errorMessage && <Alert variant="error" description={errorMessage} />}

      <form onSubmit={onSubmit} className="space-y-3">
        <FormInput<VerifyEmailFormValues>
          name="email"
          control={control}
          label="Email"
          inputProps={{ type: 'email', autoComplete: 'email', placeholder: 'you@company.com' }}
        />

        <FormInput<VerifyEmailFormValues>
          name="token"
          control={control}
          label="Verification token"
          inputProps={{ placeholder: 'Paste your verification token' }}
        />

        <Button type="submit" className="w-full" isLoading={isPending}>
          Verify email
        </Button>
      </form>
    </AuthLayout>
  );
};

export default VerifyEmailForm;
