import { describe, it, expect } from 'vitest';
import {
  stringField,
  emailField,
  passwordField,
  optionalString,
  phoneField,
  idField,
  paginationSchema,
} from '../validation.utils';

describe('validation.utils', () => {
  describe('stringField', () => {
    it('accepts valid strings', () => {
      const schema = stringField('Name');
      expect(schema.parse('John')).toBe('John');
    });

    it('rejects empty strings', () => {
      const schema = stringField('Name');
      expect(() => schema.parse('')).toThrow('at least 1');
    });

    it('rejects strings exceeding max length', () => {
      const schema = stringField('Name', 1, 5);
      expect(() => schema.parse('TooLong')).toThrow('at most 5');
    });

    it('uses custom min length', () => {
      const schema = stringField('Name', 3);
      expect(() => schema.parse('ab')).toThrow('at least 3');
    });
  });

  describe('emailField', () => {
    it('accepts valid emails', () => {
      const schema = emailField();
      expect(schema.parse('test@example.com')).toBe('test@example.com');
    });

    it('rejects invalid emails', () => {
      const schema = emailField();
      expect(() => schema.parse('not-an-email')).toThrow('email');
    });

    it('rejects overly long emails', () => {
      const schema = emailField();
      const longEmail = 'a'.repeat(310) + '@example.com';
      expect(() => schema.parse(longEmail)).toThrow();
    });
  });

  describe('passwordField', () => {
    it('accepts valid passwords', () => {
      const schema = passwordField();
      expect(schema.parse('Password1')).toBe('Password1');
    });

    it('rejects short passwords', () => {
      const schema = passwordField();
      expect(() => schema.parse('Pas1')).toThrow('at least 8');
    });

    it('rejects passwords without uppercase', () => {
      const schema = passwordField();
      expect(() => schema.parse('password1')).toThrow('upper');
    });

    it('rejects passwords without lowercase', () => {
      const schema = passwordField();
      expect(() => schema.parse('PASSWORD1')).toThrow('lower');
    });

    it('rejects passwords without number', () => {
      const schema = passwordField();
      expect(() => schema.parse('Password')).toThrow('number');
    });
  });

  describe('optionalString', () => {
    it('accepts undefined', () => {
      const schema = optionalString();
      expect(schema.parse(undefined)).toBeUndefined();
    });

    it('accepts strings within max', () => {
      const schema = optionalString(10);
      expect(schema.parse('hello')).toBe('hello');
    });

    it('rejects strings exceeding max', () => {
      const schema = optionalString(3);
      expect(() => schema.parse('toolong')).toThrow();
    });
  });

  describe('phoneField', () => {
    it('accepts valid phone numbers', () => {
      const schema = phoneField();
      const result = schema.parse('+1234567890');
      expect(result).toBe('+1234567890');
    });

    it('accepts empty strings as undefined', () => {
      const schema = phoneField();
      expect(schema.parse('')).toBeUndefined();
    });

    it('rejects invalid phone numbers', () => {
      const schema = phoneField();
      expect(() => schema.parse('abc')).toThrow('phone');
    });
  });

  describe('idField', () => {
    it('accepts non-empty strings', () => {
      const schema = idField();
      expect(schema.parse('some-uuid-v4')).toBe('some-uuid-v4');
    });

    it('rejects empty strings', () => {
      const schema = idField();
      expect(() => schema.parse('')).toThrow('identifier');
    });
  });

  describe('paginationSchema', () => {
    it('accepts valid pagination params', () => {
      const result = paginationSchema.parse({ pageNumber: 1, pageSize: 10 });
      expect(result).toEqual({ pageNumber: 1, pageSize: 10 });
    });

    it('accepts empty object', () => {
      const result = paginationSchema.parse({});
      expect(result).toEqual({});
    });

    it('rejects negative page numbers', () => {
      expect(() => paginationSchema.parse({ pageNumber: -1 })).toThrow();
    });

    it('rejects zero page size', () => {
      expect(() => paginationSchema.parse({ pageSize: 0 })).toThrow();
    });
  });
});
