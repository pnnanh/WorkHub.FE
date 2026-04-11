/**
 * Language Switcher Component
 * Enhanced with smooth animations and theme colors
 */

import { memo, useState, useRef, useEffect, useId } from 'react';
import { useTranslation } from 'react-i18next';

type LanguageOption = {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
};

const LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', flag: '🇻🇳' },
];

export const LanguageSwitcher = memo(() => {
  const { i18n, t } = useTranslation('common');
  const currentLanguage = i18n.language?.split('-')[0] || 'en';
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuItemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const menuId = useId();

  const handleLanguageChange = (languageCode: string) => {
    i18n.changeLanguage(languageCode);
    setIsOpen(false); // Đóng menu sau khi chọn
  };

  const toggleDropdown = () => {
    setIsOpen((prev) => !prev);
  };

  const focusMenuItem = (index: number) => {
    const target = menuItemRefs.current[index];
    if (target) {
      target.focus();
    }
  };

  const getCurrentLanguageIndex = () => {
    const index = LANGUAGES.findIndex((lang) => lang.code === currentLanguage);
    return index >= 0 ? index : 0;
  };

  const handleToggleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setIsOpen(true);
      requestAnimationFrame(() => focusMenuItem(getCurrentLanguageIndex()));
    }

    if (event.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const handleMenuItemKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusMenuItem((index + 1) % LANGUAGES.length);
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusMenuItem((index - 1 + LANGUAGES.length) % LANGUAGES.length);
    }

    if (event.key === 'Home') {
      event.preventDefault();
      focusMenuItem(0);
    }

    if (event.key === 'End') {
      event.preventDefault();
      focusMenuItem(LANGUAGES.length - 1);
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      setIsOpen(false);
      toggleRef.current?.focus();
    }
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

  useEffect(() => {
    if (!isOpen) {
      toggleRef.current?.focus();
    }
  }, [isOpen]);

  const currentLang = LANGUAGES.find((lang) => lang.code === currentLanguage);

  return (
    <div>
      <style>{`
        .language-switcher {
          --shadow-soft: oklch(from var(--foreground) l c h / 0.1);
          --shadow-medium: oklch(from var(--foreground) l c h / 0.15);
          position: relative;
          display: inline-block;
        }

        .language-toggle {
          background: linear-gradient(135deg, var(--card), var(--card));
          border: 1px solid var(--border);
          color: var(--foreground);
          min-height: 40px;
          padding: 0 0.75rem;
          border-radius: 0.5rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
          transition: all ease-in-out 0.3s;
          box-shadow: 0px 2px 4px 0px var(--shadow-soft);
          position: relative;
        }

        .language-toggle:hover {
          background: linear-gradient(135deg, var(--primary), var(--primary));
          color: var(--primary-foreground);
          transform: translateY(-2px);
          box-shadow: 0px 4px 8px 0px var(--shadow-medium);
          border-color: var(--primary);
        }

        .language-toggle:active {
          transform: translateY(0px);
          box-shadow: 0px 2px 4px 0px var(--shadow-soft);
        }

        .language-flag {
          font-size: 1.2rem;
          display: inline-block;
          animation: slideIn 0.3s ease-in-out;
        }

        .language-name {
          display: none;
        }

        @media (min-width: 640px) {
          .language-name {
            display: inline;
          }
        }

        .language-menu {
          position: absolute;
          top: 100%;
          right: 0;
          margin-top: 0.5rem;
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 0.5rem;
          box-shadow: 0px 4px 12px 0px var(--shadow-medium);
          min-width: 160px;
          opacity: 0;
          visibility: hidden;
          transform: translateY(-10px);
          transition: all ease-in-out 0.2s;
          z-index: 50;
          pointer-events: none;
        }

        .language-menu.open {
          opacity: 1;
          visibility: visible;
          transform: translateY(0);
          pointer-events: auto;
        }

        .language-menu-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          width: 100%;
          text-align: left;
          padding: 0.75rem 1rem;
          border: none;
          background: transparent;
          color: var(--foreground);
          cursor: pointer;
          font-size: 0.875rem;
          transition: all ease-in-out 0.2s;
          border-radius: 0.375rem;
          margin: 0.25rem;
        }

        .language-menu-item:hover {
          background: var(--muted);
          padding-left: 1.25rem;
        }

        .language-menu-item.active {
          background: var(--primary);
          color: var(--primary-foreground);
          font-weight: 600;
        }

        .language-menu-item.active:hover {
          background: var(--primary);
          opacity: 0.9;
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: scale(0.8) rotateZ(-20deg);
          }
          to {
            opacity: 1;
            transform: scale(1) rotateZ(0deg);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        .language-menu-item.active::before {
          content: "✓";
          display: inline-block;
          margin-right: 0.25rem;
          font-weight: bold;
        }

      `}
      </style>

      <div className="language-switcher" ref={dropdownRef}>
        <button
          ref={toggleRef}
          type="button"
          className="language-toggle"
          onClick={toggleDropdown}
          onKeyDown={handleToggleKeyDown}
          aria-label={t('language.change')}
          aria-haspopup="menu"
          aria-expanded={isOpen}
          aria-controls={menuId}
          title={t('language.current', { language: currentLang?.nativeName })}
        >
          <span className="language-flag">{currentLang?.flag || '🌐'}</span>
          <span className="language-name">{currentLang?.nativeName}</span>
        </button>

        <div
          id={menuId}
          className={`language-menu ${isOpen ? 'open' : ''}`}
          role="menu"
          aria-orientation="vertical"
          aria-label={t('language.change')}
        >
          {LANGUAGES.map((language, index) => (
            <button
              key={language.code}
              ref={(element) => {
                menuItemRefs.current[index] = element;
              }}
              type="button"
              onClick={() => handleLanguageChange(language.code)}
              onKeyDown={(event) => handleMenuItemKeyDown(event, index)}
              className={`language-menu-item ${
                currentLanguage === language.code ? 'active' : ''
              }`}
              role="menuitem"
              title={language.nativeName}
            >
              <span style={{ fontSize: '1.1rem' }}>{language.flag}</span>
              <span>{language.nativeName}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
});

LanguageSwitcher.displayName = 'LanguageSwitcher';
