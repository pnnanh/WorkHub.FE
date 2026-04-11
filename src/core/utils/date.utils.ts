/**
 * Date and time utilities
 */

import { format, formatDistance, formatRelative, parseISO, isValid } from 'date-fns';
import { APP_CONFIG } from '../../config/app.config';
import i18n from '../../config/i18n.config';

const getLocale = (): string => i18n.resolvedLanguage || i18n.language || 'en';

const toDate = (date: Date | string): Date | null => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return isValid(dateObj) ? dateObj : null;
  } catch {
    return null;
  }
};

/**
 * Format date to string
 */
export const formatDate = (date: Date | string, formatStr: string = APP_CONFIG.DATE_FORMAT): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return isValid(dateObj) ? format(dateObj, formatStr) : '';
  } catch {
    return '';
  }
};

export const formatLocaleDate = (
  date: Date | string,
  options?: Intl.DateTimeFormatOptions
): string => {
  const dateObj = toDate(date);
  if (!dateObj) return '';

  return new Intl.DateTimeFormat(getLocale(), options ?? {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(dateObj);
};

export const formatLocaleTime = (
  date: Date | string,
  options?: Intl.DateTimeFormatOptions
): string => {
  const dateObj = toDate(date);
  if (!dateObj) return '';

  return new Intl.DateTimeFormat(getLocale(), options ?? {
    hour: '2-digit',
    minute: '2-digit',
  }).format(dateObj);
};

export const formatLocaleDateTime = (
  date: Date | string,
  options?: Intl.DateTimeFormatOptions
): string => {
  const dateObj = toDate(date);
  if (!dateObj) return '';

  return new Intl.DateTimeFormat(getLocale(), options ?? {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(dateObj);
};

/**
 * Format time to string
 */
export const formatTime = (date: Date | string): string => {
  return formatDate(date, APP_CONFIG.TIME_FORMAT);
};

/**
 * Format datetime to string
 */
export const formatDateTime = (date: Date | string): string => {
  return formatDate(date, APP_CONFIG.DATETIME_FORMAT);
};

/**
 * Format date to relative time (e.g., "2 hours ago")
 */
export const formatRelativeTime = (date: Date | string): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return isValid(dateObj) ? formatDistance(dateObj, new Date(), { addSuffix: true }) : '';
  } catch {
    return '';
  }
};

/**
 * Format date relative to now (e.g., "today at 3:00 PM")
 */
export const formatRelativeDate = (date: Date | string): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return isValid(dateObj) ? formatRelative(dateObj, new Date()) : '';
  } catch {
    return '';
  }
};

/**
 * Parse ISO string to Date
 */
export const parseDate = (dateString: string): Date | null => {
  return toDate(dateString);
};

/**
 * Check if date is valid
 */
export const isValidDate = (date: Date | string): boolean => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return isValid(dateObj);
  } catch {
    return false;
  }
};

/**
 * Get current timestamp
 */
export const now = (): Date => new Date();

/**
 * Get current ISO string
 */
export const nowISO = (): string => new Date().toISOString();

export default {
  formatDate,
  formatTime,
  formatDateTime,
  formatLocaleDate,
  formatLocaleTime,
  formatLocaleDateTime,
  formatRelativeTime,
  formatRelativeDate,
  parseDate,
  isValidDate,
  now,
  nowISO,
};
