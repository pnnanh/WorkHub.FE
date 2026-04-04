/**
 * Forgot password form
 */

import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import AuthLayout from './AuthLayout';
import { createAuthSchemas } from '../validators';
import type { ForgotPasswordFormValues } from '../types';
import { useForgotPassword } from '../hooks';
import { getApiFormErrorMessage, useApiFormErrors } from '../../../core/hooks/useApiFormErrors';
import Button from '../../../shared/components/ui/Button';
import FormInput from '../../../shared/components/forms/FormInput';
import Alert from '../../../shared/components/ui/Alert';
import { ROUTES } from '../../../shared/constants/routes';

const ForgotPasswordForm: React.FC = () => {
  const { t, i18n } = useTranslation('auth');
  const { forgotPasswordSchema } = useMemo(() => createAuthSchemas(t), [t, i18n.language]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const { control, handleSubmit, reset, setError } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const { mutate, isPending, error } = useForgotPassword();
  useApiFormErrors(error, setError);
  const errorMessage = getApiFormErrorMessage(error);

  const onSubmit = handleSubmit((values) => {
    mutate(values, {
      onSuccess: () => {
        setSuccessMessage(t('forgotPassword.successMessage'));
        reset(values);
      },
    });
  });

  return (
    <AuthLayout
      title={t('forgotPassword.layoutTitle')}
      description={t('forgotPassword.layoutDescription')}
      footer={
        <div className="text-sm text-muted-foreground">
          {t('forgotPassword.rememberedPassword')}{' '}
          <Link to={ROUTES.LOGIN} className="font-semibold text-foreground hover:underline">
            {t('forgotPassword.backToSignIn')}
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
          label={t('forgotPassword.email')}
          inputProps={{ type: 'email', autoComplete: 'email'}}
        />

        <Button type="submit" className="w-full" isLoading={isPending}>
          {t('forgotPassword.submitSend')}
        </Button>
      </form>
    </AuthLayout>
  );
};

export default ForgotPasswordForm;

