/**
 * Login form
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import AuthLayout from './AuthLayout';
import { loginSchema } from '../validators';
import type { LoginFormValues } from '../types';
import { useLogin } from '../hooks';
import Button from '../../../shared/components/ui/Button';
import FormInput from '../../../shared/components/forms/FormInput';
import Alert from '../../../shared/components/ui/Alert';
import { ROUTES } from '../../../shared/constants/routes';
import { getApiErrorMessage } from '../../../core/hooks/useApi';

const LoginForm: React.FC = () => {
  const { control, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
    mode: 'onBlur',
  });

  const { mutate, isPending, error } = useLogin();

  const onSubmit = handleSubmit(
    (values: LoginFormValues) => {
      // Prevent duplicate submission
      if (isPending) {
        console.log('%c⚠️ Login already in progress - ignoring duplicate submission', 'color: #f59e0b; font-weight: bold');
        return;
      }
      
      console.log('%c🔐 Login Form Valid - Submitting', 'color: #10b981; font-weight: bold; font-size: 14px', values);
      mutate(values);
    },
    (errors) => {
      console.error('%c❌ Login Form Validation Failed', 'color: #ef4444; font-weight: bold; font-size: 14px', errors);
    }
  );

  console.log('Form state:', { errors, isPending });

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

      <form onSubmit={(e) => {
        e.preventDefault();
        // Prevent duplicate submission
        if (isPending) {
          console.log('%c⚠️ Form submit ignored - already pending', 'color: #f59e0b; font-weight: bold');
          return;
        }
        console.log('%c📝 Form Submit Event', 'color: #3b82f6; font-weight: bold');
        onSubmit(e);
      }} className="space-y-3">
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

        <Button 
          type="submit" 
          className="w-full" 
          isLoading={isPending}
          disabled={isPending}
        >
          Sign in
        </Button>
      </form>
    </AuthLayout>
  );
};

export default LoginForm;
