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
const createMemoryStorage = (): Storage => {
  const store = new Map<string, string>();

  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  };
};

const memoryLocalStorage = createMemoryStorage();
const memorySessionStorage = createMemoryStorage();

const getStorage = (type: StorageType): Storage => {
  if (typeof window === 'undefined') {
    return type === 'local' ? memoryLocalStorage : memorySessionStorage;
  }

  const candidate = type === 'local' ? window.localStorage : window.sessionStorage;
  if (!candidate || typeof candidate.getItem !== 'function') {
    return type === 'local' ? memoryLocalStorage : memorySessionStorage;
  }

  return candidate;
};

/**
 * Set item in storage
 */
export const setItem = <T>(key: string, value: T, type: StorageType = 'local'): void => {
  try {
    // Don't save undefined or null values
    if (value === undefined || value === null) {
      console.warn(`Attempted to save null/undefined to storage key: ${key}`);
      return;
    }
    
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
    
    // Handle empty, null, or "undefined" string
    if (!item || item === 'null' || item === 'undefined') {
      return null;
    }
    
    return JSON.parse(item);
  } catch (error) {
    console.error(`Error getting ${type} storage item:`, error);
    // Clean up corrupted data
    try {
      const storage = getStorage(type);
      storage.removeItem(key);
      console.warn(`Removed corrupted ${type} storage key: ${key}`);
    } catch {
      // Ignore cleanup errors
    }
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
