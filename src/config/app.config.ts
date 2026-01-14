/**
 * Application Configuration
 * Global app settings and feature flags
 */

export const APP_CONFIG = {
  // Application Info
  APP_NAME: 'WorkHub',
  APP_VERSION: '1.0.0',
  APP_DESCRIPTION: 'Company Management System',
  
  // Environment
  IS_PRODUCTION: import.meta.env.PROD,
  IS_DEVELOPMENT: import.meta.env.DEV,
  
  // Feature Flags
  FEATURES: {
    CHAT_ENABLED: true,
    NOTIFICATIONS_ENABLED: true,
    FILE_STORAGE_ENABLED: true,
    AUDIT_LOG_ENABLED: true,
    DARK_MODE_ENABLED: true,
    MULTI_LANGUAGE_ENABLED: true,
  },
  
  // Pagination
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 25, 50, 100],
  
  // Date & Time
  DATE_FORMAT: 'dd/MM/yyyy',
  TIME_FORMAT: 'HH:mm',
  DATETIME_FORMAT: 'dd/MM/yyyy HH:mm',
  
  // Localization
  DEFAULT_LANGUAGE: 'en',
  SUPPORTED_LANGUAGES: ['en', 'vi'],
  
  // Theme
  DEFAULT_THEME: 'light' as 'light' | 'dark',
  
  // Token Storage
  TOKEN_STORAGE_KEY: 'workhub_access_token',
  REFRESH_TOKEN_STORAGE_KEY: 'workhub_refresh_token',
  USER_STORAGE_KEY: 'workhub_user',
  
  // Session
  SESSION_TIMEOUT: 30 * 60 * 1000, // 30 minutes in milliseconds
  
  // Debounce
  SEARCH_DEBOUNCE_MS: 300,
  INPUT_DEBOUNCE_MS: 500,
} as const;

export default APP_CONFIG;
