import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Contrast, PauseCircle } from 'lucide-react';
import { useAccessibilityPreferences } from '@/core/accessibility/AccessibilityProvider';

export const AccessibilityPreferences = memo(() => {
  const { t } = useTranslation('common');
  const { highContrast, reducedMotion, toggleHighContrast, toggleReducedMotion } = useAccessibilityPreferences();

  return (
    <div className="flex items-center gap-2" aria-label={t('accessibility.preferences', { defaultValue: 'Accessibility settings' })}>
      <button
        type="button"
        onClick={toggleHighContrast}
        aria-pressed={highContrast}
        aria-keyshortcuts="Alt+Shift+H"
        className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
          highContrast ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
        }`}
      >
        <Contrast className="h-4 w-4" />
        <span className="hidden sm:inline">{t('accessibility.highContrast')}</span>
      </button>

      <button
        type="button"
        onClick={toggleReducedMotion}
        aria-pressed={reducedMotion}
        aria-keyshortcuts="Alt+Shift+R"
        className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
          reducedMotion ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
        }`}
      >
        <PauseCircle className="h-4 w-4" />
        <span className="hidden sm:inline">{t('accessibility.reduceMotion')}</span>
      </button>
    </div>
  );
});

AccessibilityPreferences.displayName = 'AccessibilityPreferences';
