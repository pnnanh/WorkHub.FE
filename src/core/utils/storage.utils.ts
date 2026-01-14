/**
 * Storage utilities for LocalStorage and SessionStorage
 */

/**
 * Storage type
 */
type StorageType = 'local' | 'session';

/**
 * Get storage instance
 */
const getStorage = (type: StorageType): Storage => {
  return type === 'local' ? localStorage : sessionStorage;
};

/**
 * Set item in storage
 */
export const setItem = <T>(key: string, value: T, type: StorageType = 'local'): void => {
  try {
    const storage = getStorage(type);
    const serializedValue = JSON.stringify(value);
    storage.setItem(key, serializedValue);
  } catch (error) {
    console.error(`Error setting ${type} storage item:`, error);
  }
};

/**
 * Get item from storage
 */
export const getItem = <T>(key: string, type: StorageType = 'local'): T | null => {
  try {
    const storage = getStorage(type);
    const item = storage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch (error) {
    console.error(`Error getting ${type} storage item:`, error);
    return null;
  }
};

/**
 * Remove item from storage
 */
export const removeItem = (key: string, type: StorageType = 'local'): void => {
  try {
    const storage = getStorage(type);
    storage.removeItem(key);
  } catch (error) {
    console.error(`Error removing ${type} storage item:`, error);
  }
};

/**
 * Clear all items from storage
 */
export const clear = (type: StorageType = 'local'): void => {
  try {
    const storage = getStorage(type);
    storage.clear();
  } catch (error) {
    console.error(`Error clearing ${type} storage:`, error);
  }
};

/**
 * Check if item exists in storage
 */
export const hasItem = (key: string, type: StorageType = 'local'): boolean => {
  try {
    const storage = getStorage(type);
    return storage.getItem(key) !== null;
  } catch (error) {
    console.error(`Error checking ${type} storage item:`, error);
    return false;
  }
};

/**
 * Get all keys from storage
 */
export const getAllKeys = (type: StorageType = 'local'): string[] => {
  try {
    const storage = getStorage(type);
    return Object.keys(storage);
  } catch (error) {
    console.error(`Error getting ${type} storage keys:`, error);
    return [];
  }
};

/**
 * Storage utility object
 */
export const storage = {
  local: {
    set: <T>(key: string, value: T) => setItem(key, value, 'local'),
    get: <T>(key: string) => getItem<T>(key, 'local'),
    remove: (key: string) => removeItem(key, 'local'),
    clear: () => clear('local'),
    has: (key: string) => hasItem(key, 'local'),
    keys: () => getAllKeys('local'),
  },
  session: {
    set: <T>(key: string, value: T) => setItem(key, value, 'session'),
    get: <T>(key: string) => getItem<T>(key, 'session'),
    remove: (key: string) => removeItem(key, 'session'),
    clear: () => clear('session'),
    has: (key: string) => hasItem(key, 'session'),
    keys: () => getAllKeys('session'),
  },
} as const;

export default storage;
