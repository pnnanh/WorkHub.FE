/**
 * Date and time utilities
 */

import { format, formatDistance, formatRelative, parseISO, isValid } from 'date-fns';
import { APP_CONFIG } from '../../config/app.config';

/**
 * Format date to string
 */
export const formatDate = (date: Date | string, formatStr: string = APP_CONFIG.DATE_FORMAT): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return isValid(dateObj) ? format(dateObj, formatStr) : '';
  } catch (error) {
    console.error('Error formatting date:', error);
    return '';
  }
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
  } catch (error) {
    console.error('Error formatting relative time:', error);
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
  } catch (error) {
    console.error('Error formatting relative date:', error);
    return '';
  }
};

/**
 * Parse ISO string to Date
 */
export const parseDate = (dateString: string): Date | null => {
  try {
    const date = parseISO(dateString);
    return isValid(date) ? date : null;
  } catch (error) {
    console.error('Error parsing date:', error);
    return null;
  }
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
  formatRelativeTime,
  formatRelativeDate,
  parseDate,
  isValidDate,
  now,
  nowISO,
};
