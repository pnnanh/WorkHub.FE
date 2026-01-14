/**
 * Login form
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, Resolver } from 'react-hook-form';
import AuthLayout from './AuthLayout';
import { loginSchema } from '../validators';
import type { LoginFormValues } from '../types';
import { useLogin } from '../hooks';
import Button from '../../../shared/components/ui/Button';
import FormInput from '../../../shared/components/forms/FormInput';
import Checkbox from '../../../shared/components/ui/Checkbox';
import Alert from '../../../shared/components/ui/Alert';
import { ROUTES } from '../../../shared/constants/routes';
import { getApiErrorMessage } from '../../../core/hooks/useApi';

const LoginForm: React.FC = () => {
  const { control, handleSubmit } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema) as Resolver<LoginFormValues>,
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const { mutate, isPending, error } = useLogin();

  const onSubmit = handleSubmit((values: LoginFormValues) => {
    mutate(values);
  });

  const errorMessage = error ? getApiErrorMessage(error) : null;

  return (
    <AuthLayout
      title="Welcome back"
      description="Sign in to access your workspace"
      footer={
        <div className="flex w-full justify-between text-sm text-slate-600">
          <span>
            New here?{' '}
            <Link to={ROUTES.REGISTER} className="font-semibold text-slate-900 hover:underline">
              Create account
            </Link>
          </span>
          <Link to={ROUTES.FORGOT_PASSWORD} className="font-semibold text-slate-900 hover:underline">
            Forgot password?
          </Link>
        </div>
      }
    >
      {errorMessage && <Alert variant="error" description={errorMessage} />}

      <form onSubmit={onSubmit} className="space-y-3">
        <FormInput<LoginFormValues>
          name="email"
          control={control}
          label="Email"
          inputProps={{ type: 'email', placeholder: 'you@company.com', autoComplete: 'email' }}
        />

        <FormInput<LoginFormValues>
          name="password"
          control={control}
          label="Password"
          inputProps={{ type: 'password', placeholder: '••••••••', autoComplete: 'current-password' }}
        />

        <Controller
          control={control}
          name="rememberMe"
          render={({ field }) => (
            <label className="flex cursor-pointer items-center space-x-2 text-sm text-slate-700">
              <Checkbox
                checked={!!field.value}
                onChange={(e) => field.onChange(e.target.checked)}
                onBlur={field.onBlur}
                name={field.name}
                ref={field.ref}
              />
              <span>Remember me</span>
            </label>
          )}
        />

        <Button type="submit" className="w-full" isLoading={isPending}>
          Sign in
        </Button>
      </form>
    </AuthLayout>
  );
};

export default LoginForm;
