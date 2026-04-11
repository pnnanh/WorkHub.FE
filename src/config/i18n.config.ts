import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import HttpBackend from 'i18next-http-backend';

export const RTL_LANGS = [] as const;
export type SupportedLanguage = 'en' | 'vi';

const isTest = import.meta.env.MODE === 'test';

if (!isTest) {
  i18n.use(HttpBackend).use(LanguageDetector);
}

i18n.use(initReactI18next).init({
  fallbackLng: {
    default: ['en'],
    vi: ['vi'],
  },
  debug: import.meta.env.DEV && !isTest,

  supportedLngs: ['en', 'vi'],
  load: 'languageOnly',
  nonExplicitSupportedLngs: true,

  interpolation: {
    escapeValue: false, // React already escapes values
  },

  ...(isTest
    ? {}
    : {
        backend: {
          loadPath: '/locales/{{lng}}/{{ns}}.json',
        },
      }),

  ns: ['common', 'auth', 'errors', 'users', 'organizations', 'teams', 'tasks', 'calendar', 'meetings', 'chat', 'files', 'settings', 'admin'],
  defaultNS: 'common',

  ...(isTest
    ? {}
    : {
        detection: {
          order: ['localStorage', 'querystring', 'cookie', 'htmlTag', 'navigator'],
          caches: ['localStorage', 'cookie'],
          lookupLocalStorage: 'i18nextLng',
          lookupCookie: 'i18nextLng',
        },
      }),

  react: {
    useSuspense: true,
  },
});

export default i18n;
