// core/Storage.js - LocalStorage wrapper and persistence layer

class Storage {
  /**
   * Load JSON data from localStorage with fallback
   * @param {string} key - localStorage key
   * @param {*} fallback - fallback value if key doesn't exist or parse fails
   * @returns {*} parsed data or fallback
   */
  static loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch(e) {
      console.warn(`Failed to load ${key} from localStorage:`, e);
      return fallback;
    }
  }

  /**
   * Save data to localStorage as JSON
   * @param {string} key - localStorage key
   * @param {*} value - data to save
   */
  static saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch(e) {
      console.warn(`Failed to save ${key} to localStorage:`, e);
    }
  }

  /**
   * Clear all localStorage data
   */
  static clearAll() {
    try {
      localStorage.clear();
    } catch(e) {
      console.warn('Failed to clear localStorage:', e);
    }
  }

  /**
   * Remove specific key from localStorage
   * @param {string} key - key to remove
   */
  static remove(key) {
    try {
      localStorage.removeItem(key);
    } catch(e) {
      console.warn(`Failed to remove ${key} from localStorage:`, e);
    }
  }
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Storage;
}