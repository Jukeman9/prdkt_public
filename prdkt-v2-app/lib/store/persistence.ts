/**
 * Local Storage Persistence Utilities
 *
 * Handles data persistence with versioning, validation, and quota management
 */

const STORAGE_KEY = 'prdkt-storage';
const STORAGE_VERSION_KEY = 'prdkt-storage-version';
const CURRENT_VERSION = 1;

export interface StorageData {
  state: Record<string, unknown>;
  version: number;
  timestamp: number;
}

/**
 * Check if localStorage is available
 */
export function isLocalStorageAvailable(): boolean {
  try {
    const test = '__localStorage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Get storage quota information
 */
export async function getStorageQuota(): Promise<{
  used: number;
  quota: number;
  available: number;
  percentUsed: number;
}> {
  if ('storage' in navigator && 'estimate' in navigator.storage) {
    const estimate = await navigator.storage.estimate();
    const used = estimate.usage || 0;
    const quota = estimate.quota || 0;
    const available = quota - used;
    const percentUsed = quota > 0 ? (used / quota) * 100 : 0;

    return {
      used,
      quota,
      available,
      percentUsed,
    };
  }

  // Fallback for browsers that don't support Storage API
  return {
    used: 0,
    quota: 0,
    available: 0,
    percentUsed: 0,
  };
}

/**
 * Check if storage quota is exceeded
 */
export async function isStorageQuotaExceeded(): Promise<boolean> {
  const { percentUsed } = await getStorageQuota();
  return percentUsed > 95; // Trigger at 95% usage
}

/**
 * Clear old or stale data to free up space
 */
export function clearStaleData(): void {
  if (!isLocalStorageAvailable()) return;

  try {
    const keys = Object.keys(localStorage);

    // Remove items older than 30 days
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;

    keys.forEach((key) => {
      if (key.startsWith('prdkt-') && key !== STORAGE_KEY && key !== STORAGE_VERSION_KEY) {
        const item = localStorage.getItem(key);
        if (item) {
          try {
            const data = JSON.parse(item);
            if (data.timestamp && data.timestamp < thirtyDaysAgo) {
              localStorage.removeItem(key);
            }
          } catch {
            // If parsing fails, remove it
            localStorage.removeItem(key);
          }
        }
      }
    });
  } catch (error) {
    console.error('Error clearing stale data:', error);
  }
}

/**
 * Save state to localStorage with version checking
 */
export function saveToStorage(state: Record<string, unknown>): boolean {
  if (!isLocalStorageAvailable()) {
    console.warn('localStorage is not available');
    return false;
  }

  try {
    const data: StorageData = {
      state,
      version: CURRENT_VERSION,
      timestamp: Date.now(),
    };

    const serialized = JSON.stringify(data);

    // Check size before saving (5MB limit for most browsers)
    const sizeInBytes = new Blob([serialized]).size;
    const sizeInMB = sizeInBytes / (1024 * 1024);

    if (sizeInMB > 4.5) {
      // Close to 5MB limit
      console.warn('Storage data is too large:', sizeInMB.toFixed(2), 'MB');
      clearStaleData(); // Try to free up space
    }

    localStorage.setItem(STORAGE_KEY, serialized);
    localStorage.setItem(STORAGE_VERSION_KEY, String(CURRENT_VERSION));

    return true;
  } catch (error) {
    if (error instanceof Error && error.name === 'QuotaExceededError') {
      console.error('Storage quota exceeded');
      clearStaleData();
      // Try again after clearing
      try {
        const data: StorageData = {
          state,
          version: CURRENT_VERSION,
          timestamp: Date.now(),
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        return true;
      } catch {
        return false;
      }
    }
    console.error('Error saving to storage:', error);
    return false;
  }
}

/**
 * Load state from localStorage with migration support
 */
export function loadFromStorage(): Record<string, unknown> | null {
  if (!isLocalStorageAvailable()) {
    return null;
  }

  try {
    const serialized = localStorage.getItem(STORAGE_KEY);
    if (!serialized) {
      return null;
    }

    const data: StorageData = JSON.parse(serialized);

    // Version check and migration
    if (data.version !== CURRENT_VERSION) {
      console.log('Migrating storage from version', data.version, 'to', CURRENT_VERSION);
      const migrated = migrateStorage(data.state, data.version, CURRENT_VERSION);
      return migrated;
    }

    return data.state;
  } catch (error) {
    console.error('Error loading from storage:', error);
    return null;
  }
}

/**
 * Migrate storage data between versions
 */
function migrateStorage(state: Record<string, unknown>, fromVersion: number, toVersion: number): Record<string, unknown> {
  const migratedState = { ...state };

  // Example migration from v0 to v1
  if (fromVersion < 1 && toVersion >= 1) {
    // Add new preferences structure
    if (!migratedState.preferences) {
      migratedState.preferences = {
        notifications: {
          predictionResults: true,
          marketUpdates: true,
          achievements: true,
          leaderboard: false,
        },
        theme: 'dark',
        tutorialCompleted: false,
        favoriteCategories: [],
      };
    }

    // Add new recentActivity array
    if (!migratedState.recentActivity) {
      migratedState.recentActivity = [];
    }
  }

  // Future migrations can be added here
  // if (fromVersion < 2 && toVersion >= 2) { ... }

  return migratedState;
}

/**
 * Clear all storage data
 */
export function clearStorage(): void {
  if (!isLocalStorageAvailable()) return;

  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_VERSION_KEY);

    // Clear any other PRDKT-related keys
    const keys = Object.keys(localStorage);
    keys.forEach((key) => {
      if (key.startsWith('prdkt-')) {
        localStorage.removeItem(key);
      }
    });
  } catch (error) {
    console.error('Error clearing storage:', error);
  }
}

/**
 * Validate storage data structure
 */
export function validateStorageData(data: Record<string, unknown>): boolean {
  if (!data || typeof data !== 'object') {
    return false;
  }

  // Required fields for valid state
  const requiredFields = ['id', 'username', 'balance'];

  return requiredFields.every((field) => field in data);
}

/**
 * Export storage data as JSON (for backup/debug)
 */
export function exportStorageData(): string | null {
  const data = loadFromStorage();
  if (!data) return null;

  return JSON.stringify(data, null, 2);
}

/**
 * Import storage data from JSON string
 */
export function importStorageData(jsonString: string): boolean {
  try {
    const data = JSON.parse(jsonString);

    if (!validateStorageData(data)) {
      console.error('Invalid storage data format');
      return false;
    }

    return saveToStorage(data);
  } catch (error) {
    console.error('Error importing storage data:', error);
    return false;
  }
}

/**
 * Get storage stats for debugging
 */
export async function getStorageStats(): Promise<{
  isAvailable: boolean;
  currentSize: number;
  quota: number;
  percentUsed: number;
  itemCount: number;
  lastUpdate: number | null;
}> {
  const isAvailable = isLocalStorageAvailable();

  if (!isAvailable) {
    return {
      isAvailable: false,
      currentSize: 0,
      quota: 0,
      percentUsed: 0,
      itemCount: 0,
      lastUpdate: null,
    };
  }

  const { used, quota, percentUsed } = await getStorageQuota();

  const serialized = localStorage.getItem(STORAGE_KEY);
  const currentSize = serialized ? new Blob([serialized]).size : 0;

  const keys = Object.keys(localStorage).filter((key) => key.startsWith('prdkt-'));

  const data = loadFromStorage();
  const lastUpdate = (data?.timestamp as number) || null;

  return {
    isAvailable: true,
    currentSize,
    quota,
    percentUsed,
    itemCount: keys.length,
    lastUpdate,
  };
}
