/**
 * Verify email form
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import AuthLayout from './AuthLayout';
import { createAuthSchemas } from '../validators';
import type { VerifyEmailFormValues } from '../types';
import { useVerifyEmail } from '../hooks';
import { getApiFormErrorMessage, useApiFormErrors } from '../../../core/hooks/useApiFormErrors';
import Button from '../../../shared/components/ui/Button';
import FormInput from '../../../shared/components/forms/FormInput';
import Alert from '../../../shared/components/ui/Alert';
import { ROUTES } from '../../../shared/constants/routes';

const attemptedAutoVerifications = new Set<string>();

interface VerifyEmailFormProps {
  defaultEmail?: string;
  defaultUserId?: string;
  defaultVerificationToken?: string;
}

const VerifyEmailForm: React.FC<VerifyEmailFormProps> = ({
  defaultEmail = '',
  defaultUserId = '',
  defaultVerificationToken = '',
}) => {
  const { t, i18n } = useTranslation('auth');
  const { verifyEmailSchema } = useMemo(() => createAuthSchemas(t), [t, i18n.language]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const hasAutoSubmittedRef = useRef(false);
  const autoVerificationKey = defaultUserId && defaultVerificationToken
    ? `${defaultUserId}:${defaultVerificationToken}`
    : null;

  const { control, handleSubmit, setError } = useForm<VerifyEmailFormValues>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: {
      userId: defaultUserId,
      verificationToken: defaultVerificationToken,
    },
  });

  const { mutate, isPending, error } = useVerifyEmail();
  useApiFormErrors(error, setError);
  const errorMessage = getApiFormErrorMessage(error);

  useEffect(() => {
    if (!defaultUserId || !defaultVerificationToken || hasAutoSubmittedRef.current || !autoVerificationKey) {
      return;
    }

    if (attemptedAutoVerifications.has(autoVerificationKey)) {
      hasAutoSubmittedRef.current = true;
      return;
    }

    hasAutoSubmittedRef.current = true;
    attemptedAutoVerifications.add(autoVerificationKey);

    mutate(
      {
        userId: defaultUserId,
        verificationToken: defaultVerificationToken,
      },
      {
        onSuccess: () => setSuccessMessage(t('verifyEmail.successMessage')),
        onError: () => {
          attemptedAutoVerifications.delete(autoVerificationKey);
          hasAutoSubmittedRef.current = false;
        },
      }
    );
  }, [autoVerificationKey, defaultUserId, defaultVerificationToken, mutate, t]);

  const retryAutoVerification = () => {
    if (!defaultUserId || !defaultVerificationToken || !autoVerificationKey) {
      return;
    }

    hasAutoSubmittedRef.current = true;
    attemptedAutoVerifications.add(autoVerificationKey);

    mutate(
      {
        userId: defaultUserId,
        verificationToken: defaultVerificationToken,
      },
      {
        onSuccess: () => setSuccessMessage(t('verifyEmail.successMessage')),
        onError: () => {
          attemptedAutoVerifications.delete(autoVerificationKey);
          hasAutoSubmittedRef.current = false;
        },
      }
    );
  };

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

      {defaultUserId && defaultVerificationToken ? (
        <div className="space-y-3 text-sm text-muted-foreground">
          <p>{defaultEmail ? `Verifying ${defaultEmail}...` : 'Verifying your email address...'}</p>
          <p className="text-xs text-muted-foreground/80">Please wait while we confirm your email verification link.</p>
          {!successMessage && (
            <Button
              type="button"
              className="w-full"
              isLoading={isPending}
              onClick={retryAutoVerification}
              disabled={isPending}
            >
              {t('verifyEmail.submitVerify')}
            </Button>
          )}
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-3">
          <FormInput<VerifyEmailFormValues>
            name="userId"
            control={control}
            label={t('verifyEmail.userId')}
            inputProps={{ type: 'text', autoComplete: 'off' }}
          />

          <FormInput<VerifyEmailFormValues>
            name="verificationToken"
            control={control}
            label={t('verifyEmail.token')}
            inputProps={{ type: 'text', autoComplete: 'off' }}
          />

          <Button type="submit" className="w-full" isLoading={isPending}>
            {t('verifyEmail.submitVerify')}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
};

export default VerifyEmailForm;

