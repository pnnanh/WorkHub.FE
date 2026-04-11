/**
 * Shared layout for auth pages
 */

import React from 'react'
import { useTranslation } from 'react-i18next'
import bgAuth from '../../../assets/icons/bg-auth.png'
import { LanguageSwitcher } from '@/shared/components/ui/LanguageSwitcher'
import DayNightToggle from '@/shared/components/ui/DayNightToggle'

interface AuthLayoutProps {
  title: string
  subtitle?: string
  description?: string
  footer?: React.ReactNode
  children: React.ReactNode
}

const AuthLayout: React.FC<AuthLayoutProps> = ({
  title,
  subtitle,
  description,
  footer,
  children,
}) => {
  const { t } = useTranslation('auth')
  const helperText = description ?? subtitle

  return (
    <div className="bg-background relative flex items-center justify-center min-h-screen">
      <div className="absolute right-4 top-4 z-20 flex items-center gap-2 sm:right-6 sm:top-6">
        <DayNightToggle size={36} animationSpeed={0.5} />
        <LanguageSwitcher />
      </div>

      {/* Left Pane - Illustration (Hidden on mobile) */}
      <div className="w-1/2 h-screen hidden lg:block">
        <img
          src={bgAuth}
          alt={t('common.authBgAlt')}
          className="object-cover w-full h-full"
        />
      </div>
    
      {/* Right Pane - Auth Form */}
      <div className="flex h-screen w-full items-center px-5 pt-20 sm:px-7 sm:pt-24 md:px-7 lg:w-1/2 lg:px-10 lg:pt-0">
        <div className="w-full mx-auto max-w-md">
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-semibold mb-4">{title}</h1>
            {helperText && <p className="text-sm text-muted-foreground">{helperText}</p>}
          </div>

          {children}

          {footer && <div className="mt-8 pt-6 border-t border-border">{footer}</div>}
        </div>
      </div>
    </div>
  )
}

export default AuthLayout

