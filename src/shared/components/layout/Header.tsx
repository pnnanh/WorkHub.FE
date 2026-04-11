/**
 * Header component - Modern gradient design with Tailwind CSS
 */

import React from 'react'
import { useTranslation } from 'react-i18next'
import { NotificationBell } from '../../../modules/notifications/components/NotificationBell'
import { LanguageSwitcher } from '@/shared/components/ui/LanguageSwitcher'
import { AccessibilityPreferences } from '@/shared/components/ui/AccessibilityPreferences'
import DayNightToggle from '@/shared/components/ui/DayNightToggle'

interface HeaderProps {
  onToggleSidebar?: () => void
}

const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  const { t } = useTranslation('common')

  return (
    <header
      className="sticky top-0 flex z-100 items-center justify-between px-6 py-3.5 
        bg-(--background-solid)
        border-b border-border/80
        shadow-sm shadow-foreground/5 dark:shadow-foreground/20
        transition-all duration-300"
      aria-label={t('app.name')}
    >
      {/* Brand Section */}
      <div className="flex items-center gap-4 animate-[slideIn_0.5s_ease-out]">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="inline-flex items-center justify-center rounded-lg border border-border px-2.5 py-2 text-lg text-foreground transition-colors hover:bg-accent lg:hidden"
          aria-label={t('sidebar.collapse')}
        >
          ☰
        </button>

        <div
          className="relative px-2 py-2 rounded-xl cursor-pointer
            bg-linear-to-br from-primary to-secondary
            shadow-lg shadow-primary/25 dark:shadow-primary/15
            hover:shadow-xl hover:shadow-primary/35 hover:-translate-y-0.5
            transition-all duration-300 group"
          aria-label={t('app.name')}
          title={t('app.name')}
        >
          <span
            className="font-bold text-xl tracking-tight
            text-primary-foreground drop-shadow-[0_1px_1px_rgb(0_0_0/0.15)]"
          >
            {t('app.name')}
          </span>
        </div>
        <div
          className="hidden lg:block px-2 py-2 rounded-lg
            bg-muted text-muted-foreground text-sm font-medium
            hover:bg-accent hover:text-accent-foreground
            transition-all duration-300"
          aria-label={t('app.tagline')}
          title={t('app.tagline')}
        >
          {t('app.tagline')}
        </div>
      </div>

      {/* Actions Section */}
      <div className="flex items-center gap-2.5 animate-[slideInRight_0.5s_ease-out]">
        <DayNightToggle size={40} animationSpeed={0.5} />

        <div className="w-px h-8 bg-border/50"></div>

        <LanguageSwitcher />

        <div className="w-px h-8 bg-border/50"></div>

        <AccessibilityPreferences />

        <div className="w-px h-8 bg-border/50"></div>

        <NotificationBell />
      </div>
    </header>
  )
}

export default Header
