/**
 * Forgot password form
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import AuthLayout from './AuthLayout';
import { forgotPasswordSchema } from '../validators';
import type { ForgotPasswordFormValues } from '../types';
import { useForgotPassword } from '../hooks';
import Button from '../../../shared/components/ui/Button';
import FormInput from '../../../shared/components/forms/FormInput';
import Alert from '../../../shared/components/ui/Alert';
import { ROUTES } from '../../../shared/constants/routes';
import { getApiErrorMessage } from '../../../core/hooks/useApi';

const ForgotPasswordForm: React.FC = () => {
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const { control, handleSubmit, reset } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const { mutate, isPending, error } = useForgotPassword();
  const errorMessage = error ? getApiErrorMessage(error) : null;

  const onSubmit = handleSubmit((values) => {
    mutate(values, {
      onSuccess: () => {
        setSuccessMessage('If an account exists for this email, a reset link has been sent.');
        reset(values);
      },
    });
  });

  return (
    <AuthLayout
      title="Forgot password"
      description="Enter your email and we'll send you a reset link"
      footer={
        <div className="text-sm text-slate-600">
          Remembered your password?{' '}
          <Link to={ROUTES.LOGIN} className="font-semibold text-slate-900 hover:underline">
            Back to sign in
          </Link>
        </div>
      }
    >
      {successMessage && <Alert variant="success" description={successMessage} />}
      {errorMessage && <Alert variant="error" description={errorMessage} />}

      <form onSubmit={onSubmit} className="space-y-3">
        <FormInput<ForgotPasswordFormValues>
          name="email"
          control={control}
          label="Email"
          inputProps={{ type: 'email', autoComplete: 'email', placeholder: 'you@company.com' }}
        />

        <Button type="submit" className="w-full" isLoading={isPending}>
          Send reset link
        </Button>
      </form>
    </AuthLayout>
  );
};

export default ForgotPasswordForm;
