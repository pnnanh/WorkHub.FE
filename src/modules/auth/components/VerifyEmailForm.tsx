/**
 * Verify email form
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation('auth');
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
      onSuccess: () => setSuccessMessage(t('verifyEmail.successMessage')),
    });
  });

  return (
    <AuthLayout
      title={t('verifyEmail.layoutTitle')}
      description={t('verifyEmail.layoutDescription')}
      footer={
        <div className="text-sm text-muted-foreground">
          {t('verifyEmail.alreadyVerified')}{' '}
          <Link to={ROUTES.LOGIN} className="font-semibold text-foreground hover:underline">
            {t('verifyEmail.signIn')}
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
          label={t('verifyEmail.email')}
          inputProps={{ type: 'email', autoComplete: 'email', placeholder: t('verifyEmail.emailPlaceholder') }}
        />

        <FormInput<VerifyEmailFormValues>
          name="token"
          control={control}
          label={t('verifyEmail.token')}
          inputProps={{ placeholder: t('verifyEmail.tokenPlaceholder') }}
        />

        <Button type="submit" className="w-full" isLoading={isPending}>
          {t('verifyEmail.submitVerify')}
        </Button>
      </form>
    </AuthLayout>
  );
};

export default VerifyEmailForm;

