/**
 * Language Switcher Component
 */

import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

type LanguageOption = {
  code: string;
  name: string;
  nativeName: string;
};

const LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt' },
];

export const LanguageSwitcher = memo(() => {
  const { i18n } = useTranslation();
  const currentLanguage = i18n.language?.split('-')[0] || 'en';

  const handleLanguageChange = (languageCode: string) => {
    i18n.changeLanguage(languageCode);
  };

  return (
    <div className="relative group">
      <button
        className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
        aria-label="Change language"
        aria-haspopup="true"
      >
        <Globe className="w-4 h-4" />
        <span className="hidden sm:inline">
          {LANGUAGES.find((lang) => lang.code === currentLanguage)?.nativeName || 'English'}
        </span>
      </button>

      <div
        className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50"
        role="menu"
        aria-orientation="vertical"
      >
        <div className="py-1">
          {LANGUAGES.map((language) => (
            <button
              key={language.code}
              onClick={() => handleLanguageChange(language.code)}
              className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 transition-colors ${
                currentLanguage === language.code
                  ? 'bg-blue-50 text-blue-600 font-medium'
                  : 'text-gray-700'
              }`}
              role="menuitem"
            >
              {language.nativeName}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
});

LanguageSwitcher.displayName = 'LanguageSwitcher';
