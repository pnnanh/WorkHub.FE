import { describe, it, expect } from 'vitest';
import {
  formatDate,
  formatTime,
  formatDateTime,
  formatRelativeTime,
  parseDate,
  isValidDate,
  nowISO,
} from '../date.utils';

describe('date.utils', () => {
  const sampleDate = '2024-03-15T14:30:00.000Z';
  const sampleDateObj = new Date('2024-03-15T14:30:00.000Z');

  describe('formatDate', () => {
    it('formats ISO string with default format', () => {
      const result = formatDate(sampleDate);
      // Default format is dd/MM/yyyy
      expect(result).toMatch(/15\/03\/2024/);
    });

    it('formats Date object', () => {
      const result = formatDate(sampleDateObj);
      expect(result).toMatch(/15\/03\/2024/);
    });

    it('accepts custom format', () => {
      const result = formatDate(sampleDate, 'yyyy-MM-dd');
      expect(result).toBe('2024-03-15');
    });

    it('returns empty string for invalid date', () => {
      expect(formatDate('not-a-date')).toBe('');
    });
  });

  describe('formatTime', () => {
    it('formats time from ISO string', () => {
      const result = formatTime(sampleDate);
      // TIME_FORMAT is HH:mm, result depends on timezone
      expect(result).toMatch(/\d{2}:\d{2}/);
    });
  });

  describe('formatDateTime', () => {
    it('formats datetime from ISO string', () => {
      const result = formatDateTime(sampleDate);
      // DATETIME_FORMAT is dd/MM/yyyy HH:mm
      expect(result).toMatch(/15\/03\/2024 \d{2}:\d{2}/);
    });
  });

  describe('formatRelativeTime', () => {
    it('formats recent date as relative time', () => {
      const recent = new Date(Date.now() - 1000 * 60 * 5).toISOString(); // 5 min ago
      const result = formatRelativeTime(recent);
      expect(result).toContain('ago');
    });

    it('returns empty string for invalid date', () => {
      expect(formatRelativeTime('invalid')).toBe('');
    });
  });

  describe('parseDate', () => {
    it('parses valid ISO string to Date', () => {
      const result = parseDate(sampleDate);
      expect(result).toBeInstanceOf(Date);
      expect(result?.toISOString()).toBe(sampleDate);
    });

    it('returns null for invalid date string', () => {
      expect(parseDate('not-a-date')).toBeNull();
    });
  });

  describe('isValidDate', () => {
    it('returns true for valid ISO string', () => {
      expect(isValidDate(sampleDate)).toBe(true);
    });

    it('returns true for valid Date object', () => {
      expect(isValidDate(sampleDateObj)).toBe(true);
    });

    it('returns false for invalid string', () => {
      expect(isValidDate('xyz')).toBe(false);
    });

    it('returns false for invalid Date object', () => {
      expect(isValidDate(new Date('invalid'))).toBe(false);
    });
  });

  describe('nowISO', () => {
    it('returns current time as ISO string', () => {
      const result = nowISO();
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
      // Should be very recent
      const diff = Math.abs(Date.now() - new Date(result).getTime());
      expect(diff).toBeLessThan(1000);
    });
  });
});
