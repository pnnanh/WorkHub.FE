/**
 * Login form - Clean production version
 */

import React from 'react'
import { Link } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useMemo } from 'react'

import AuthLayout from './AuthLayout'
import { createAuthSchemas } from '../validators'
import type { LoginFormValues } from '../types'
import { useLogin } from '../hooks'
import { getApiFormErrorMessage, useApiFormErrors } from '../../../core/hooks/useApiFormErrors'

import Button from '../../../shared/components/ui/Button'
import Alert from '../../../shared/components/ui/Alert'
import Checkbox from '../../../shared/components/ui/Checkbox'
import Input from '@/shared/components/ui/Input'

import { ROUTES } from '../../../shared/constants/routes'
import googleLogo from '../../../assets/icons/logo-google.png'

const LoginForm: React.FC = () => {
  const { t, i18n } = useTranslation('auth')
  const { loginSchema } = useMemo(() => createAuthSchemas(t), [t, i18n.language])
  
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
    mode: 'onBlur',
  })

  const { mutate, isPending, error } = useLogin()
  useApiFormErrors(error, setError)

  const onSubmit = (values: LoginFormValues) => {
    if (isPending) return
    mutate(values)
  }

  const errorMessage = getApiFormErrorMessage(error)

  return (
    <AuthLayout
      title={t('login.layoutTitle')}
      description={t('login.layoutDescription')}
      footer={
        <div className="w-full space-y-4">
          <p className="text-center text-sm text-muted-foreground">
            {t('login.noAccount')}{' '}
            <Link to={ROUTES.REGISTER} className="font-semibold text-primary hover:underline">
              {t('login.registerNow')}
            </Link>
          </p>
        </div>
      }
    >
      {errorMessage && <Alert variant="error" description={errorMessage} />}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex mx-auto w-full max-w-md shadow-md border border-(--input) rounded-lg flex-col gap-4 p-6"
      >        
        <div className="w-full mb-2 lg:mb-0">
          {/* google button */}
          <Button className="w-full bg-card text-foreground text-center border border-border rounded-md py-2.75 px-3.75 flex items-center gap-2.5 text-[1rem] ">
            <img
              src={googleLogo}
              alt={t('login.altGoogleLogo')}
              className="w-6.25"
            />
            {t('login.googleButton')}
          </Button>
        </div>        
        <div className="flex items-center mb-3">
          <hr className="h-0 border-b border-solid border-grey-500 grow" />
          <p className="mx-4 text-grey-600">{t('login.or')}</p>
          <hr className="h-0 border-b border-solid border-grey-500 grow" />
        </div>

        {/* EMAIL */}
        <div className="w-full">
          <Input
            id="email"
            type="email"
            label={t('login.email')}
            autoComplete="email"
            {...register('email')}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-(--destructive)">{errors.email.message}</p>
          )}
        </div>

        {/* PASSWORD */}
        <div className="w-full">
          <Input
            id="password"
            type="password"
            label={t('login.password')}
            autoComplete="current-password"
            {...register('password')}
          />
          {errors.password && (
            <p className="mt-1 text-xs text-(--destructive)">{errors.password.message}</p>
          )}
        </div>

        {/* REMEMBER ME */}
        <div className="flex items-center justify-between">
          <label className="flex items-center cursor-pointer">
            <Checkbox label={t('login.rememberMe')} {...register('rememberMe')} />
          </label>

          <Link
            to={ROUTES.FORGOT_PASSWORD}
            className="text-sm font-medium text-(--primary) hover:underline"
          >
            {t('login.forgotPassword')}
          </Link>
        </div>

        {/* SUBMIT */}
        <Button type="submit" className="w-full" isLoading={isPending} disabled={isPending}>
          {t('login.submit')}
        </Button>
      </form>
    </AuthLayout>
  )
}

export default LoginForm

