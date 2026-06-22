import { MMKV } from 'react-native-mmkv';

const SEARCH_HISTORY_KEY = 'SEARCH_HISTORY_KEY';

// Initialize MMKV storage
export const storage = new MMKV();

/**
 * Save a search term to history
 */
export const saveSearchTerm = (term: string) => {
  try {
    const existing = storage.getString(SEARCH_HISTORY_KEY);
    let history: string[] = existing ? JSON.parse(existing) : [];

    // Remove duplicate if exists
    history = history.filter(item => item !== term);

    // Add new term at the top
    history.unshift(term);

    // Optional: limit to last 5 searches
    history = history.slice(0, 5);

    storage.set(SEARCH_HISTORY_KEY, JSON.stringify(history));
  } catch (error) {
    console.error('Error saving search term (MMKV):', error);
  }
};

/**
 * Get search history
 */
export const getSearchHistory = (): string[] => {
  try {
    const history = storage.getString(SEARCH_HISTORY_KEY);
    return history ? JSON.parse(history) : [];
  } catch (error) {
    console.error('Error retrieving search history (MMKV):', error);
    return [];
  }
};

/**
 * Clear all search history
 */
export const clearSearchHistory = () => {
  try {
    storage.delete(SEARCH_HISTORY_KEY);
  } catch (error) {
    console.error('Error clearing search history (MMKV):', error);
  }
};

/**
 * Remove a single term from search history
 */
export const removeSearchTerm = (term: string): string[] => {
  try {
    const history = getSearchHistory();
    const updated = history.filter(t => t !== term);
    storage.set(SEARCH_HISTORY_KEY, JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.error('Error removing search term (MMKV):', error);
    return [];
  }
};
