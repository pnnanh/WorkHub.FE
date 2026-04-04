/**
 * Registration form
 */

import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import AuthLayout from './AuthLayout';
import { createAuthSchemas } from '../validators';
import type { RegisterFormValues } from '../types';
import { useRegister } from '../hooks';
import { getApiFormErrorMessage, useApiFormErrors } from '../../../core/hooks/useApiFormErrors';
import Button from '../../../shared/components/ui/Button';
import FormInput from '../../../shared/components/forms/FormInput';
import Alert from '../../../shared/components/ui/Alert';
import { ROUTES } from '../../../shared/constants/routes';

const RegisterForm: React.FC = () => {
  const { t, i18n } = useTranslation('auth');
  const { registerSchema } = useMemo(() => createAuthSchemas(t), [t, i18n.language]);
  
  const { control, handleSubmit, setError } = useForm<RegisterFormValues>({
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
  useApiFormErrors(error, setError);
  const errorMessage = getApiFormErrorMessage(error);

  const onSubmit = handleSubmit((values) => {
    mutate(values);
  });

  return (
    <AuthLayout
      title={t('register.layoutTitle')}
      description={t('register.layoutDescription')}
      footer={
        <div className="flex w-full justify-between text-sm text-muted-foreground">
          <span>
            {t('register.hasAccount')}{' '}
            <Link to={ROUTES.LOGIN} className="font-semibold text-foreground hover:underline">
              {t('register.signIn')}
            </Link>
          </span>
        </div>
      }
    >
      {errorMessage && <Alert variant="error" description={errorMessage} />}
      <Alert
        variant="info"
        title={t('register.passwordPolicyTitle')}
        description={t('register.passwordPolicyDescription')}
      />

      <form onSubmit={onSubmit} className="flex mx-auto w-full max-w-md shadow-md border border-(--input) rounded-lg flex-col gap-4 p-6">
        <FormInput<RegisterFormValues>
          name="firstName"
          control={control}
          label={t('register.firstName')}
          inputProps={{ autoComplete: 'given-name'}}
        />

        <FormInput<RegisterFormValues>
          name="lastName"
          control={control}
          label={t('register.lastName')}
          inputProps={{ autoComplete: 'family-name'}}
        />

        <FormInput<RegisterFormValues>
          name="email"
          control={control}
          label={t('register.email')}
          inputProps={{ type: 'email', autoComplete: 'email'}}
        />

        <FormInput<RegisterFormValues>
          name="phoneNumber"
          control={control}
          label={t('register.phone')}
          inputProps={{ type: 'tel', autoComplete: 'tel'}}
        />

        <FormInput<RegisterFormValues>
          name="password"
          control={control}
          label={t('register.password')}
          inputProps={{ type: 'password', autoComplete: 'new-password'}}
        />

        <FormInput<RegisterFormValues>
          name="confirmPassword"
          control={control}
          label={t('register.confirmPassword')}
          inputProps={{ type: 'password', autoComplete: 'new-password'}}
        />

        <Button type="submit" className="w-full" isLoading={isPending}>
          {t('register.submitCreate')}
        </Button>
      </form>
    </AuthLayout>
  );
};

export default RegisterForm;

