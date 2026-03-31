/**
 * Shared layout for auth pages
 */

import React from 'react'
import { useTranslation } from 'react-i18next'
import bgAuth from '../../../assets/icons/bg-auth.png'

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
    <div className="bg-background flex justify-center items-center h-screen">
      {/* Left Pane - Illustration (Hidden on mobile) */}
      <div className="w-1/2 h-screen hidden lg:block">
        <img
          src={bgAuth}
          alt={t('common.authBgAlt')}
          className="object-cover w-full h-full"
        />
      </div>
    
      {/* Right Pane - Auth Form */}
      <div className="lg:px-10 md:px-7 flex items-center h-screen w-full lg:w-1/2">
        <div className="w-ful mx-auto max-w-md">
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

