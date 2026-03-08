/**
 * Accessibility Preferences Component
 * Optimized dropdown menu for accessibility settings
 */

import { memo, useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Eye } from 'lucide-react';
import { useAccessibilityPreferences } from '@/core/accessibility/AccessibilityProvider';

export const AccessibilityPreferences = memo(() => {
  const { t } = useTranslation('common');
  const { highContrast, reducedMotion, toggleHighContrast, toggleReducedMotion } = useAccessibilityPreferences();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const toggleDropdown = () => {
    setIsOpen((prev) => !prev);
  };

  // Đóng dropdown khi click bên ngoài
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleToggleHighContrast = () => {
    toggleHighContrast();
  };

  const handleToggleReducedMotion = () => {
    toggleReducedMotion();
  };

  const activeCount = (highContrast ? 1 : 0) + (reducedMotion ? 1 : 0);

  return (
    <div>
      <style>{`
        .accessibility-dropdown {
          --shadow-soft: oklch(from var(--foreground) l c h / 0.1);
          --shadow-medium: oklch(from var(--foreground) l c h / 0.15);
          position: relative;
          display: inline-block;
        }

        .accessibility-toggle {
          background: linear-gradient(135deg, var(--card), var(--card));
          border: 1px solid var(--border);
          color: var(--foreground);
          min-height: 40px;
          min-width: 40px;
          padding: 0;
          border-radius: 0.5rem;
          cursor: pointer;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
          transition: all ease-in-out 0.3s;
          box-shadow: 0px 2px 4px 0px var(--shadow-soft);
          position: relative;
        }

        .accessibility-toggle:hover {
          background: linear-gradient(135deg, var(--primary), var(--primary));
          color: var(--primary-foreground);
          transform: translateY(-2px);
          box-shadow: 0px 4px 8px 0px var(--shadow-medium);
          border-color: var(--primary);
        }

        .accessibility-toggle:active {
          transform: translateY(0px);
          box-shadow: 0px 2px 4px 0px var(--shadow-soft);
        }

        .accessibility-icon {
          width: 1.25rem;
          height: 1.25rem;
          display: inline-block;
        }

        .accessibility-badge {
          position: absolute;
          top: -4px;
          right: -4px;
          background: var(--primary);
          color: var(--primary-foreground);
          font-size: 0.625rem;
          font-weight: 700;
          border-radius: 9999px;
          width: 16px;
          height: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 0 2px var(--card);
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }

        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }

        .accessibility-menu {
          position: absolute;
          top: 100%;
          right: 0;
          margin-top: 0.5rem;
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 0.5rem;
          box-shadow: 0px 4px 12px 0px var(--shadow-medium);
          min-width: 280px;
          opacity: 0;
          visibility: hidden;
          transform: translateY(-10px);
          transition: all ease-in-out 0.2s;
          z-index: 50;
          pointer-events: none;
        }

        .accessibility-menu.open {
          opacity: 1;
          visibility: visible;
          transform: translateY(0);
          pointer-events: auto;
        }

        .accessibility-menu-header {
          padding: 0.75rem 1rem;
          border-bottom: 1px solid var(--border);
          font-weight: 600;
          font-size: 0.875rem;
          color: var(--foreground);
        }

        .accessibility-menu-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          padding: 0.875rem 1rem;
          border: none;
          background: transparent;
          color: var(--foreground);
          cursor: pointer;
          font-size: 0.875rem;
          transition: all ease-in-out 0.2s;
          border-bottom: 1px solid var(--border);
        }

        .accessibility-menu-item:last-child {
          border-bottom: none;
        }

        .accessibility-menu-item:hover {
          background: var(--muted);
        }

        .accessibility-menu-item-content {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          flex: 1;
          text-align: left;
        }

        .accessibility-menu-item-icon {
          width: 1.25rem;
          height: 1.25rem;
          margin-top: 0.125rem;
          flex-shrink: 0;
        }

        .accessibility-menu-item-text {
          flex: 1;
        }

        .accessibility-menu-item-title {
          font-weight: 500;
          display: block;
          margin-bottom: 0.125rem;
        }

        .accessibility-menu-item-desc {
          font-size: 0.75rem;
          color: var(--muted-foreground);
          display: block;
        }

        .accessibility-menu-item-shortcut {
          font-size: 0.7rem;
          color: var(--muted-foreground);
          background: var(--muted);
          padding: 0.125rem 0.375rem;
          border-radius: 0.25rem;
          margin-top: 0.25rem;
          display: inline-block;
        }

        .accessibility-toggle-switch {
          position: relative;
          width: 44px;
          height: 24px;
          flex-shrink: 0;
        }

        .accessibility-toggle-switch input {
          opacity: 0;
          width: 0;
          height: 0;
        }

        .accessibility-toggle-slider {
          position: absolute;
          cursor: pointer;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: var(--muted);
          transition: 0.3s;
          border-radius: 24px;
          border: 2px solid var(--border);
        }

        .accessibility-toggle-slider:before {
          position: absolute;
          content: "";
          height: 16px;
          width: 16px;
          left: 2px;
          bottom: 2px;
          background-color: var(--card);
          transition: 0.3s;
          border-radius: 50%;
        }

        input:checked + .accessibility-toggle-slider {
          background-color: var(--primary);
          border-color: var(--primary);
        }

        input:checked + .accessibility-toggle-slider:before {
          transform: translateX(20px);
        }

        .reduced-motion .accessibility-toggle,
        .reduced-motion .accessibility-menu,
        .reduced-motion .accessibility-toggle-slider,
        .reduced-motion .accessibility-toggle-slider:before {
          transition: none !important;
          animation: none !important;
        }
      `}
      </style>

      <div className="accessibility-dropdown" ref={dropdownRef}>
        <button
          className="accessibility-toggle"
          onClick={toggleDropdown}
          aria-label={t('accessibility.preferences')}
          aria-haspopup="true"
          aria-expanded={isOpen}
          title={t('accessibility.preferencesTitle')}
        >
          <Eye className="accessibility-icon" />
          {activeCount > 0 && (
            <span className="accessibility-badge">{activeCount}</span>
          )}
        </button>

        <div
          className={`accessibility-menu ${isOpen ? 'open' : ''}`}
          role="menu"
          aria-orientation="vertical"
        >
          <div className="accessibility-menu-header">
            {t('accessibility.preferencesTitle')}
          </div>

          {/* High Contrast */}
          <button
            type="button"
            onClick={handleToggleHighContrast}
            className="accessibility-menu-item"
            role="menuitem"
            aria-pressed={highContrast}
          >
            <div className="accessibility-menu-item-content">
              <div className="accessibility-menu-item-icon">
                {highContrast ? '🌓' : '☀️'}
              </div>
              <div className="accessibility-menu-item-text">
                <span className="accessibility-menu-item-title">
                  {t('accessibility.highContrast')}
                </span>
                <span className="accessibility-menu-item-desc">
                  {t('accessibility.highContrastDescription')}
                </span>
                <span className="accessibility-menu-item-shortcut">
                  {t('accessibility.shortcutContrast')}
                </span>
              </div>
            </div>
            <label className="accessibility-toggle-switch">
              <input
                type="checkbox"
                checked={highContrast}
                onChange={handleToggleHighContrast}
                aria-label={t('accessibility.toggleHighContrast')}
              />
              <span className="accessibility-toggle-slider"></span>
            </label>
          </button>

          {/* Reduced Motion */}
          <button
            type="button"
            onClick={handleToggleReducedMotion}
            className="accessibility-menu-item"
            role="menuitem"
            aria-pressed={reducedMotion}
          >
            <div className="accessibility-menu-item-content">
              <div className="accessibility-menu-item-icon">
                {reducedMotion ? '⏸️' : '▶️'}
              </div>
              <div className="accessibility-menu-item-text">
                <span className="accessibility-menu-item-title">
                  {t('accessibility.reduceMotion')}
                </span>
                <span className="accessibility-menu-item-desc">
                  {t('accessibility.reduceMotionDescription')}
                </span>
                <span className="accessibility-menu-item-shortcut">
                  {t('accessibility.shortcutMotion')}
                </span>
              </div>
            </div>
            <label className="accessibility-toggle-switch">
              <input
                type="checkbox"
                checked={reducedMotion}
                onChange={handleToggleReducedMotion}
                aria-label={t('accessibility.toggleReducedMotion')}
              />
              <span className="accessibility-toggle-slider"></span>
            </label>
          </button>
        </div>
      </div>
    </div>
  );
});

AccessibilityPreferences.displayName = 'AccessibilityPreferences';
