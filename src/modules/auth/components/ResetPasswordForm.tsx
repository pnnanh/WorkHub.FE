/**
 * Reset password form
 */

import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import AuthLayout from './AuthLayout';
import { createAuthSchemas } from '../validators';
import type { ResetPasswordFormValues } from '../types';
import { useResetPassword } from '../hooks';
import { getApiFormErrorMessage, useApiFormErrors } from '../../../core/hooks/useApiFormErrors';
import Button from '../../../shared/components/ui/Button';
import FormInput from '../../../shared/components/forms/FormInput';
import Alert from '../../../shared/components/ui/Alert';
import { ROUTES } from '../../../shared/constants/routes';

interface ResetPasswordFormProps {
  defaultEmail?: string;
  defaultToken?: string;
  onSuccess?: () => void;
}

const ResetPasswordForm: React.FC<ResetPasswordFormProps> = ({ defaultEmail = '', defaultToken = '', onSuccess }) => {
  const { t, i18n } = useTranslation('auth');
  const { resetPasswordSchema } = useMemo(() => createAuthSchemas(t), [t, i18n.language]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const { control, handleSubmit, reset, setError } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: defaultEmail,
      token: defaultToken,
      newPassword: '',
      confirmPassword: '',
    },
  });

  const { mutate, isPending, error } = useResetPassword();
  useApiFormErrors(error, setError);
  const errorMessage = getApiFormErrorMessage(error);

  const onSubmit = handleSubmit((values) => {
    mutate(values, {
      onSuccess: () => {
        setSuccessMessage(t('resetPassword.successMessage'));
        reset({ ...values, newPassword: '', confirmPassword: '' });
        onSuccess?.();
      },
    });
  });

  return (
    <AuthLayout
      title={t('resetPassword.layoutTitle')}
      description={t('resetPassword.layoutDescription')}
      footer={
        <div className="text-sm text-muted-foreground">
          <span>{t('resetPassword.backToText')}</span>
          <Link to={ROUTES.LOGIN} className="font-semibold text-foreground hover:underline">
            {t('resetPassword.signIn')}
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
          label={t('resetPassword.email')}
          inputProps={{ type: 'email', autoComplete: 'email'}}
        />

        <FormInput<ResetPasswordFormValues>
          name="token"
          control={control}
          label={t('resetPassword.resetToken')}
          inputProps={{ placeholder: t('resetPassword.resetTokenPlaceholder') }}
        />

        <FormInput<ResetPasswordFormValues>
          name="newPassword"
          control={control}
          label={t('resetPassword.newPassword')}
          inputProps={{ type: 'password', autoComplete: 'new-password'}}
        />

        <FormInput<ResetPasswordFormValues>
          name="confirmPassword"
          control={control}
          label={t('resetPassword.confirmPasswordLabel')}
          inputProps={{ type: 'password', autoComplete: 'new-password'}}
        />

        <Button type="submit" className="w-full" isLoading={isPending}>
          {t('resetPassword.submitUpdate')}
        </Button>
      </form>
    </AuthLayout>
  );
};

export default ResetPasswordForm;

