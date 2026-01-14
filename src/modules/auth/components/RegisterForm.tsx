/**
 * Registration form
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import AuthLayout from './AuthLayout';
import { registerSchema } from '../validators';
import type { RegisterFormValues } from '../types';
import { useRegister } from '../hooks';
import Button from '../../../shared/components/ui/Button';
import FormInput from '../../../shared/components/forms/FormInput';
import Alert from '../../../shared/components/ui/Alert';
import { ROUTES } from '../../../shared/constants/routes';
import { getApiErrorMessage } from '../../../core/hooks/useApi';

const RegisterForm: React.FC = () => {
  const { control, handleSubmit } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      phoneNumber: '',
    },
  });

  const { mutate, isPending, error } = useRegister();
  const errorMessage = error ? getApiErrorMessage(error) : null;

  const onSubmit = handleSubmit((values) => {
    mutate(values);
  });

  return (
    <AuthLayout
      title="Create your account"
      description="Join WorkHub to collaborate with your team"
      footer={
        <div className="flex w-full justify-between text-sm text-slate-600">
          <span>
            Already have an account?{' '}
            <Link to={ROUTES.LOGIN} className="font-semibold text-slate-900 hover:underline">
              Sign in
            </Link>
          </span>
        </div>
      }
    >
      {errorMessage && <Alert variant="error" description={errorMessage} />}
      <Alert
        variant="info"
        title="Password policy"
        description="Use at least 8 characters with upper, lower, and a number."
      />

      <form onSubmit={onSubmit} className="space-y-3">
        <FormInput<RegisterFormValues>
          name="firstName"
          control={control}
          label="First name"
          inputProps={{ autoComplete: 'given-name', placeholder: 'Jane' }}
        />

        <FormInput<RegisterFormValues>
          name="lastName"
          control={control}
          label="Last name"
          inputProps={{ autoComplete: 'family-name', placeholder: 'Doe' }}
        />

        <FormInput<RegisterFormValues>
          name="email"
          control={control}
          label="Email"
          inputProps={{ type: 'email', autoComplete: 'email', placeholder: 'you@company.com' }}
        />

        <FormInput<RegisterFormValues>
          name="phoneNumber"
          control={control}
          label="Phone (optional)"
          inputProps={{ type: 'tel', autoComplete: 'tel', placeholder: '+1 555 000 0000' }}
        />

        <FormInput<RegisterFormValues>
          name="password"
          control={control}
          label="Password"
          inputProps={{ type: 'password', autoComplete: 'new-password', placeholder: '••••••••' }}
        />

        <FormInput<RegisterFormValues>
          name="confirmPassword"
          control={control}
          label="Confirm password"
          inputProps={{ type: 'password', autoComplete: 'new-password', placeholder: '••••••••' }}
        />

        <Button type="submit" className="w-full" isLoading={isPending}>
          Create account
        </Button>
      </form>
    </AuthLayout>
  );
};

export default RegisterForm;
