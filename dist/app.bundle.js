/*!
 * MathSquare Trainer v2.0.0 - Mobile Optimized
 * Built: 2025-11-03T13:12:36.345Z
 * Mode: Production
 */

// === core/Storage.js ===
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



// === core/GameState.js ===
// core/GameState.js - Central game state and configuration

class GameState {
  constructor() {
    // Game configuration
    this.ALLOWED_NUMBERS = Array.from({length:20},(_,i)=>i+1).concat([25]);
    this.NUM_QUESTIONS = this.ALLOWED_NUMBERS.length;
    
    // Storage keys
    this.STORAGE_KEYS = {
      WEIGHTS: 'qt_weights',
      HISTORY: 'qt_history',
      TIMINGS: 'qt_timings',
      HIGHSCORE_60UP: 'qt_hs_60up',
      HIGHSCORE_60DOWN: 'qt_hs_60down',
      HIGHSCORE_RANDOM: 'qt_hs_random'
    };
    
    // Weight system constants
    this.WEIGHT_CONFIG = {
      INITIAL: 1.0,
      MIN: 0.05,
      MAX: 3.0
    };
    
    // Game modes
    this.MODES = {
      // Classic modes (Quadratzahlen)
      RANDOM: 'random',
      SIXTY_UP: '60up',
      SIXTY_DOWN: '60down',
      MODE_625: '625',
      FOKUS: 'fokus',
      
      // Extended Square modes
      SQUAREO: 'squareo',
      FIND_SQUARE: 'find_square',
      
      // Divisor modes (Teiler)
      DIVISIBILITY: 'divisibility',
      FIND_DIVISIBLES: 'find_divisibles',
      ALL_DIVISORS: 'all_divisors',
      DIGIT_SUM: 'digit_sum',
      
      // Prime modes (Primzahlen)
      PRIME_CHECK: 'prime_check',
      FIND_PRIME: 'find_prime',
      PRIME_BETWEEN: 'prime_between'
    };
    
    // Initialize state
    this.reset();
  }

  /**
   * Reset game state to initial values
   */
  reset() {
    this.mode = this.MODES.RANDOM;
    this.sequence = [];
    this.seqIndex = 0;
    this.modeTimer = null;
    this.modeEndTime = null;
    this.modeStart = null;
    this.weights = [];
    this.correctCount = 0;
    this.wrongCount = 0;
    this.currentNumber = 15;
    this.correctAnswer = 225;
    this.questionStartTime = null;
    this.roundPresented = 0;
    this.roundCorrect = 0;
    this.roundWrong = 0;
    this.roundTimings = [];
    this.roundLimit = null;
    this.focusTargets = null;
    this.sequenceCompletedTime = null;
  }

  /**
   * Reset counters for new round/mode
   */
  resetRoundCounters() {
    this.correctCount = 0;
    this.wrongCount = 0;
    this.roundPresented = 0;
    this.roundCorrect = 0;
    this.roundWrong = 0;
    this.roundTimings = [];
    this.questionStartTime = null;
    this.sequenceCompletedTime = null;
  }

  /**
   * Get current mode configuration
   */
  getCurrentModeConfig() {
    const modeConfigs = {
      [this.MODES.RANDOM]: {
        name: 'Zufällig',
        hasTimer: false,
        hasSequence: false,
        usesWeights: true
      },
      [this.MODES.SIXTY_UP]: {
        name: '60s: 1→25',
        hasTimer: true,
        hasSequence: true,
        usesWeights: false,
        duration: 60
      },
      [this.MODES.SIXTY_DOWN]: {
        name: '60s: 25→1',
        hasTimer: true,
        hasSequence: true,
        usesWeights: false,
        duration: 60
      },
      [this.MODES.MODE_625]: {
        name: '625 Sekunden',
        hasTimer: true,
        hasSequence: false,
        usesWeights: true,
        duration: 625
      },
      [this.MODES.FOKUS]: {
        name: 'Fokus',
        hasTimer: false,
        hasSequence: false,
        usesWeights: false
      }
    };
    
    return modeConfigs[this.mode] || modeConfigs[this.MODES.RANDOM];
  }

  /**
   * Check if current mode is time-based
   */
  isTimedMode() {
    return this.getCurrentModeConfig().hasTimer;
  }

  /**
   * Check if current mode uses sequences
   */
  isSequenceMode() {
    return this.getCurrentModeConfig().hasSequence;
  }

  /**
   * Check if current mode uses weight system
   */
  usesWeightSystem() {
    return this.getCurrentModeConfig().usesWeights;
  }
}



// === utils/MathUtils.js ===
// utils/MathUtils.js - Mathematical utility functions

class MathUtils {
  /**
   * Format milliseconds to human-readable string
   * @param {number} ms - milliseconds
   * @returns {string} formatted time string
   */
  static formatMs(ms) {
    if (ms < 1000) {
      return ms + ' ms';
    }
    return (ms / 1000).toFixed(2) + ' s';
  }

  /**
   * Calculate average from array of numbers
   * @param {number[]} numbers - array of numbers
   * @returns {number} average value
   */
  static calculateAverage(numbers) {
    if (!numbers || numbers.length === 0) return 0;
    const sum = numbers.reduce((acc, num) => acc + num, 0);
    return sum / numbers.length;
  }

  /**
   * Clamp a value between min and max
   * @param {number} value - value to clamp
   * @param {number} min - minimum value
   * @param {number} max - maximum value
   * @returns {number} clamped value
   */
  static clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  /**
   * Generate random integer between min and max (inclusive)
   * @param {number} min - minimum value
   * @param {number} max - maximum value
   * @returns {number} random integer
   */
  static randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /**
   * Calculate weighted random selection index
   * @param {number[]} weights - array of weights
   * @returns {number} selected index
   */
  static weightedRandomIndex(weights) {
    if (!weights || weights.length === 0) return 0;
    
    const sum = weights.reduce((s, w) => s + w, 0);
    if (sum <= 0) return Math.floor(Math.random() * weights.length);
    
    let r = Math.random() * sum;
    for (let i = 0; i < weights.length; i++) {
      r -= weights[i];
      if (r <= 0) return i;
    }
    return weights.length - 1;
  }

  /**
   * Calculate percentage with specified decimal places
   * @param {number} value - value
   * @param {number} total - total
   * @param {number} decimals - decimal places (default: 1)
   * @returns {number} percentage
   */
  static percentage(value, total, decimals = 1) {
    if (total === 0) return 0;
    return Number(((value / total) * 100).toFixed(decimals));
  }

  /**
   * Round number to specified decimal places
   * @param {number} value - value to round
   * @param {number} decimals - decimal places
   * @returns {number} rounded value
   */
  static round(value, decimals = 0) {
    const factor = Math.pow(10, decimals);
    return Math.round(value * factor) / factor;
  }

  /**
   * Check if a value is a valid number
   * @param {*} value - value to check
   * @returns {boolean} true if valid number
   */
  static isValidNumber(value) {
    return typeof value === 'number' && !isNaN(value) && isFinite(value);
  }

  /**
   * Parse integer safely with fallback
   * @param {*} value - value to parse
   * @param {number} fallback - fallback value if parsing fails
   * @returns {number} parsed integer or fallback
   */
  static safeParseInt(value, fallback = 0) {
    const parsed = parseInt(value);
    return isNaN(parsed) ? fallback : parsed;
  }

  // ========================================
  // SQUARE NUMBERS (Quadratzahlen)
  // ========================================

  /**
   * Check if a number is a perfect square
   * @param {number} num - number to check
   * @returns {boolean} true if perfect square
   */
  static isPerfectSquare(num) {
    if (num < 0) return false;
    const sqrt = Math.sqrt(num);
    return sqrt === Math.floor(sqrt);
  }

  /**
   * Get the square root of a perfect square
   * @param {number} num - perfect square number
   * @returns {number|null} square root or null if not perfect square
   */
  static getSquareRoot(num) {
    if (!this.isPerfectSquare(num)) return null;
    return Math.sqrt(num);
  }

  /**
   * Generate all perfect squares up to a limit
   * @param {number} maxBase - maximum base number (e.g. 25 for squares up to 625)
   * @returns {number[]} array of perfect squares
   */
  static getSquares(maxBase = 25) {
    const squares = [];
    for (let i = 1; i <= maxBase; i++) {
      squares.push(i * i);
    }
    return squares;
  }

  // ========================================
  // DIVISORS (Teiler)
  // ========================================

  /**
   * Check if a number is divisible by another
   * @param {number} dividend - number to be divided
   * @param {number} divisor - number to divide by
   * @returns {boolean} true if divisible
   */
  static isDivisible(dividend, divisor) {
    if (divisor === 0) return false;
    return dividend % divisor === 0;
  }

  /**
   * Get all divisors of a number
   * @param {number} num - number to find divisors for
   * @returns {number[]} array of all divisors
   */
  static getDivisors(num) {
    if (num <= 0) return [];
    const divisors = [];
    for (let i = 1; i <= Math.sqrt(num); i++) {
      if (num % i === 0) {
        divisors.push(i);
        if (i !== num / i) {
          divisors.push(num / i);
        }
      }
    }
    return divisors.sort((a, b) => a - b);
  }

  /**
   * Calculate digit sum (Quersumme)
   * @param {number} num - number to calculate digit sum for
   * @returns {number} sum of all digits
   */
  static getDigitSum(num) {
    return Math.abs(num).toString().split('').reduce((sum, digit) => sum + parseInt(digit), 0);
  }

  /**
   * Check divisibility by 3 using digit sum rule
   * @param {number} num - number to check
   * @returns {boolean} true if divisible by 3
   */
  static isDivisibleBy3(num) {
    return this.getDigitSum(num) % 3 === 0;
  }

  /**
   * Check divisibility by 9 using digit sum rule
   * @param {number} num - number to check
   * @returns {boolean} true if divisible by 9
   */
  static isDivisibleBy9(num) {
    return this.getDigitSum(num) % 9 === 0;
  }

  // ========================================
  // PRIME NUMBERS (Primzahlen)
  // ========================================

  /**
   * Check if a number is prime
   * @param {number} num - number to check
   * @returns {boolean} true if prime
   */
  static isPrime(num) {
    if (num < 2) return false;
    if (num === 2) return true;
    if (num % 2 === 0) return false;
    
    for (let i = 3; i <= Math.sqrt(num); i += 2) {
      if (num % i === 0) return false;
    }
    return true;
  }

  /**
   * Generate all prime numbers up to a limit using Sieve of Eratosthenes
   * @param {number} limit - maximum number to check
   * @returns {number[]} array of prime numbers
   */
  static getPrimes(limit = 150) {
    if (limit < 2) return [];
    
    const sieve = new Array(limit + 1).fill(true);
    sieve[0] = sieve[1] = false;
    
    for (let i = 2; i * i <= limit; i++) {
      if (sieve[i]) {
        for (let j = i * i; j <= limit; j += i) {
          sieve[j] = false;
        }
      }
    }
    
    return sieve.map((isPrime, index) => isPrime ? index : null)
                .filter(num => num !== null);
  }

  /**
   * Find all primes between two numbers (inclusive)
   * @param {number} min - minimum number
   * @param {number} max - maximum number
   * @returns {number[]} array of primes in range
   */
  static getPrimesInRange(min, max) {
    const allPrimes = this.getPrimes(max);
    return allPrimes.filter(prime => prime >= min && prime <= max);
  }

  // ========================================
  // GAME HELPERS
  // ========================================

  /**
   * Generate random integer between min and max (inclusive)
   * @param {number} min - minimum value
   * @param {number} max - maximum value
   * @returns {number} random integer
   */
  static randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /**
   * Pick random element from array
   * @param {Array} array - array to pick from
   * @returns {*} random element
   */
  static randomChoice(array) {
    return array[Math.floor(Math.random() * array.length)];
  }

  /**
   * Shuffle array (Fisher-Yates algorithm)
   * @param {Array} array - array to shuffle
   * @returns {Array} shuffled array
   */
  static shuffle(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  // ========================================
  // DIGIT SUM (Quersumme)
  // ========================================

  /**
   * Calculate digit sum (Quersumme)
   * @param {number} num - number to calculate digit sum for
   * @returns {number} digit sum
   */
  static getDigitSum(num) {
    if (num < 0) num = -num; // Handle negative numbers
    let sum = 0;
    while (num > 0) {
      sum += num % 10;
      num = Math.floor(num / 10);
    }
    return sum;
  }

  /**
   * Calculate iterative digit sum (until single digit)
   * @param {number} num - number to calculate iterative digit sum for
   * @returns {number} iterative digit sum
   */
  static getIterativeDigitSum(num) {
    if (num === 0) return 0;
    const result = 1 + ((Math.abs(num) - 1) % 9);
    return result;
  }

  /**
   * Check if number is divisible by 3 using digit sum rule
   * @param {number} num - number to check
   * @returns {boolean} true if divisible by 3
   */
  static isDivisibleBy3ByDigitSum(num) {
    return this.getDigitSum(num) % 3 === 0;
  }

  /**
   * Check if number is divisible by 9 using digit sum rule
   * @param {number} num - number to check
   * @returns {boolean} true if divisible by 9
   */
  static isDivisibleBy9ByDigitSum(num) {
    return this.getDigitSum(num) % 9 === 0;
  }

  /**
   * Generate numbers with specific digit sum
   * @param {number} targetSum - target digit sum
   * @param {number} minRange - minimum number range
   * @param {number} maxRange - maximum number range
   * @param {number} count - how many numbers to generate
   * @returns {Array} array of numbers with target digit sum
   */
  static getNumbersWithDigitSum(targetSum, minRange = 10, maxRange = 999, count = 5) {
    const numbers = [];
    let attempts = 0;
    const maxAttempts = count * 10;
    
    while (numbers.length < count && attempts < maxAttempts) {
      const num = this.randomInt(minRange, maxRange);
      if (this.getDigitSum(num) === targetSum && !numbers.includes(num)) {
        numbers.push(num);
      }
      attempts++;
    }
    
    return numbers;
  }

  // ========================================
  // MULTIPLE DIVISORS
  // ========================================

  /**
   * Get all numbers in range divisible by divisor
   * @param {number} divisor - the divisor
   * @param {number} min - minimum range
   * @param {number} max - maximum range
   * @returns {Array} array of numbers divisible by divisor
   */
  static getMultiples(divisor, min = 1, max = 100) {
    const multiples = [];
    const start = Math.ceil(min / divisor) * divisor;
    
    for (let i = start; i <= max; i += divisor) {
      multiples.push(i);
    }
    
    return multiples;
  }

  /**
   * Get all divisors of a number (complete list)
   * @param {number} num - number to find divisors for
   * @returns {Array} sorted array of all divisors
   */
  static getAllDivisors(num) {
    if (num <= 0) return [];
    
    const divisors = [];
    const sqrt = Math.sqrt(num);
    
    for (let i = 1; i <= sqrt; i++) {
      if (num % i === 0) {
        divisors.push(i);
        if (i !== num / i) {
          divisors.push(num / i);
        }
      }
    }
    
    return divisors.sort((a, b) => a - b);
  }
}



// === scoring/WeightSystem.js ===
// scoring/WeightSystem.js - Adaptive difficulty weight system

class WeightSystem {
  constructor(gameState) {
    this.gameState = gameState;
  }

  /**
   * Load weights from storage or create initial weights
   * @returns {number[]} array of weights
   */
  loadWeights() {
    const raw = Storage.loadJSON(this.gameState.STORAGE_KEYS.WEIGHTS, null);
    
    if (!raw || !Array.isArray(raw) || raw.length !== this.gameState.NUM_QUESTIONS) {
      return Array.from({length: this.gameState.NUM_QUESTIONS}, () => this.gameState.WEIGHT_CONFIG.INITIAL);
    }
    
    return raw.map(w => MathUtils.clamp(
      Number(w) || this.gameState.WEIGHT_CONFIG.INITIAL,
      this.gameState.WEIGHT_CONFIG.MIN,
      this.gameState.WEIGHT_CONFIG.MAX
    ));
  }

  /**
   * Save weights to storage
   * @param {number[]} weights - weights to save
   */
  saveWeights(weights) {
    Storage.saveJSON(this.gameState.STORAGE_KEYS.WEIGHTS, weights);
  }

  /**
   * Reset all weights to initial value
   * @returns {number[]} reset weights array
   */
  resetWeights() {
    const resetWeights = Array.from({length: this.gameState.NUM_QUESTIONS}, () => this.gameState.WEIGHT_CONFIG.INITIAL);
    this.saveWeights(resetWeights);
    return resetWeights;
  }

  /**
   * Sample weighted random index based on current weights
   * @param {number[]} weights - current weights
   * @returns {number} selected index
   */
  sampleWeightedIndex(weights) {
    return MathUtils.weightedRandomIndex(weights);
  }

  /**
   * Adjust weights when a number is picked (reduce its weight)
   * @param {number[]} weights - current weights
   * @param {number} pickedIndex - index that was picked
   * @returns {number[]} updated weights
   */
  onPickedIndex(weights, pickedIndex) {
    const newWeights = [...weights];
    
    // Reduce weight of picked number
    newWeights[pickedIndex] = Math.max(
      this.gameState.WEIGHT_CONFIG.MIN, 
      newWeights[pickedIndex] * 0.6
    );
    
    // Slightly increase weights of all other numbers
    for (let i = 0; i < newWeights.length; i++) {
      if (i !== pickedIndex) {
        newWeights[i] = Math.min(
          this.gameState.WEIGHT_CONFIG.MAX, 
          newWeights[i] + 0.02
        );
      }
    }
    
    return newWeights;
  }

  /**
   * Adjust weights based on answer correctness
   * @param {number[]} weights - current weights
   * @param {number} number - the number that was answered
   * @param {boolean} wasCorrect - whether the answer was correct
   * @returns {number[]} updated weights
   */
  adjustWeightsOnResult(weights, number, wasCorrect) {
    const idx = this.gameState.ALLOWED_NUMBERS.indexOf(number);
    if (idx < 0) return weights;
    
    const newWeights = [...weights];
    
    if (wasCorrect) {
      // Reduce weight for correct answers (make them appear less frequently)
      newWeights[idx] = Math.max(
        this.gameState.WEIGHT_CONFIG.MIN, 
        newWeights[idx] * 0.85
      );
    } else {
      // Increase weight for wrong answers (make them appear more frequently)
      newWeights[idx] = Math.min(
        this.gameState.WEIGHT_CONFIG.MAX, 
        newWeights[idx] + 0.25
      );
    }
    
    // Slightly adjust all other weights
    for (let i = 0; i < newWeights.length; i++) {
      if (i !== idx) {
        newWeights[i] = Math.min(
          this.gameState.WEIGHT_CONFIG.MAX, 
          newWeights[i] + 0.01
        );
      }
    }
    
    return newWeights;
  }

  /**
   * Get weight statistics for display
   * @param {number[]} weights - current weights
   * @returns {object} weight statistics
   */
  getWeightStats(weights) {
    if (!weights || weights.length === 0) {
      return {
        min: 0,
        max: 0,
        average: 0,
        total: 0,
        formatted: '—'
      };
    }
    
    const min = Math.min(...weights);
    const max = Math.max(...weights);
    const average = MathUtils.calculateAverage(weights);
    const total = weights.reduce((sum, w) => sum + w, 0);
    const formatted = weights.map(w => w.toFixed(2)).join(', ');
    
    return {
      min: MathUtils.round(min, 2),
      max: MathUtils.round(max, 2),
      average: MathUtils.round(average, 2),
      total: MathUtils.round(total, 2),
      formatted
    };
  }

  /**
   * Get numbers that need more practice based on weights
   * @param {number[]} weights - current weights
   * @param {number} threshold - weight threshold (default: 1.5)
   * @returns {number[]} numbers that need practice
   */
  getNumbersNeedingPractice(weights, threshold = 1.5) {
    const needPractice = [];
    
    for (let i = 0; i < weights.length; i++) {
      if (weights[i] > threshold) {
        needPractice.push(this.gameState.ALLOWED_NUMBERS[i]);
      }
    }
    
    return needPractice;
  }
}



// === scoring/Statistics.js ===
// scoring/Statistics.js - Statistics tracking and timing management

class Statistics {
  constructor(gameState) {
    this.gameState = gameState;
  }

  /**
   * Save timing data for a question
   * @param {number} duration - time taken in milliseconds
   */
  saveTiming(duration) {
    const timings = Storage.loadJSON(this.gameState.STORAGE_KEYS.TIMINGS, []);
    timings.push({
      t: Date.now(),
      d: duration
    });
    
    // Keep only last 200 entries
    if (timings.length > 200) {
      timings.splice(0, timings.length - 200);
    }
    
    Storage.saveJSON(this.gameState.STORAGE_KEYS.TIMINGS, timings);
  }

  /**
   * Get timing statistics
   * @returns {object} timing stats
   */
  getTimingStats() {
    const timings = Storage.loadJSON(this.gameState.STORAGE_KEYS.TIMINGS, []);
    
    if (timings.length === 0) {
      return {
        last: null,
        average: null,
        total: 0,
        lastFormatted: '—',
        averageFormatted: '—'
      };
    }
    
    const durations = timings.map(t => t.d);
    const last = durations[durations.length - 1];
    const average = Math.round(MathUtils.calculateAverage(durations));
    
    return {
      last,
      average,
      total: timings.length,
      lastFormatted: MathUtils.formatMs(last),
      averageFormatted: MathUtils.formatMs(average)
    };
  }

  /**
   * Get recent timing statistics for a specific count
   * @param {number} count - number of recent entries to analyze
   * @returns {object} recent timing stats
   */
  getRecentTimingStats(count = 10) {
    const timings = Storage.loadJSON(this.gameState.STORAGE_KEYS.TIMINGS, []);
    const recent = timings.slice(-count);
    
    if (recent.length === 0) {
      return {
        average: null,
        fastest: null,
        slowest: null,
        count: 0
      };
    }
    
    const durations = recent.map(t => t.d);
    const average = Math.round(MathUtils.calculateAverage(durations));
    const fastest = Math.min(...durations);
    const slowest = Math.max(...durations);
    
    return {
      average,
      fastest,
      slowest,
      count: recent.length,
      averageFormatted: MathUtils.formatMs(average),
      fastestFormatted: MathUtils.formatMs(fastest),
      slowestFormatted: MathUtils.formatMs(slowest)
    };
  }

  /**
   * Save game history entry
   * @param {number} number - the number that was answered
   * @param {boolean} correct - whether answer was correct
   * @param {number} duration - time taken in milliseconds
   */
  saveHistory(number, correct, duration) {
    const history = Storage.loadJSON(this.gameState.STORAGE_KEYS.HISTORY, []);
    history.push({
      n: number,
      correct: correct,
      d: duration,
      t: Date.now()
    });
    
    // Keep only last 500 entries
    if (history.length > 500) {
      history.splice(0, history.length - 500);
    }
    
    Storage.saveJSON(this.gameState.STORAGE_KEYS.HISTORY, history);
  }

  /**
   * Get accuracy statistics for each number
   * @returns {object} accuracy stats per number
   */
  getAccuracyStats() {
    const history = Storage.loadJSON(this.gameState.STORAGE_KEYS.HISTORY, []);
    const stats = {};
    
    // Initialize stats for all allowed numbers
    for (const num of this.gameState.ALLOWED_NUMBERS) {
      stats[num] = {
        total: 0,
        correct: 0,
        wrong: 0,
        accuracy: 0,
        averageTime: 0
      };
    }
    
    // Process history
    for (const entry of history) {
      const num = entry.n;
      if (stats[num]) {
        stats[num].total++;
        if (entry.correct) {
          stats[num].correct++;
        } else {
          stats[num].wrong++;
        }
      }
    }
    
    // Calculate accuracy percentages and average times
    for (const num of this.gameState.ALLOWED_NUMBERS) {
      const stat = stats[num];
      if (stat.total > 0) {
        stat.accuracy = MathUtils.percentage(stat.correct, stat.total);
        
        // Calculate average time for this number
        const timesForNumber = history
          .filter(h => h.n === num && h.d)
          .map(h => h.d);
        
        if (timesForNumber.length > 0) {
          stat.averageTime = Math.round(MathUtils.calculateAverage(timesForNumber));
        }
      }
    }
    
    return stats;
  }

  /**
   * Get numbers with poor accuracy for focus training
   * @param {number} minAttempts - minimum attempts needed (default: 3)
   * @param {number} maxAccuracy - maximum accuracy to be considered poor (default: 70)
   * @returns {number[]} numbers needing practice
   */
  getNumbersNeedingPractice(minAttempts = 3, maxAccuracy = 70) {
    const accuracyStats = this.getAccuracyStats();
    const needPractice = [];
    
    for (const num of this.gameState.ALLOWED_NUMBERS) {
      const stat = accuracyStats[num];
      if (stat.total >= minAttempts && stat.accuracy <= maxAccuracy) {
        needPractice.push(num);
      }
    }
    
    return needPractice;
  }

  /**
   * Save highscore for a specific mode
   * @param {string} mode - game mode
   * @param {object} scoreData - score data to save
   */
  saveHighscore(mode, scoreData) {
    let key;
    switch (mode) {
      case this.gameState.MODES.SIXTY_UP:
        key = this.gameState.STORAGE_KEYS.HIGHSCORE_60UP;
        break;
      case this.gameState.MODES.SIXTY_DOWN:
        key = this.gameState.STORAGE_KEYS.HIGHSCORE_60DOWN;
        break;
      case this.gameState.MODES.RANDOM:
        key = this.gameState.STORAGE_KEYS.HIGHSCORE_RANDOM;
        break;
      default:
        return; // No highscore tracking for other modes
    }
    
    const highscores = Storage.loadJSON(key, []);
    highscores.push({
      ...scoreData,
      timestamp: Date.now()
    });
    
    // Sort by score (descending) and keep only top 10
    highscores.sort((a, b) => (b.score || 0) - (a.score || 0));
    highscores.splice(10);
    
    Storage.saveJSON(key, highscores);
  }

  /**
   * Get highscores for a specific mode
   * @param {string} mode - game mode
   * @returns {array} highscore list
   */
  getHighscores(mode) {
    let key;
    switch (mode) {
      case this.gameState.MODES.SIXTY_UP:
        key = this.gameState.STORAGE_KEYS.HIGHSCORE_60UP;
        break;
      case this.gameState.MODES.SIXTY_DOWN:
        key = this.gameState.STORAGE_KEYS.HIGHSCORE_60DOWN;
        break;
      case this.gameState.MODES.RANDOM:
        key = this.gameState.STORAGE_KEYS.HIGHSCORE_RANDOM;
        break;
      default:
        return [];
    }
    
    return Storage.loadJSON(key, []);
  }

  /**
   * Get all highscores for display
   * @returns {object} all highscores organized by mode
   */
  getAllHighscores() {
    return {
      [this.gameState.MODES.SIXTY_UP]: this.getHighscores(this.gameState.MODES.SIXTY_UP),
      [this.gameState.MODES.SIXTY_DOWN]: this.getHighscores(this.gameState.MODES.SIXTY_DOWN),
      [this.gameState.MODES.RANDOM]: this.getHighscores(this.gameState.MODES.RANDOM)
    };
  }

  /**
   * Clear all statistics
   */
  clearAllStats() {
    Storage.remove(this.gameState.STORAGE_KEYS.TIMINGS);
    Storage.remove(this.gameState.STORAGE_KEYS.HISTORY);
    Storage.remove(this.gameState.STORAGE_KEYS.HIGHSCORE_60UP);
    Storage.remove(this.gameState.STORAGE_KEYS.HIGHSCORE_60DOWN);
    Storage.remove(this.gameState.STORAGE_KEYS.HIGHSCORE_RANDOM);
  }

  /**
   * Get overall session statistics
   * @returns {object} session stats
   */
  getSessionStats() {
    const timingStats = this.getTimingStats();
    const accuracyStats = this.getAccuracyStats();
    
    // Calculate totals across all numbers
    let totalAttempts = 0;
    let totalCorrect = 0;
    let totalWrong = 0;
    
    for (const num of this.gameState.ALLOWED_NUMBERS) {
      const stat = accuracyStats[num];
      totalAttempts += stat.total;
      totalCorrect += stat.correct;
      totalWrong += stat.wrong;
    }
    
    const overallAccuracy = totalAttempts > 0 ? MathUtils.percentage(totalCorrect, totalAttempts) : 0;
    
    return {
      totalAttempts,
      totalCorrect,
      totalWrong,
      overallAccuracy,
      averageTime: timingStats.average,
      averageTimeFormatted: timingStats.averageFormatted
    };
  }
}



// === modes/generators/SquareQuestionGenerator.js ===
/**
 * Square Question Generators
 * Handles square root and square number questions
 */
class SquareQuestionGenerator {
  constructor(mathUtils) {
    this.mathUtils = mathUtils;
  }

  /**
   * Generate Squareo question (Is it a square number?)
   * @returns {object} question object
   */
  generateSquareoQuestion() {
    // Mix of square and non-square numbers
    const squares = this.mathUtils.getSquares(25); // 1², 2², ..., 25²
    const nonSquares = [];
    
    // Generate some non-square numbers
    for (let i = 2; i <= 600; i++) {
      if (!this.mathUtils.isPerfectSquare(i)) {
        nonSquares.push(i);
      }
    }
    
    // 50/50 chance for square vs non-square
    const isSquare = Math.random() < 0.5;
    const number = isSquare 
      ? this.mathUtils.randomChoice(squares)
      : this.mathUtils.randomChoice(nonSquares);
    
    return {
      type: 'squareo',
      text: `Ist ${number} eine Quadratzahl?`,
      number: number,
      correctAnswer: isSquare,
      explanation: isSquare 
        ? `Ja! ${Math.sqrt(number)}² = ${number}`
        : `Nein, ${number} ist keine Quadratzahl`,
      inputType: 'yesno'
    };
  }

  /**
   * Generate Find Square question (Multiple choice)
   * @returns {object} question object
   */
  generateFindSquareQuestion() {
    const squares = this.mathUtils.getSquares(20); // 1² to 20²
    const correctAnswer = this.mathUtils.randomChoice(squares);
    
    // Generate 3 wrong answers (non-squares close to the correct answer)
    const wrongAnswers = [];
    while (wrongAnswers.length < 3) {
      const offset = this.mathUtils.randomInt(-10, 10);
      const candidate = correctAnswer + offset;
      if (candidate > 0 && 
          !this.mathUtils.isPerfectSquare(candidate) && 
          !wrongAnswers.includes(candidate)) {
        wrongAnswers.push(candidate);
      }
    }
    
    const options = this.mathUtils.shuffle([correctAnswer, ...wrongAnswers]);
    
    return {
      type: 'find_square',
      text: 'Welche Zahl ist eine Quadratzahl?',
      options: options,
      correctAnswer: correctAnswer,
      explanation: `${Math.sqrt(correctAnswer)}² = ${correctAnswer}`,
      inputType: 'multiple_choice'
    };
  }
}



// === modes/generators/PrimeQuestionGenerator.js ===
/**
 * Prime Question Generators
 * Handles prime number identification and selection questions
 */
class PrimeQuestionGenerator {
  constructor(mathUtils) {
    this.mathUtils = mathUtils;
  }

  /**
   * Generate Prime Check question
   * @returns {object} question object
   */
  generatePrimeCheckQuestion() {
    const primes = this.mathUtils.getPrimes(150); // Primes up to 150 as requested
    const nonPrimes = [];
    
    // Generate composite numbers between 4 and 150
    for (let i = 4; i <= 150; i++) {
      if (!this.mathUtils.isPrime(i)) {
        nonPrimes.push(i);
      }
    }
    
    // 50/50 chance for prime vs composite
    const isPrime = Math.random() < 0.5;
    const number = isPrime 
      ? this.mathUtils.randomChoice(primes)
      : this.mathUtils.randomChoice(nonPrimes);
    
    return {
      type: 'prime_check',
      text: `Ist ${number} eine Primzahl?`,
      number: number,
      correctAnswer: isPrime,
      explanation: isPrime 
        ? `Ja! ${number} ist eine Primzahl`
        : `Nein, ${number} ist keine Primzahl`,
      inputType: 'yesno'
    };
  }

  /**
   * Generate Find Prime question (Multiple choice)
   * @returns {object} question object
   */
  generateFindPrimeQuestion() {
    const primes = this.mathUtils.getPrimes(150); // Extended to 150 as requested
    const correctAnswer = this.mathUtils.randomChoice(primes.slice(1)); // Skip 2 for variety
    
    // Generate 3 wrong answers (composite numbers)
    const wrongAnswers = [];
    while (wrongAnswers.length < 3) {
      const candidate = this.mathUtils.randomInt(4, 150);
      if (!this.mathUtils.isPrime(candidate) && 
          !wrongAnswers.includes(candidate) && 
          candidate !== correctAnswer) {
        wrongAnswers.push(candidate);
      }
    }
    
    const options = this.mathUtils.shuffle([correctAnswer, ...wrongAnswers]);
    
    return {
      type: 'find_prime',
      text: 'Welche Zahl ist eine Primzahl?',
      options: options,
      correctAnswer: correctAnswer,
      explanation: `${correctAnswer} ist eine Primzahl`,
      inputType: 'multiple_choice'
    };
  }

  /**
   * Generate Prime Between question
   * @returns {object} question object  
   */
  generatePrimeBetweenQuestion() {
    const primes = this.mathUtils.getPrimes(150); // Primes up to 150
    
    // Select a random prime that's not at the edges
    const targetPrime = primes[this.mathUtils.randomInt(2, primes.length - 3)];
    
    // Find suitable bounds around the target prime
    let lower, upper;
    
    // Strategy: Create a range where exactly one prime exists
    const prevPrime = primes[primes.indexOf(targetPrime) - 1];
    const nextPrime = primes[primes.indexOf(targetPrime) + 1];
    
    // Set bounds to exclude neighboring primes
    lower = prevPrime + 1;
    upper = nextPrime - 1;
    
    // Ensure we have a reasonable range (at least 3 numbers)
    if (upper - lower < 2) {
      // Fallback: wider range that might include multiple primes
      lower = targetPrime - this.mathUtils.randomInt(3, 8);
      upper = targetPrime + this.mathUtils.randomInt(3, 8);
      lower = Math.max(2, lower);
      upper = Math.min(150, upper);
    }
    
    return {
      type: 'prime_between',
      text: `Welche Primzahl liegt zwischen ${lower} und ${upper}?`,
      correctAnswer: targetPrime,
      explanation: `${targetPrime} ist die einzige Primzahl zwischen ${lower} und ${upper}`,
      inputType: 'numeric',
      bounds: { lower, upper }
    };
  }
}



// === modes/generators/DivisorQuestionGenerator.js ===
/**
 * Divisor Question Generators
 * Handles divisibility, multiple divisors, and digit sum questions
 */
class DivisorQuestionGenerator {
  constructor(mathUtils) {
    this.mathUtils = mathUtils;
  }

  /**
   * Generate Divisibility question
   * @returns {object} question object
   */
  generateDivisibilityQuestion() {
    const divisors = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const divisor = this.mathUtils.randomChoice(divisors);
    
    // 50/50 chance for divisible vs not divisible
    const isDivisible = Math.random() < 0.5;
    let number;
    
    if (isDivisible) {
      // Generate a number divisible by the divisor
      const multiplier = this.mathUtils.randomInt(2, 20);
      number = divisor * multiplier;
    } else {
      // Generate a number NOT divisible by the divisor
      do {
        number = this.mathUtils.randomInt(10, 200);
      } while (number % divisor === 0);
    }
    
    return {
      type: 'divisibility',
      text: `Ist ${number} durch ${divisor} teilbar?`,
      number: number,
      divisor: divisor,
      correctAnswer: isDivisible,
      explanation: isDivisible 
        ? `Ja! ${number} ÷ ${divisor} = ${number / divisor}`
        : `Nein, ${number} ist nicht durch ${divisor} teilbar`,
      inputType: 'yesno'
    };
  }

  /**
   * Generate Find Divisibles question (Multiple choice)
   * @returns {object} question object
   */
  generateFindDivisiblesQuestion() {
    const divisors = [3, 4, 5, 6, 7, 8, 9];
    const divisor = this.mathUtils.randomChoice(divisors);
    
    // Generate one correct answer
    const correctMultiplier = this.mathUtils.randomInt(5, 20);
    const correctAnswer = divisor * correctMultiplier;
    
    // Generate 3 wrong answers
    const wrongAnswers = [];
    while (wrongAnswers.length < 3) {
      const candidate = this.mathUtils.randomInt(20, 150);
      if (candidate % divisor !== 0 && !wrongAnswers.includes(candidate)) {
        wrongAnswers.push(candidate);
      }
    }
    
    const options = this.mathUtils.shuffle([correctAnswer, ...wrongAnswers]);
    
    return {
      type: 'find_divisibles',
      text: `Welche Zahl ist durch ${divisor} teilbar?`,
      divisor: divisor,
      options: options,
      correctAnswer: correctAnswer,
      explanation: `${correctAnswer} ÷ ${divisor} = ${correctAnswer / divisor}`,
      inputType: 'multiple_choice'
    };
  }

  /**
   * Generate All Divisors question
   * @returns {object} question object
   */
  generateAllDivisorsQuestion() {
    // Choose numbers with interesting divisor patterns
    const candidates = [6, 8, 10, 12, 15, 16, 18, 20, 21, 24, 28, 30, 32, 36, 40, 42, 48, 50, 54, 56, 60, 63, 64, 70, 72, 75, 80, 84, 90, 96, 100];
    const number = this.mathUtils.randomChoice(candidates);
    const correctDivisors = this.mathUtils.getAllDivisors(number);
    
    return {
      type: 'all_divisors',
      text: `Gib alle Teiler von ${number} an (durch Komma getrennt):`,
      number: number,
      correctAnswer: correctDivisors,
      correctAnswerFormatted: correctDivisors.join(', '),
      inputType: 'text'
    };
  }

  /**
   * Generate Digit Sum question
   * @returns {object} question object
   */
  generateDigitSumQuestion() {
    // Generate various types of digit sum questions
    const questionTypes = ['calculate', 'divisible_by_3', 'divisible_by_9', 'find_with_sum'];
    const type = this.mathUtils.randomChoice(questionTypes);
    
    switch (type) {
      case 'calculate':
        const number = this.mathUtils.randomInt(100, 999);
        const digitSum = this.mathUtils.getDigitSum(number);
        return {
          type: 'digit_sum_calculate',
          text: `Berechne die Quersumme von ${number}:`,
          number: number,
          correctAnswer: digitSum,
          inputType: 'number'
        };
        
      case 'divisible_by_3':
        const num3 = this.mathUtils.randomInt(100, 999);
        const isDivisibleBy3 = this.mathUtils.isDivisibleBy3ByDigitSum(num3);
        return {
          type: 'digit_sum_div3',
          text: `Ist ${num3} durch 3 teilbar? (Verwende die Quersummenregel)`,
          number: num3,
          correctAnswer: isDivisibleBy3,
          explanation: `Quersumme: ${this.mathUtils.getDigitSum(num3)}, ${isDivisibleBy3 ? 'durch 3 teilbar' : 'nicht durch 3 teilbar'}`,
          inputType: 'yesno'
        };
        
      case 'divisible_by_9':
        const num9 = this.mathUtils.randomInt(100, 999);
        const isDivisibleBy9 = this.mathUtils.isDivisibleBy9ByDigitSum(num9);
        return {
          type: 'digit_sum_div9',
          text: `Ist ${num9} durch 9 teilbar? (Verwende die Quersummenregel)`,
          number: num9,
          correctAnswer: isDivisibleBy9,
          explanation: `Quersumme: ${this.mathUtils.getDigitSum(num9)}, ${isDivisibleBy9 ? 'durch 9 teilbar' : 'nicht durch 9 teilbar'}`,
          inputType: 'yesno'
        };
        
      case 'find_with_sum':
        const targetSum = this.mathUtils.randomInt(10, 20);
        const numbers = this.mathUtils.getNumbersWithDigitSum(targetSum, 100, 999, 4);
        const correctNumber = this.mathUtils.randomChoice(numbers);
        const options = this.mathUtils.shuffle([
          correctNumber,
          this.mathUtils.randomInt(100, 999),
          this.mathUtils.randomInt(100, 999),
          this.mathUtils.randomInt(100, 999)
        ]);
        
        return {
          type: 'digit_sum_find',
          text: `Welche Zahl hat die Quersumme ${targetSum}?`,
          targetSum: targetSum,
          correctAnswer: correctNumber,
          options: options,
          inputType: 'multiple_choice'
        };
    }
  }
}



// === modes/GameModes.js ===
// modes/GameModes.js - Game mode logic and question generation

class GameModes {
  constructor(gameState, weightSystem, statistics) {
    this.gameState = gameState;
    this.weightSystem = weightSystem;
    this.statistics = statistics;
    
    // Initialize question generators - with fallback if classes not loaded
    try {
      this.squareGenerator = new SquareQuestionGenerator(MathUtils);
      this.primeGenerator = new PrimeQuestionGenerator(MathUtils);
      this.divisorGenerator = new DivisorQuestionGenerator(MathUtils);
      console.log('✅ Question generators loaded successfully');
    } catch (e) {
      console.warn('⚠️ Generator classes not available, using inline methods');
      this.squareGenerator = null;
      this.primeGenerator = null;
      this.divisorGenerator = null;
    }
  }

  /**
   * Start a specific game mode
   * @param {string} mode - mode to start
   * @param {object} options - mode-specific options
   */
  startMode(mode, options = {}) {
    this.gameState.mode = mode;
    this.gameState.resetRoundCounters();
    
    switch (mode) {
      case this.gameState.MODES.SIXTY_UP:
        this.startSequenceMode('ascending', 60);
        break;
      case this.gameState.MODES.SIXTY_DOWN:
        this.startSequenceMode('descending', 60);
        break;
      case this.gameState.MODES.MODE_625:
        this.startTimedMode(625);
        break;
      case this.gameState.MODES.FOKUS:
        this.startFocusMode(options.targets);
        break;
      case this.gameState.MODES.SQUAREO:
        this.startSquareoMode();
        break;
      case this.gameState.MODES.FIND_SQUARE:
        this.startFindSquareMode();
        break;
      case this.gameState.MODES.DIVISIBILITY:
        this.startDivisibilityMode();
        break;
      case this.gameState.MODES.FIND_DIVISIBLES:
        this.startFindDivisiblesMode();
        break;
      case this.gameState.MODES.ALL_DIVISORS:
        this.startAllDivisorsMode();
        break;
      case this.gameState.MODES.DIGIT_SUM:
        this.startDigitSumMode();
        break;
      case this.gameState.MODES.PRIME_CHECK:
        this.startPrimeCheckMode();
        break;
      case this.gameState.MODES.FIND_PRIME:
        this.startFindPrimeMode();
        break;
      case this.gameState.MODES.PRIME_BETWEEN:
        this.startPrimeBetweenMode();
        break;
      case this.gameState.MODES.RANDOM:
      default:
        this.startRandomMode(options.roundLimit);
        break;
    }
  }

  /**
   * Start sequence mode (60 up/down)
   * @param {string} direction - 'ascending' or 'descending'
   * @param {number} timeLimit - time limit in seconds
   */
  startSequenceMode(direction, timeLimit) {
    if (direction === 'ascending') {
      this.gameState.sequence = Array.from({length: 20}, (_, i) => i + 1);
    } else {
      this.gameState.sequence = this.gameState.ALLOWED_NUMBERS.slice().reverse();
    }
    
    this.gameState.seqIndex = 0;
    this.startModeTimer(timeLimit);
  }

  /**
   * Start timed mode (625 seconds)
   * @param {number} timeLimit - time limit in seconds
   */
  startTimedMode(timeLimit) {
    this.gameState.weights = this.weightSystem.loadWeights();
    this.startModeTimer(timeLimit);
  }

  /**
   * Start focus mode for specific numbers
   * @param {number[]|null} targets - specific numbers to focus on, or null for auto-detect
   */
  startFocusMode(targets = null) {
    if (targets) {
      // Use provided targets
      this.gameState.focusTargets = {};
      for (const num of targets) {
        this.gameState.focusTargets[num] = 3; // 3 correct answers needed per number
      }
    } else {
      // Auto-detect numbers needing practice
      const needPractice = this.statistics.getNumbersNeedingPractice(3, 70);
      
      this.gameState.focusTargets = {};
      if (needPractice.length === 0) {
        // Fallback: practice all numbers
        for (const num of this.gameState.ALLOWED_NUMBERS) {
          this.gameState.focusTargets[num] = 3;
        }
      } else {
        for (const num of needPractice) {
          this.gameState.focusTargets[num] = 3;
        }
      }
    }
  }

  /**
   * Start random mode
   * @param {number|null} roundLimit - limit number of rounds, or null for unlimited
   */
  startRandomMode(roundLimit = null) {
    this.gameState.weights = this.weightSystem.loadWeights();
    this.gameState.roundLimit = roundLimit;
  }

  /**
   * Start mode timer
   * @param {number} seconds - duration in seconds
   */
  startModeTimer(seconds) {
    this.stopModeTimer();
    this.gameState.modeEndTime = Date.now() + seconds * 1000;
    this.gameState.modeStart = Date.now();
  }

  /**
   * Stop mode timer
   */
  stopModeTimer() {
    this.gameState.modeEndTime = null;
    this.gameState.modeStart = null;
  }

  /**
   * Check if mode timer has expired
   * @returns {boolean} true if time is up
   */
  isTimeUp() {
    if (!this.gameState.modeEndTime) return false;
    return Date.now() >= this.gameState.modeEndTime;
  }

  /**
   * Get remaining time in seconds
   * @returns {number} remaining seconds
   */
  getRemainingTime() {
    if (!this.gameState.modeEndTime) return null;
    const remaining = this.gameState.modeEndTime - Date.now();
    return Math.max(0, Math.ceil(remaining / 1000));
  }

  /**
   * Generate next question based on current mode
   * @returns {object|null} question data or null if mode is finished
  /**
   * Generate new question based on current mode
   * @returns {object|null} question data or null if mode finished
   */
  generateQuestion() {
    // Check if time is up for timed modes
    if (this.isTimeUp()) {
      return null; // Mode finished
    }

    let number;
    let isLastQuestion = false;

    // Handle new game modes
    switch (this.gameState.mode) {
      case this.gameState.MODES.SQUAREO:
        this.gameState.currentQuestion = this.squareGenerator ? 
          this.squareGenerator.generateSquareoQuestion() : 
          this.generateSquareoQuestion();
        this.gameState.questionStartTime = performance.now();
        return this.gameState.currentQuestion;
        
      case this.gameState.MODES.FIND_SQUARE:
        this.gameState.currentQuestion = this.generateFindSquareQuestion();
        this.gameState.questionStartTime = performance.now();
        return this.gameState.currentQuestion;
        
      case this.gameState.MODES.DIVISIBILITY:
        this.gameState.currentQuestion = this.generateDivisibilityQuestion();
        this.gameState.questionStartTime = performance.now();
        return this.gameState.currentQuestion;
        
      case this.gameState.MODES.FIND_DIVISIBLES:
        this.gameState.currentQuestion = this.generateFindDivisiblesQuestion();
        this.gameState.questionStartTime = performance.now();
        return this.gameState.currentQuestion;
        
      case this.gameState.MODES.ALL_DIVISORS:
        this.gameState.currentQuestion = this.generateAllDivisorsQuestion();
        this.gameState.questionStartTime = performance.now();
        return this.gameState.currentQuestion;
        
      case this.gameState.MODES.DIGIT_SUM:
        this.gameState.currentQuestion = this.generateDigitSumQuestion();
        this.gameState.questionStartTime = performance.now();
        return this.gameState.currentQuestion;
        
      case this.gameState.MODES.PRIME_CHECK:
        this.gameState.currentQuestion = this.generatePrimeCheckQuestion();
        this.gameState.questionStartTime = performance.now();
        return this.gameState.currentQuestion;
        
      case this.gameState.MODES.FIND_PRIME:
        this.gameState.currentQuestion = this.generateFindPrimeQuestion();
        this.gameState.questionStartTime = performance.now();
        return this.gameState.currentQuestion;
        
      case this.gameState.MODES.PRIME_BETWEEN:
        this.gameState.currentQuestion = this.generatePrimeBetweenQuestion();
        this.gameState.questionStartTime = performance.now();
        return this.gameState.currentQuestion;
        
      // Classic modes
      case this.gameState.MODES.SIXTY_UP:
      case this.gameState.MODES.SIXTY_DOWN:
        if (this.gameState.seqIndex >= this.gameState.sequence.length) {
          return null; // Sequence finished
        }
        number = this.gameState.sequence[this.gameState.seqIndex++];
        isLastQuestion = this.gameState.seqIndex >= this.gameState.sequence.length;
        break;

      case this.gameState.MODES.MODE_625:
        number = this.generateWeightedNumber();
        break;

      case this.gameState.MODES.FOKUS:
        number = this.generateFocusNumber();
        if (number === null) {
          return null; // Focus mode finished
        }
        break;

      case this.gameState.MODES.RANDOM:
      default:
        if (this.gameState.roundLimit && this.gameState.roundPresented >= this.gameState.roundLimit) {
          return null; // Round limit reached
        }
        number = this.generateWeightedNumber();
        break;
    }

    // Classic question generation (for square root modes)
    const answer = number * number;
    
    // Update game state
    this.gameState.currentNumber = number;
    this.gameState.correctAnswer = answer;
    this.gameState.questionStartTime = performance.now();

    return {
      number,
      answer,
      isLastQuestion
    };
  }

  /**
   * Generate weighted random number
   * @returns {number} selected number
   */
  generateWeightedNumber() {
    if (!this.gameState.weights || this.gameState.weights.length !== this.gameState.NUM_QUESTIONS) {
      this.gameState.weights = this.weightSystem.loadWeights();
    }

    const idx = this.weightSystem.sampleWeightedIndex(this.gameState.weights);
    const number = this.gameState.ALLOWED_NUMBERS[idx];
    
    // Update weights
    this.gameState.weights = this.weightSystem.onPickedIndex(this.gameState.weights, idx);
    this.weightSystem.saveWeights(this.gameState.weights);
    
    return number;
  }

  /**
   * Generate number for focus mode
   * @returns {number|null} selected number or null if finished
   */
  generateFocusNumber() {
    if (!this.gameState.focusTargets) return null;
    
    const availableNumbers = Object.keys(this.gameState.focusTargets)
      .map(Number)
      .filter(n => this.gameState.focusTargets[n] > 0);
    
    if (availableNumbers.length === 0) {
      return null; // Focus mode completed
    }
    
    return availableNumbers[Math.floor(Math.random() * availableNumbers.length)];
  }

  /**
   * Process answer for current question
   * @param {number|boolean} userAnswer - user's answer
   * @returns {object} result data
   */
  processAnswer(userAnswer) {
    // Determine correct answer based on question type
    let correctAnswer;
    let isCorrect;
    
    const question = this.gameState.currentQuestion;
    
    if (question?.type === 'squareo') {
      if (question.stage === 'check') {
        // Stage 1: Yes/No for square number
        correctAnswer = question.isSquare;
        isCorrect = userAnswer === correctAnswer;
      } else if (question.stage === 'root') {
        // Stage 2: Numeric answer for square root
        correctAnswer = question.correctAnswer;
        isCorrect = userAnswer === correctAnswer;
      }
    } else if (question?.type === 'digit_sum_calculate') {
      // Digit sum calculation questions
      correctAnswer = question.correctAnswer;
      isCorrect = userAnswer === correctAnswer;
    } else if (question?.type === 'digit_sum_div3' || question?.type === 'digit_sum_div9') {
      // Digit sum divisibility questions (Yes/No)
      correctAnswer = question.correctAnswer;
      isCorrect = userAnswer === correctAnswer;
    } else if (question?.type === 'digit_sum_find') {
      // Find number with specific digit sum (Multiple choice)
      correctAnswer = question.correctAnswer;
      isCorrect = userAnswer === correctAnswer;
    } else if (question?.type === 'all_divisors') {
      // All divisors questions - need special handling for multiple answers
      correctAnswer = question.correctAnswer;
      if (typeof userAnswer === 'string') {
        // Parse comma-separated input
        const userDivisors = userAnswer.split(',').map(n => parseInt(n.trim())).filter(n => !isNaN(n)).sort((a, b) => a - b);
        const correctDivisors = correctAnswer.slice().sort((a, b) => a - b);
        isCorrect = userDivisors.length === correctDivisors.length && 
                   userDivisors.every((val, index) => val === correctDivisors[index]);
      } else {
        isCorrect = false;
      }
    } else if (question?.type === 'prime_between') {
      // Prime between questions - numeric input
      correctAnswer = question.correctAnswer;
      isCorrect = userAnswer === correctAnswer;
    } else if (question?.yesNo || question?.inputType === 'yesno') {
      // Yes/No questions (divisibility, prime check)
      correctAnswer = question.correctAnswer;
      isCorrect = userAnswer === correctAnswer;
    } else if (question?.multipleChoice || question?.inputType === 'multiple_choice') {
      // Multiple choice questions
      correctAnswer = question.correctAnswer;
      isCorrect = userAnswer === correctAnswer;
    } else {
      // Classic mode (numeric answer)
      correctAnswer = this.gameState.correctAnswer;
      isCorrect = userAnswer === correctAnswer;
    }
    
    const duration = this.gameState.questionStartTime 
      ? Math.round(performance.now() - this.gameState.questionStartTime) 
      : null;

    // Update counters
    if (isCorrect) {
      this.gameState.correctCount++;
      this.gameState.roundCorrect = (this.gameState.roundCorrect || 0) + 1;
    } else {
      this.gameState.wrongCount++;
      this.gameState.roundWrong = (this.gameState.roundWrong || 0) + 1;
    }

    this.gameState.roundPresented = (this.gameState.roundPresented || 0) + 1;

    // Save statistics
    if (duration !== null) {
      this.statistics.saveTiming(duration);
      this.statistics.saveHistory(question?.number || this.gameState.currentNumber, isCorrect, duration);
      this.gameState.roundTimings.push(duration);
    }

    // Adjust weights for adaptive difficulty (only for classic mode)
    if (this.gameState.usesWeightSystem()) {
      this.gameState.weights = this.weightSystem.adjustWeightsOnResult(
        this.gameState.weights,
        this.gameState.currentNumber,
        isCorrect
      );
      this.weightSystem.saveWeights(this.gameState.weights);
    }

    // Update focus targets if in focus mode
    if (this.gameState.mode === this.gameState.MODES.FOKUS && 
        this.gameState.focusTargets && 
        this.gameState.focusTargets[this.gameState.currentNumber] > 0 && 
        isCorrect) {
      this.gameState.focusTargets[this.gameState.currentNumber]--;
    }

    // Check for sequence completion
    if (this.gameState.isSequenceMode() && 
        this.gameState.seqIndex >= this.gameState.sequence.length && 
        !this.gameState.sequenceCompletedTime) {
      this.gameState.sequenceCompletedTime = Date.now();
    }

    return {
      isCorrect,
      duration,
      currentNumber: this.gameState.currentNumber,
      correctAnswer,
      question: this.gameState.currentQuestion,
      feedback: this.generateFeedback(isCorrect)
    };
  }

  /**
   * Generate feedback message for answer
   * @param {boolean} isCorrect - whether answer was correct
   * @returns {string} feedback message
   */
  generateFeedback(isCorrect) {
    if (isCorrect) {
      return '✅ Richtig';
    } else {
      return `❌ Falsch — ${this.gameState.currentNumber}² = ${this.gameState.correctAnswer}`;
    }
  }

  /**
   * Check if current mode/round is finished
   * @returns {boolean} true if finished
   */
  isModeFinished() {
    // Time-based finish
    if (this.isTimeUp()) return true;

    // Sequence-based finish
    if (this.gameState.isSequenceMode() && 
        this.gameState.seqIndex >= this.gameState.sequence.length) {
      return true;
    }

    // Focus mode finish
    if (this.gameState.mode === this.gameState.MODES.FOKUS && this.gameState.focusTargets) {
      const remaining = Object.values(this.gameState.focusTargets)
        .reduce((sum, count) => sum + (count > 0 ? count : 0), 0);
      return remaining === 0;
    }

    // Round limit finish
    if (this.gameState.mode === this.gameState.MODES.RANDOM && 
        this.gameState.roundLimit && 
        this.gameState.roundPresented >= this.gameState.roundLimit) {
      return true;
    }

    return false;
  }

  /**
   * Get current progress information
   * @returns {object} progress data
   */
  getProgress() {
    const config = this.gameState.getCurrentModeConfig();
    
    let progress = {
      mode: this.gameState.mode,
      modeName: config.name,
      isFinished: this.isModeFinished()
    };

    if (config.hasTimer && this.gameState.modeEndTime) {
      progress.remainingTime = this.getRemainingTime();
      progress.timeFormatted = `${progress.remainingTime}s`;
    }

    if (config.hasSequence) {
      progress.currentTask = Math.min(this.gameState.seqIndex, this.gameState.sequence.length);
      progress.totalTasks = this.gameState.sequence.length;
      progress.taskProgress = `${progress.currentTask}/${progress.totalTasks}`;
    }

    if (this.gameState.mode === this.gameState.MODES.FOKUS && this.gameState.focusTargets) {
      const remaining = Object.values(this.gameState.focusTargets)
        .reduce((sum, count) => sum + (count > 0 ? count : 0), 0);
      progress.remainingTargets = remaining;
      progress.targetsProgress = `Verbleibend: ${remaining}`;
    }

    if (this.gameState.mode === this.gameState.MODES.RANDOM && this.gameState.roundLimit) {
      progress.currentRound = this.gameState.roundPresented;
      progress.totalRounds = this.gameState.roundLimit;
      progress.roundProgress = `${progress.currentRound}/${progress.totalRounds}`;
    }

    return progress;
  }

  // ========================================
  // NEW GAME MODES (5. Klasse Gymnasium)
  // ========================================

  /**
   * Start Squareo mode (Square number identification)
   */
  startSquareoMode() {
    this.gameState.currentQuestion = this.squareGenerator ? 
      this.squareGenerator.generateSquareoQuestion() : 
      this.generateSquareoQuestion();
    this.gameState.expectingInput = false; // Will use buttons
  }

  /**
   * Start Find the Square mode (Multiple choice)
   */
  startFindSquareMode() {
    this.gameState.currentQuestion = this.generateFindSquareQuestion();
    this.gameState.expectingInput = false; // Will use buttons
  }

  /**
   * Start Divisibility Check mode
   */
  startDivisibilityMode() {
    this.gameState.currentQuestion = this.generateDivisibilityQuestion();
    this.gameState.expectingInput = false; // Will use buttons
  }

  /**
   * Start Find Divisibles mode (Multiple choice)
   */
  startFindDivisiblesMode() {
    this.gameState.currentQuestion = this.generateFindDivisiblesQuestion();
    this.gameState.expectingInput = false; // Will use buttons
  }

  /**
   * Start All Divisors mode
   */
  startAllDivisorsMode() {
    this.gameState.currentQuestion = this.generateAllDivisorsQuestion();
    this.gameState.expectingInput = true; // Will use number input for multiple answers
  }

  /**
   * Start Digit Sum mode
   */
  startDigitSumMode() {
    this.gameState.currentQuestion = this.generateDigitSumQuestion();
    this.gameState.expectingInput = true; // Will use number input
  }

  /**
   * Start Prime Check mode
   */
  startPrimeCheckMode() {
    this.gameState.currentQuestion = this.generatePrimeCheckQuestion();
    this.gameState.expectingInput = false; // Will use buttons
  }

  /**
   * Start Find Prime mode (Multiple choice)
   */
  startFindPrimeMode() {
    this.gameState.currentQuestion = this.generateFindPrimeQuestion();
    this.gameState.expectingInput = false; // Will use buttons
  }

  /**
   * Start Prime Between mode
   */
  startPrimeBetweenMode() {
    this.gameState.currentQuestion = this.generatePrimeBetweenQuestion();
    this.gameState.expectingInput = true; // Numeric input
  }

  /**
   * Generate Squareo question (Is it a square number?)
   * @returns {object} question object
   */
  generateSquareoQuestion() {
    // Mix of square and non-square numbers
    const squares = MathUtils.getSquares(25); // 1², 2², ..., 25²
    const nonSquares = [];
    
    // Generate some non-square numbers
    for (let i = 2; i <= 600; i++) {
      if (!MathUtils.isPerfectSquare(i)) {
        nonSquares.push(i);
      }
    }
    
    // 50/50 chance for square vs non-square
    const isSquare = Math.random() < 0.5;
    const number = isSquare 
      ? MathUtils.randomChoice(squares)
      : MathUtils.randomChoice(nonSquares.slice(0, 100)); // Limit to reasonable numbers
    
    return {
      type: 'squareo',
      number: number,
      isSquare: isSquare,
      correctAnswer: isSquare ? MathUtils.getSquareRoot(number) : false,
      question: `${number}`,
      subQuestion: 'Ist das eine Quadratzahl?',
      stage: 'check' // 'check' or 'root'
    };
  }

  /**
   * Generate Find the Square question (Multiple choice)
   * @returns {object} question object
   */
  generateFindSquareQuestion() {
    const squares = MathUtils.getSquares(20); // Smaller squares for easier recognition
    const correctAnswer = MathUtils.randomChoice(squares);
    
    // Generate 3 wrong answers (non-squares)
    const wrongAnswers = [];
    while (wrongAnswers.length < 3) {
      const candidate = MathUtils.randomInt(2, 400);
      if (!MathUtils.isPerfectSquare(candidate) && 
          !wrongAnswers.includes(candidate) && 
          candidate !== correctAnswer) {
        wrongAnswers.push(candidate);
      }
    }
    
    const options = MathUtils.shuffle([correctAnswer, ...wrongAnswers]);
    
    return {
      type: 'find_square',
      options: options,
      correctAnswer: correctAnswer,
      question: 'Welche Zahl ist eine Quadratzahl?',
      multipleChoice: true
    };
  }

  /**
   * Generate Divisibility Check question
   * @returns {object} question object
   */
  generateDivisibilityQuestion() {
    const divisors = [2, 3, 4, 5, 6, 7, 8, 9, 10]; // 5. Klasse level
    const divisor = MathUtils.randomChoice(divisors);
    
    // 50/50 chance for divisible vs not divisible
    const isDivisible = Math.random() < 0.5;
    
    let number;
    if (isDivisible) {
      // Generate a number divisible by divisor
      const multiplier = MathUtils.randomInt(2, 20);
      number = divisor * multiplier;
    } else {
      // Generate a number NOT divisible by divisor
      do {
        number = MathUtils.randomInt(10, 200);
      } while (MathUtils.isDivisible(number, divisor));
    }
    
    return {
      type: 'divisibility',
      number: number,
      divisor: divisor,
      correctAnswer: isDivisible,
      question: `Ist ${number} durch ${divisor} teilbar?`,
      yesNo: true
    };
  }

  /**
   * Generate Find Divisibles question (Multiple choice)
   * @returns {object} question object
   */
  generateFindDivisiblesQuestion() {
    const divisor = MathUtils.randomChoice([2, 3, 4, 5, 6, 8, 9, 10]);
    
    // Generate one correct answer
    const correctAnswer = divisor * MathUtils.randomInt(2, 15);
    
    // Generate 3 wrong answers
    const wrongAnswers = [];
    while (wrongAnswers.length < 3) {
      const candidate = MathUtils.randomInt(10, 150);
      if (!MathUtils.isDivisible(candidate, divisor) && 
          !wrongAnswers.includes(candidate) && 
          candidate !== correctAnswer) {
        wrongAnswers.push(candidate);
      }
    }
    
    const options = MathUtils.shuffle([correctAnswer, ...wrongAnswers]);
    
    return {
      type: 'find_divisibles',
      divisor: divisor,
      options: options,
      correctAnswer: correctAnswer,
      question: `Welche Zahl ist durch ${divisor} teilbar?`,
      multipleChoice: true
    };
  }

  /**
   * Generate Prime Check question
   * @returns {object} question object
   */
  generatePrimeCheckQuestion() {
    const primes = MathUtils.getPrimes(150); // Primes up to 150 as requested
    const nonPrimes = [];
    
    // Generate composite numbers (non-primes)
    for (let i = 4; i <= 150; i++) {
      if (!MathUtils.isPrime(i)) {
        nonPrimes.push(i);
      }
    }
    
    // 50/50 chance for prime vs composite
    const isPrime = Math.random() < 0.5;
    const number = isPrime 
      ? MathUtils.randomChoice(primes)
      : MathUtils.randomChoice(nonPrimes);
    
    return {
      type: 'prime_check',
      number: number,
      correctAnswer: isPrime,
      question: `Ist ${number} eine Primzahl?`,
      yesNo: true
    };
  }

  /**
   * Generate Find Prime question (Multiple choice)
   * @returns {object} question object
   */
  generateFindPrimeQuestion() {
    const primes = MathUtils.getPrimes(150); // Extended to 150 as requested
    const correctAnswer = MathUtils.randomChoice(primes.slice(1)); // Skip 2 for variety
    
    // Generate 3 wrong answers (composite numbers)
    const wrongAnswers = [];
    while (wrongAnswers.length < 3) {
      const candidate = MathUtils.randomInt(4, 150);
      if (!MathUtils.isPrime(candidate) && 
          !wrongAnswers.includes(candidate) && 
          candidate !== correctAnswer) {
        wrongAnswers.push(candidate);
      }
    }
    
    const options = MathUtils.shuffle([correctAnswer, ...wrongAnswers]);
    
    return {
      type: 'find_prime',
      options: options,
      correctAnswer: correctAnswer,
      question: 'Welche Zahl ist eine Primzahl?',
      multipleChoice: true
    };
  }

  /**
   * Generate Prime Between question
   * @returns {object} question object
   */
  generatePrimeBetweenQuestion() {
    // Use generator if available, fallback to inline
    if (this.primeGenerator && this.primeGenerator.generatePrimeBetweenQuestion) {
      return this.primeGenerator.generatePrimeBetweenQuestion();
    }
    
    // Fallback implementation
    const primes = MathUtils.getPrimes(150);
    const targetPrime = MathUtils.randomChoice(primes.slice(2, primes.length - 2)); // Not at edges
    
    // Find suitable bounds
    const prevPrime = primes[primes.indexOf(targetPrime) - 1];
    const nextPrime = primes[primes.indexOf(targetPrime) + 1];
    
    const lower = prevPrime + 1;
    const upper = nextPrime - 1;
    
    return {
      type: 'prime_between',
      question: `Welche Primzahl liegt zwischen ${lower} und ${upper}?`,
      correctAnswer: targetPrime,
      explanation: `${targetPrime} ist die einzige Primzahl zwischen ${lower} und ${upper}`,
      inputType: 'numeric'
    };
  }
  /**
   * Generate All Divisors question
   * @returns {object} question object
   */
  generateAllDivisorsQuestion() {
    // Choose numbers with interesting divisor patterns
    const candidates = [6, 8, 10, 12, 15, 16, 18, 20, 21, 24, 28, 30, 32, 36, 40, 42, 48, 50, 54, 56, 60, 63, 64, 70, 72, 75, 80, 84, 90, 96, 100];
    const number = MathUtils.randomChoice(candidates);
    const correctDivisors = MathUtils.getAllDivisors(number);
    
    return {
      type: 'all_divisors',
      text: `Gib alle Teiler von ${number} an (durch Komma getrennt):`,
      number: number,
      correctAnswer: correctDivisors,
      correctAnswerFormatted: correctDivisors.join(', '),
      inputType: 'text'
    };
  }

  /**
   * Generate Digit Sum question
   * @returns {object} question object
   */
  generateDigitSumQuestion() {
    // Generate various types of digit sum questions
    const questionTypes = ['calculate', 'divisible_by_3', 'divisible_by_9', 'find_with_sum'];
    const type = MathUtils.randomChoice(questionTypes);
    
    switch (type) {
      case 'calculate':
        const number = MathUtils.randomInt(100, 999);
        const digitSum = MathUtils.getDigitSum(number);
        return {
          type: 'digit_sum_calculate',
          text: `Berechne die Quersumme von ${number}:`,
          number: number,
          correctAnswer: digitSum,
          inputType: 'number'
        };
        
      case 'divisible_by_3':
        const num3 = MathUtils.randomInt(100, 999);
        const isDivisibleBy3 = MathUtils.isDivisibleBy3ByDigitSum(num3);
        return {
          type: 'digit_sum_div3',
          text: `Ist ${num3} durch 3 teilbar? (Verwende die Quersummenregel)`,
          number: num3,
          correctAnswer: isDivisibleBy3,
          explanation: `Quersumme: ${MathUtils.getDigitSum(num3)}, ${isDivisibleBy3 ? 'durch 3 teilbar' : 'nicht durch 3 teilbar'}`,
          inputType: 'yesno'
        };
        
      case 'divisible_by_9':
        const num9 = MathUtils.randomInt(100, 999);
        const isDivisibleBy9 = MathUtils.isDivisibleBy9ByDigitSum(num9);
        return {
          type: 'digit_sum_div9',
          text: `Ist ${num9} durch 9 teilbar? (Verwende die Quersummenregel)`,
          number: num9,
          correctAnswer: isDivisibleBy9,
          explanation: `Quersumme: ${MathUtils.getDigitSum(num9)}, ${isDivisibleBy9 ? 'durch 9 teilbar' : 'nicht durch 9 teilbar'}`,
          inputType: 'yesno'
        };
        
      case 'find_with_sum':
        const targetSum = MathUtils.randomInt(10, 20);
        const numbers = MathUtils.getNumbersWithDigitSum(targetSum, 100, 999, 4);
        const correctNumber = MathUtils.randomChoice(numbers);
        const options = MathUtils.shuffle([
          correctNumber,
          MathUtils.randomInt(100, 999),
          MathUtils.randomInt(100, 999),
          MathUtils.randomInt(100, 999)
        ]);
        
        return {
          type: 'digit_sum_find',
          text: `Welche Zahl hat die Quersumme ${targetSum}?`,
          targetSum: targetSum,
          correctAnswer: correctNumber,
          options: options,
          inputType: 'multiple_choice'
        };
    }
  }

  /**
   * Get end-of-mode summary
   * @returns {object} mode summary
   */
  getModeSummary() {
    const total = this.gameState.roundPresented || this.gameState.seqIndex;
    const correct = this.gameState.correctCount;
    const wrong = this.gameState.wrongCount;
    const timingStats = this.statistics.getTimingStats();
    
    return {
      mode: this.gameState.mode,
      modeName: this.gameState.getCurrentModeConfig().name,
      total,
      correct,
      wrong,
      accuracy: total > 0 ? MathUtils.percentage(correct, total) : 0,
      averageTime: timingStats.average,
      averageTimeFormatted: timingStats.averageFormatted || '—',
      duration: this.gameState.modeStart ? Date.now() - this.gameState.modeStart : null
    };
  }
}



// === ui/UIManager.js ===
// ui/UIManager.js - UI updates and DOM manipulation

class UIManager {
  constructor(gameState) {
    this.gameState = gameState;
    this.initializeElements();
  }

  /**
   * Initialize DOM element references
   */
  initializeElements() {
    this.elements = {
      question: document.getElementById('question'),
      answer: document.getElementById('answer'),
      submit: document.getElementById('submit'),
      feedback: document.getElementById('feedback'),
      correct: document.getElementById('correct'),
      wrong: document.getElementById('wrong'),
      modeTimer: document.getElementById('modeTimer'),
      taskCounter: document.getElementById('taskCounter'),
      timingInfo: document.getElementById('timingInfo'),
      statsContent: document.getElementById('statsContent'),
      modesContainer: document.getElementById('modesContainer'),
      
      // New elements for extended UI
      questionText: document.getElementById('questionText'),
      subQuestion: document.getElementById('subQuestion'),
      answerContainer: document.getElementById('answerContainer'),
      yesNoContainer: document.getElementById('yesNoContainer'),
      multipleChoiceContainer: document.getElementById('multipleChoiceContainer'),
      numberPadContainer: document.getElementById('numberPadContainer')
    };
  }

  /**
   * Render current question
   * @param {object} questionData - question data from game modes
   */
  renderQuestion(questionData) {
    if (!questionData) return;
    
    // Hide all answer containers first
    this.hideAllAnswerContainers();
    
    // Render based on question type and input type
    if (questionData.type === 'classic') {
      this.renderClassicQuestion(questionData);
    } else if (questionData.yesNo || questionData.inputType === 'yesno') {
      this.renderYesNoQuestion(questionData);
    } else if (questionData.multipleChoice || questionData.inputType === 'multiple_choice') {
      this.renderMultipleChoiceQuestion(questionData);
    } else if (questionData.inputType === 'numeric') {
      this.renderNumericQuestion(questionData);
    } else if (questionData.type === 'squareo') {
      this.renderSquareoQuestion(questionData);
    } else {
      // Fallback to classic
      this.renderClassicQuestion(questionData);
    }
    
    this.hideFeedback();
  }

  /**
   * Hide all answer input containers
   */
  hideAllAnswerContainers() {
    // Hide classic question format (with exponent)
    const classicQuestionEl = document.getElementById('classicQuestion');
    if (classicQuestionEl) {
      classicQuestionEl.style.display = 'none';
    }
    
    // Hide question text by default
    if (this.elements.questionText) {
      this.elements.questionText.style.display = 'none';
    }
    
    const containers = [
      this.elements.answerContainer,
      this.elements.yesNoContainer,
      this.elements.multipleChoiceContainer,
      this.elements.numberPadContainer
    ];
    
    containers.forEach(container => {
      if (container) {
        container.style.display = 'none';
      }
    });
  }

  /**
   * Render classic question (original quadrat mode)
   * @param {object} questionData - question data
   */
  renderClassicQuestion(questionData) {
    // Show classic question format with exponent
    const classicQuestionEl = document.getElementById('classicQuestion');
    if (classicQuestionEl) {
      classicQuestionEl.style.display = 'flex';
    }
    
    if (this.elements.questionText) {
      this.elements.questionText.textContent = questionData.question || '';
    }
    if (this.elements.question) {
      this.elements.question.textContent = questionData.number || questionData.question;
    }
    
    // Show number input
    if (this.elements.answerContainer) {
      this.elements.answerContainer.style.display = 'block';
    }
    if (this.elements.numberPadContainer) {
      this.elements.numberPadContainer.style.display = 'block';
    }
    
    if (this.elements.answer) {
      this.elements.answer.value = '';
      this.elements.answer.focus();
    }
  }

  /**
   * Render Yes/No question
   * @param {object} questionData - question data
   */
  renderYesNoQuestion(questionData) {
    if (this.elements.questionText) {
      this.elements.questionText.style.display = 'block';
      this.elements.questionText.textContent = questionData.question;
    }
    if (this.elements.question) {
      this.elements.question.textContent = questionData.number || '';
    }
    
    // Show Yes/No buttons
    if (this.elements.yesNoContainer) {
      this.elements.yesNoContainer.style.display = 'flex';
      this.createYesNoButtons();
    }
  }

    /**
   * Render Multiple Choice question
   * @param {object} questionData - question data
   */
  renderMultipleChoiceQuestion(questionData) {
    if (this.elements.questionText) {
      this.elements.questionText.style.display = 'block';
      this.elements.questionText.textContent = questionData.question;
    }
    
    // Show multiple choice container
    if (this.elements.multipleChoiceContainer) {
      this.elements.multipleChoiceContainer.style.display = 'flex';
      this.createMultipleChoiceButtons(questionData.options);
    }
  }

  /**
   * Render numeric question (without exponent display)
   * @param {object} questionData - question data
   */
  renderNumericQuestion(questionData) {
    if (this.elements.questionText) {
      this.elements.questionText.style.display = 'block';
      this.elements.questionText.textContent = questionData.question || questionData.text;
    }
    
    // Show number input (without classic exponent format)
    if (this.elements.answerContainer) {
      this.elements.answerContainer.style.display = 'block';
    }
    if (this.elements.numberPadContainer) {
      this.elements.numberPadContainer.style.display = 'block';
    }
    
    if (this.elements.answer) {
      this.elements.answer.value = '';
      this.elements.answer.focus();
    }
  }

  /**
   * Render Squareo question (two-stage question)
   * @param {object} questionData - question data
   */
  renderSquareoQuestion(questionData) {
    if (this.elements.question) {
      this.elements.question.textContent = questionData.number;
    }
    
    if (questionData.stage === 'check') {
      // Stage 1: Is it a square number?
      if (this.elements.questionText) {
        this.elements.questionText.style.display = 'block';
        this.elements.questionText.textContent = questionData.subQuestion;
      }
      
      if (this.elements.yesNoContainer) {
        this.elements.yesNoContainer.style.display = 'flex';
        this.createYesNoButtons();
      }
    } else if (questionData.stage === 'root') {
      // Stage 2: What's the square root?
      if (this.elements.questionText) {
        this.elements.questionText.style.display = 'block';
        this.elements.questionText.textContent = 'Welche Zahl zum Quadrat ergibt diese Zahl?';
      }
      
      if (this.elements.answerContainer) {
        this.elements.answerContainer.style.display = 'block';
      }
      if (this.elements.numberPadContainer) {
        this.elements.numberPadContainer.style.display = 'block';
      }
      
      if (this.elements.answer) {
        this.elements.answer.value = '';
        this.elements.answer.focus();
      }
    }
  }

  /**
   * Create Yes/No buttons
   */
  createYesNoButtons() {
    if (!this.elements.yesNoContainer) return;
    
    this.elements.yesNoContainer.innerHTML = `
      <button class="yes-no-btn yes-btn" data-answer="true">
        ✅ JA
      </button>
      <button class="yes-no-btn no-btn" data-answer="false">
        ❌ NEIN
      </button>
    `;
    
    // Add event listeners
    this.elements.yesNoContainer.querySelectorAll('.yes-no-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const answer = e.target.dataset.answer === 'true';
        this.handleYesNoAnswer(answer);
      });
    });
  }

  /**
   * Create Multiple Choice buttons
   * @param {Array} options - array of options
   */
  createMultipleChoiceButtons(options) {
    if (!this.elements.multipleChoiceContainer || !options) return;
    
    this.elements.multipleChoiceContainer.innerHTML = options.map(option => 
      `<button class="mc-btn" data-answer="${option}">${option}</button>`
    ).join('');
    
    // Add event listeners
    this.elements.multipleChoiceContainer.querySelectorAll('.mc-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const answer = parseInt(e.target.dataset.answer);
        this.handleMultipleChoiceAnswer(answer);
      });
    });
  }

  /**
   * Handle Yes/No answer
   * @param {boolean} answer - true for Yes, false for No
   */
  handleYesNoAnswer(answer) {
    // Trigger the same flow as submit button
    window.dispatchEvent(new CustomEvent('yesNoAnswer', { detail: { answer } }));
  }

  /**
   * Handle Multiple Choice answer
   * @param {number} answer - selected answer
   */
  handleMultipleChoiceAnswer(answer) {
    // Trigger the same flow as submit button
    window.dispatchEvent(new CustomEvent('multipleChoiceAnswer', { detail: { answer } }));
  }

  /**
   * Show feedback message
   * @param {string} message - feedback message
   * @param {boolean} isCorrect - whether answer was correct
   */
  showFeedback(message, isCorrect) {
    this.elements.feedback.style.display = 'flex';
    this.elements.feedback.className = isCorrect ? 'feedback ok' : 'feedback err';
    this.elements.feedback.textContent = message;
  }

  /**
   * Hide feedback message
   */
  hideFeedback() {
    this.elements.feedback.style.display = 'none';
  }

  /**
   * Update score counters
   * @param {number} correct - correct count
   * @param {number} wrong - wrong count
   */
  updateCounters(correct, wrong) {
    this.elements.correct.textContent = correct;
    this.elements.wrong.textContent = wrong;
  }

  /**
   * Update mode timer display
   * @param {number|null} remainingSeconds - remaining time in seconds, null to hide
   */
  updateModeTimer(remainingSeconds) {
    if (remainingSeconds === null) {
      this.elements.modeTimer.textContent = '—';
    } else if (remainingSeconds <= 0) {
      this.elements.modeTimer.textContent = 'Zeit abgelaufen';
    } else {
      this.elements.modeTimer.textContent = `Verbleibende Zeit: ${remainingSeconds}s`;
    }
  }

  /**
   * Update task counter display
   * @param {object} progress - progress data from game modes
   */
  updateTaskCounter(progress) {
    if (progress.taskProgress) {
      this.elements.taskCounter.textContent = `Aufgabe ${progress.taskProgress}`;
    } else if (progress.targetsProgress) {
      this.elements.taskCounter.textContent = progress.targetsProgress;
    } else if (progress.roundProgress) {
      this.elements.taskCounter.textContent = progress.roundProgress;
    } else {
      this.elements.taskCounter.textContent = '—';
    }
  }

  /**
   * Update timing information display
   * @param {object} timingStats - timing statistics
   */
  updateTimingInfo(timingStats) {
    const lastTime = timingStats.lastFormatted || '—';
    const avgTime = timingStats.averageFormatted || '—';
    this.elements.timingInfo.textContent = `Letzte Antwortzeit: ${lastTime}   Durchschnitt: ${avgTime}`;
  }

  /**
   * Build mode selection pills
   * @param {object} modes - available modes configuration
   * @param {function} onModeSelect - callback when mode is selected
   */
  buildModePills(modes, onModeSelect) {
    this.elements.modesContainer.innerHTML = '';
    
    for (const mode of modes) {
      const pill = document.createElement('div');
      pill.className = 'pill';
      pill.id = `pill-${mode.id}`;
      pill.textContent = mode.label;
      
      pill.addEventListener('click', () => {
        this.setActivePill(mode.id);
        onModeSelect(mode.id, mode.options);
      });
      
      this.elements.modesContainer.appendChild(pill);
    }
  }

  /**
   * Build categorized mode selection pills for overlay
   * @param {Array} categories - array of category objects with modes
   * @param {function} onModeSelect - callback when mode is selected
   */
  buildCategorizedModePills(categories, onModeSelect) {
    // Keep the original simple pill layout for header
    // But store categorized info for overlay display
    this.modeCategories = categories;
    this.onModeSelect = onModeSelect;
    
    // Build simplified header pills (just first category for now)
    const headerModes = categories[0]?.modes || [];
    this.buildModePills(headerModes, onModeSelect);
  }

  /**
   * Set active mode pill
   * @param {string} modeId - mode ID
   */
  setActivePill(modeId) {
    // Remove active class from all pills
    document.querySelectorAll('.pill').forEach(pill => {
      pill.classList.remove('active');
    });
    
    // Add active class to selected pill
    const activePill = document.getElementById(`pill-${modeId}`);
    if (activePill) {
      activePill.classList.add('active');
    }
  }

  /**
   * Clear active pills
   */
  clearActivePills() {
    document.querySelectorAll('.pill').forEach(pill => {
      pill.classList.remove('active');
    });
  }

  /**
   * Render statistics panel
   * @param {object} stats - statistics data
   * @param {function} onResetWeights - callback for reset weights button
   */
  renderStatsPanel(stats, onResetWeights) {
    const { highscores, weights, session } = stats;
    
    let html = '';
    
    // Highscores section
    if (highscores) {
      html += '<div class="stats-section">';
      html += '<h3>Highscores</h3>';
      
      if (highscores.sixtyUp && highscores.sixtyUp.length > 0) {
        html += `<div class="small"><strong>60s aufwärts:</strong> ${this.formatHighscores(highscores.sixtyUp)}</div>`;
      }
      
      if (highscores.sixtyDown && highscores.sixtyDown.length > 0) {
        html += `<div class="small"><strong>60s abwärts:</strong> ${this.formatHighscores(highscores.sixtyDown)}</div>`;
      }
      
      if (highscores.random && highscores.random.length > 0) {
        html += `<div class="small"><strong>Zufällig:</strong> ${this.formatHighscores(highscores.random)}</div>`;
      }
      
      html += '</div>';
    }
    
    // Session statistics
    if (session) {
      html += '<div class="stats-section">';
      html += '<h3>Session</h3>';
      html += `<div class="small"><strong>Gesamt:</strong> ${session.totalAttempts} Versuche</div>`;
      html += `<div class="small"><strong>Genauigkeit:</strong> ${session.overallAccuracy}%</div>`;
      html += `<div class="small"><strong>Durchschnittszeit:</strong> ${session.averageTimeFormatted}</div>`;
      html += '</div>';
    }
    
    // Weights section
    html += '<div class="stats-section">';
    html += '<h3>Gewichtungssystem</h3>';
    
    if (weights && weights.formatted !== '—') {
      html += `<div class="small"><strong>Gewichte:</strong> ${weights.formatted}</div>`;
      html += `<div class="small"><strong>Bereich:</strong> ${weights.min} - ${weights.max} (Ø ${weights.average})</div>`;
    } else {
      html += '<div class="small">Keine Gewichtsdaten verfügbar</div>';
    }
    
    html += '<div style="margin-top:8px">';
    html += '<button id="resetWeightsBtn" class="btn">Gewichte zurücksetzen</button>';
    html += '</div>';
    html += '</div>';
    
    this.elements.statsContent.innerHTML = html;
    
    // Attach reset button event
    const resetBtn = document.getElementById('resetWeightsBtn');
    if (resetBtn && onResetWeights) {
      resetBtn.addEventListener('click', onResetWeights);
    }
  }

  /**
   * Format highscores for display
   * @param {array} highscores - highscore array
   * @returns {string} formatted highscore string
   */
  formatHighscores(highscores) {
    if (!highscores || highscores.length === 0) return '—';
    
    return highscores
      .slice(0, 5) // Show top 5
      .map((score, index) => {
        if (score.score !== undefined) {
          return `${index + 1}. ${score.score}`;
        } else if (score.correct !== undefined) {
          return `${index + 1}. ${score.correct}/${score.total}`;
        } else {
          return `${index + 1}. ${JSON.stringify(score)}`;
        }
      })
      .join(', ');
  }

  /**
   * Show mode end summary
   * @param {object} summary - mode summary data
   * @param {function} onContinue - callback for continue action
   */
  showModeEndSummary(summary, onContinue) {
    let message = `${summary.modeName} beendet\n\n`;
    message += `Beantwortet: ${summary.total}\n`;
    message += `Richtig: ${summary.correct}\n`;
    message += `Falsch: ${summary.wrong}\n`;
    message += `Genauigkeit: ${summary.accuracy}%\n`;
    message += `Durchschnittszeit: ${summary.averageTimeFormatted}`;
    
    if (summary.duration) {
      const durationSec = Math.round(summary.duration / 1000);
      message += `\nGesamtdauer: ${durationSec}s`;
    }
    
    alert(message);
    
    if (onContinue) {
      onContinue();
    }
  }

  /**
   * Show error message
   * @param {string} message - error message
   */
  showError(message) {
    alert('Fehler: ' + message);
  }

  /**
   * Show confirmation dialog
   * @param {string} message - confirmation message
   * @returns {boolean} user confirmation
   */
  showConfirmation(message) {
    return confirm(message);
  }

  /**
   * Get current answer input value
   * @returns {number|null} parsed answer or null if invalid
   */
  getCurrentAnswer() {
    const value = this.elements.answer.value.trim();
    const parsed = parseInt(value);
    return isNaN(parsed) ? null : parsed;
  }

  /**
   * Clear answer input
   */
  clearAnswer() {
    this.elements.answer.value = '';
  }

  /**
   * Focus answer input
   */
  focusAnswer() {
    this.elements.answer.focus();
  }

  /**
   * Add event listener to element
   * @param {string} elementKey - key in this.elements
   * @param {string} event - event type
   * @param {function} handler - event handler
   */
  addEventListener(elementKey, event, handler) {
    if (this.elements[elementKey]) {
      this.elements[elementKey].addEventListener(event, handler);
    }
  }

  /**
   * Update all UI elements based on current game state
   * @param {object} data - complete UI update data
   */
  updateAll(data) {
    if (data.question) {
      this.renderQuestion(data.question);
    }
    
    if (data.feedback) {
      this.showFeedback(data.feedback.message, data.feedback.isCorrect);
    }
    
    if (data.counters) {
      this.updateCounters(data.counters.correct, data.counters.wrong);
    }
    
    if (data.timer !== undefined) {
      this.updateModeTimer(data.timer);
    }
    
    if (data.progress) {
      this.updateTaskCounter(data.progress);
    }
    
    if (data.timing) {
      this.updateTimingInfo(data.timing);
    }
    
    if (data.stats) {
      this.renderStatsPanel(data.stats, data.onResetWeights);
    }
  }
}



// === ui/FeedbackSystem.js ===
// ui/FeedbackSystem.js - Enhanced player feedback and notifications

class FeedbackSystem {
  constructor(uiManager) {
    this.uiManager = uiManager;
    this.feedbackQueue = [];
    this.achievementSystem = new AchievementSystem();
    this.progressTracker = new ProgressTracker();
  }

  /**
   * Show feedback for an answer
   * @param {object} result - answer result data
   */
  showAnswerFeedback(result) {
    const { isCorrect, duration, currentNumber, correctAnswer, question } = result;
    
    // Generate appropriate feedback message
    let message;
    if (isCorrect) {
      message = '✅ Richtig';
      // Show solution for correct answers too
      if (question?.explanation) {
        message += ` — ${question.explanation}`;
      } else if (this.getSolutionDisplay(result)) {
        message += ` — ${this.getSolutionDisplay(result)}`;
      }
    } else {
      message = '❌ Falsch';
      // Show correct solution for wrong answers
      if (question?.explanation) {
        message += ` — ${question.explanation}`;
      } else if (this.getSolutionDisplay(result)) {
        message += ` — ${this.getSolutionDisplay(result)}`;
      } else {
        // Fallback for classic mode
        message += ` — ${currentNumber}² = ${correctAnswer}`;
      }
    }
    
    // Add timing feedback for correct answers
    if (isCorrect && duration) {
      const timingFeedback = this.getTimingFeedback(duration);
      if (timingFeedback) {
        message += ` ${timingFeedback}`;
      }
    }
    
    this.uiManager.showFeedback(message, isCorrect);
    
    // Check for achievements
    this.checkAchievements(result);
    
    // Show progress notifications
    this.showProgressNotifications(result);
  }

  /**
   * Generate solution display based on question type
   * @param {object} result - answer result data
   * @returns {string|null} solution display or null
   */
  getSolutionDisplay(result) {
    const { question, correctAnswer, currentNumber } = result;
    
    if (!question?.type) {
      return null; // Classic mode - handled elsewhere
    }
    
    switch (question.type) {
      case 'squareo':
        if (question.stage === 'check') {
          return `${question.number} ist ${question.isSquare ? 'eine' : 'keine'} Quadratzahl`;
        } else if (question.stage === 'root') {
          return `√${question.number} = ${correctAnswer}`;
        }
        break;
        
      case 'find_square':
        return `${correctAnswer} ist eine Quadratzahl`;
        
      case 'prime_check':
      case 'find_prime':
        return `${correctAnswer} ist eine Primzahl`;
        
      case 'prime_between':
        return `${correctAnswer} ist die Primzahl zwischen ${question.bounds?.lower || 'X'} und ${question.bounds?.upper || 'Y'}`;
        
      case 'divisibility':
        return question.explanation || `Teilbarkeit: ${question.dividend} ${question.correctAnswer ? '÷' : '∤'} ${question.divisor}`;
        
      case 'find_divisibles':
        return `${correctAnswer} ist durch ${question.divisor} teilbar`;
        
      case 'all_divisors':
        return `Alle Teiler von ${question.number}: ${correctAnswer.join(', ')}`;
        
      case 'digit_sum_calculate':
      case 'digit_sum_div3':
      case 'digit_sum_div9':
      case 'digit_sum_find':
        return question.explanation || `Quersumme: ${correctAnswer}`;
        
      default:
        return null;
    }
    
    return null;
  }

  /**
   * Get timing-based feedback
   * @param {number} duration - time taken in milliseconds
   * @returns {string|null} timing feedback or null
   */
  getTimingFeedback(duration) {
    if (duration < 1000) {
      return '🚀 Blitzschnell!';
    } else if (duration < 2000) {
      return '⚡ Sehr schnell!';
    } else if (duration < 3000) {
      return '👍 Gut!';
    } else if (duration > 10000) {
      return '🐌 Zeit lassen ist auch okay!';
    }
    return null;
  }

  /**
   * Check and display achievements
   * @param {object} result - answer result data
   */
  checkAchievements(result) {
    const achievements = this.achievementSystem.checkAchievements(result);
    
    for (const achievement of achievements) {
      this.showAchievement(achievement);
    }
  }

  /**
   * Show achievement notification
   * @param {object} achievement - achievement data
   */
  showAchievement(achievement) {
    // Create achievement notification element
    const notification = document.createElement('div');
    notification.className = 'achievement-notification';
    notification.innerHTML = `
      <div class="achievement-icon">${achievement.icon}</div>
      <div class="achievement-text">
        <div class="achievement-title">${achievement.title}</div>
        <div class="achievement-description">${achievement.description}</div>
      </div>
    `;
    
    // Add to page and animate
    document.body.appendChild(notification);
    
    // Remove after animation
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 3000);
  }

  /**
   * Show progress notifications
   * @param {object} result - answer result data
   */
  showProgressNotifications(result) {
    const progress = this.progressTracker.updateProgress(result);
    
    if (progress.milestone) {
      this.showMilestone(progress.milestone);
    }
    
    if (progress.streak) {
      this.showStreak(progress.streak);
    }
  }

  /**
   * Show milestone notification
   * @param {object} milestone - milestone data
   */
  showMilestone(milestone) {
    this.showNotification({
      type: 'milestone',
      icon: '🎯',
      title: milestone.title,
      message: milestone.message,
      duration: 2000
    });
  }

  /**
   * Show streak notification
   * @param {object} streak - streak data
   */
  showStreak(streak) {
    if (streak.count >= 5) {
      this.showNotification({
        type: 'streak',
        icon: '🔥',
        title: `${streak.count}er Serie!`,
        message: 'Du bist auf Feuer!',
        duration: 1500
      });
    }
  }

  /**
   * Show generic notification
   * @param {object} notification - notification data
   */
  showNotification(notification) {
    const element = document.createElement('div');
    element.className = `notification notification-${notification.type}`;
    element.innerHTML = `
      <span class="notification-icon">${notification.icon}</span>
      <div class="notification-content">
        <div class="notification-title">${notification.title}</div>
        ${notification.message ? `<div class="notification-message">${notification.message}</div>` : ''}
      </div>
    `;
    
    // Position notification
    element.style.position = 'fixed';
    element.style.top = '20px';
    element.style.right = '20px';
    element.style.zIndex = '1000';
    element.style.padding = '12px';
    element.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
    element.style.color = 'white';
    element.style.borderRadius = '8px';
    element.style.fontSize = '14px';
    element.style.maxWidth = '300px';
    element.style.transform = 'translateX(100%)';
    element.style.transition = 'transform 0.3s ease';
    
    document.body.appendChild(element);
    
    // Animate in
    setTimeout(() => {
      element.style.transform = 'translateX(0)';
    }, 100);
    
    // Animate out and remove
    setTimeout(() => {
      element.style.transform = 'translateX(100%)';
      setTimeout(() => {
        if (element.parentNode) {
          element.parentNode.removeChild(element);
        }
      }, 300);
    }, notification.duration || 2000);
  }

  /**
   * Show encouraging message based on performance
   * @param {object} performance - performance data
   */
  showEncouragement(performance) {
    const messages = this.getEncouragementMessages(performance);
    
    if (messages.length > 0) {
      const message = messages[Math.floor(Math.random() * messages.length)];
      this.showNotification({
        type: 'encouragement',
        icon: '💪',
        title: 'Motivation',
        message: message,
        duration: 2500
      });
    }
  }

  /**
   * Get encouragement messages based on performance
   * @param {object} performance - performance data
   * @returns {string[]} array of encouragement messages
   */
  getEncouragementMessages(performance) {
    const messages = [];
    
    if (performance.accuracy < 50) {
      messages.push(
        'Übung macht den Meister!',
        'Nicht aufgeben - du wirst besser!',
        'Jeder Fehler ist ein Lernschritt!'
      );
    } else if (performance.accuracy < 70) {
      messages.push(
        'Du machst Fortschritte!',
        'Weiter so, du bist auf dem richtigen Weg!',
        'Konzentration zahlt sich aus!'
      );
    } else if (performance.accuracy >= 90) {
      messages.push(
        'Fantastische Leistung!',
        'Du beherrschst das Einmaleins!',
        'Perfekte Genauigkeit - beeindruckend!'
      );
    }
    
    if (performance.averageTime && performance.averageTime < 2000) {
      messages.push(
        'Blitzschnelle Reflexe!',
        'Geschwindigkeit und Genauigkeit - perfekt!'
      );
    }
    
    return messages;
  }

  /**
   * Show difficulty adjustment feedback
   * @param {string} direction - 'easier' or 'harder'
   * @param {number} number - the number being adjusted
   */
  showDifficultyAdjustment(direction, number) {
    const icon = direction === 'easier' ? '📉' : '📈';
    const message = direction === 'easier' 
      ? `${number}² wird öfter geübt`
      : `${number}² wird seltener gefragt`;
    
    this.showNotification({
      type: 'difficulty',
      icon: icon,
      title: 'Schwierigkeit angepasst',
      message: message,
      duration: 1500
    });
  }
}

/**
 * Achievement system for tracking player accomplishments
 */
class AchievementSystem {
  constructor() {
    this.achievements = this.initializeAchievements();
    this.unlockedAchievements = this.loadUnlockedAchievements();
  }

  /**
   * Initialize achievement definitions
   * @returns {object} achievement definitions
   */
  initializeAchievements() {
    return {
      FIRST_CORRECT: {
        id: 'first_correct',
        title: 'Erster Treffer!',
        description: 'Erste richtige Antwort',
        icon: '🎯',
        condition: (stats) => stats.totalCorrect >= 1
      },
      SPEED_DEMON: {
        id: 'speed_demon',
        title: 'Geschwindigkeitsdämon',
        description: 'Antwort in unter 1 Sekunde',
        icon: '⚡',
        condition: (stats) => stats.lastDuration < 1000
      },
      PERFECTIONIST: {
        id: 'perfectionist',
        title: 'Perfektionist',
        description: '10 richtige Antworten in Folge',
        icon: '💎',
        condition: (stats) => stats.currentStreak >= 10
      },
      HUNDRED_CLUB: {
        id: 'hundred_club',
        title: '100er Club',
        description: '100 richtige Antworten insgesamt',
        icon: '💯',
        condition: (stats) => stats.totalCorrect >= 100
      },
      MARATHON_RUNNER: {
        id: 'marathon_runner',
        title: 'Marathon-Läufer',
        description: '1000 Aufgaben bearbeitet',
        icon: '🏃',
        condition: (stats) => stats.totalAttempts >= 1000
      }
    };
  }

  /**
   * Load unlocked achievements from storage
   * @returns {Set} set of unlocked achievement IDs
   */
  loadUnlockedAchievements() {
    const unlocked = Storage.loadJSON('achievements_unlocked', []);
    return new Set(unlocked);
  }

  /**
   * Save unlocked achievements to storage
   */
  saveUnlockedAchievements() {
    Storage.saveJSON('achievements_unlocked', Array.from(this.unlockedAchievements));
  }

  /**
   * Check for new achievements
   * @param {object} result - current result data
   * @returns {array} newly unlocked achievements
   */
  checkAchievements(result) {
    const stats = this.calculateStats(result);
    const newAchievements = [];

    for (const achievement of Object.values(this.achievements)) {
      if (!this.unlockedAchievements.has(achievement.id) && achievement.condition(stats)) {
        this.unlockedAchievements.add(achievement.id);
        newAchievements.push(achievement);
      }
    }

    if (newAchievements.length > 0) {
      this.saveUnlockedAchievements();
    }

    return newAchievements;
  }

  /**
   * Calculate current statistics for achievement checking
   * @param {object} result - current result data
   * @returns {object} calculated statistics
   */
  calculateStats(result) {
    // This would typically get data from Statistics class
    // For now, simplified version
    return {
      totalCorrect: result.totalCorrect || 0,
      totalAttempts: result.totalAttempts || 0,
      currentStreak: result.currentStreak || 0,
      lastDuration: result.duration || Infinity
    };
  }
}

/**
 * Progress tracking for motivation
 */
class ProgressTracker {
  constructor() {
    this.currentStreak = 0;
    this.longestStreak = Storage.loadJSON('longest_streak', 0);
  }

  /**
   * Update progress based on result
   * @param {object} result - answer result
   * @returns {object} progress update
   */
  updateProgress(result) {
    const update = {
      milestone: null,
      streak: null
    };

    if (result.isCorrect) {
      this.currentStreak++;
      
      // Check for streak milestones
      if (this.currentStreak > this.longestStreak) {
        this.longestStreak = this.currentStreak;
        Storage.saveJSON('longest_streak', this.longestStreak);
        
        if (this.currentStreak >= 5) {
          update.streak = { count: this.currentStreak };
        }
      }
    } else {
      this.currentStreak = 0;
    }

    return update;
  }
}



// === ui/NumberPad.js ===
// ui/NumberPad.js - Custom number pad for mobile input

class NumberPad {
  constructor(onInput, onSubmit, onDelete) {
    this.onInput = onInput;
    this.onSubmit = onSubmit;
    this.onDelete = onDelete;
    this.currentValue = '';
    this.maxDigits = 4; // Maximal 4 Ziffern für Quadratzahlen (bis 625)
    
    this.createNumberPad();
    this.setupEventListeners();
  }

  /**
   * Create the number pad HTML structure
   */
  createNumberPad() {
    const numberPadContainer = document.createElement('div');
    numberPadContainer.id = 'numberPad';
    numberPadContainer.className = 'number-pad';
    
    numberPadContainer.innerHTML = `
      <div class="number-pad-grid">
        <button class="num-btn" data-number="1">1</button>
        <button class="num-btn" data-number="2">2</button>
        <button class="num-btn" data-number="3">3</button>
        <button class="num-btn" data-number="4">4</button>
        <button class="num-btn" data-number="5">5</button>
        <button class="num-btn" data-number="6">6</button>
        <button class="num-btn" data-number="7">7</button>
        <button class="num-btn" data-number="8">8</button>
        <button class="num-btn" data-number="9">9</button>
        <button class="num-btn delete-btn" data-action="delete">⌫</button>
        <button class="num-btn" data-number="0">0</button>
        <button class="num-btn comma-btn" data-special=",">,</button>
        <button class="num-btn submit-btn" data-action="submit">✓</button>
      </div>
    `;
    
    // Insert after the main input area
    const inputArea = document.querySelector('.input-area');
    if (inputArea) {
      inputArea.appendChild(numberPadContainer);
    } else {
      document.body.appendChild(numberPadContainer);
    }
  }

  /**
   * Setup event listeners for number pad
   */
  setupEventListeners() {
    const numberPad = document.getElementById('numberPad');
    if (!numberPad) return;

    numberPad.addEventListener('click', (e) => {
      e.preventDefault();
      const button = e.target.closest('.num-btn');
      if (!button) return;

      // Add visual feedback
      this.animateButton(button);

      const number = button.dataset.number;
      const action = button.dataset.action;
      const special = button.dataset.special;

      if (number !== undefined) {
        this.addDigit(number);
      } else if (special !== undefined) {
        this.addSpecialChar(special);
      } else if (action === 'delete') {
        this.deleteDigit();
      } else if (action === 'submit') {
        this.submit();
      }
    });

    // Prevent touch scrolling on number pad
    numberPad.addEventListener('touchstart', (e) => {
      e.preventDefault();
    }, { passive: false });

    numberPad.addEventListener('touchmove', (e) => {
      e.preventDefault();
    }, { passive: false });
  }

  /**
   * Add a digit to current value
   * @param {string} digit - digit to add
   */
  addDigit(digit) {
    if (this.currentValue.length >= this.maxDigits) return;
    
    this.currentValue += digit;
    this.updateDisplay();
    
    if (this.onInput) {
      this.onInput(this.currentValue);
    }
  }

  /**
   * Add special character (comma, space, etc.)
   * @param {string} char - special character to add
   */
  addSpecialChar(char) {
    // For comma-separated input, allow longer values
    if (char === ',' && this.currentValue.length < 50) {
      // Don't add comma if last character is already comma or if string is empty
      if (this.currentValue.length > 0 && !this.currentValue.endsWith(',')) {
        this.currentValue += char;
        this.updateDisplay();
        
        if (this.onInput) {
          this.onInput(this.currentValue);
        }
      }
    }
  }

  /**
   * Delete last digit
   */
  deleteDigit() {
    this.currentValue = this.currentValue.slice(0, -1);
    this.updateDisplay();
    
    if (this.onInput) {
      this.onInput(this.currentValue);
    }
  }

  /**
   * Submit current value
   */
  submit() {
    if (this.currentValue === '') return;
    
    // Check if this is a comma-separated input or a single number
    let value;
    if (this.currentValue.includes(',')) {
      // Keep as string for comma-separated values (like divisors)
      value = this.currentValue;
    } else {
      // Parse as number for single numeric values
      value = parseInt(this.currentValue);
    }
    
    console.log('NumberPad submit:', this.currentValue, '→', value, 'callback exists:', !!this.onSubmit);
    
    if (this.onSubmit) {
      this.onSubmit(value);
    } else {
      console.warn('NumberPad: No onSubmit callback set!');
    }
  }

  /**
   * Clear current value
   */
  clear() {
    this.currentValue = '';
    this.updateDisplay();
    
    if (this.onInput) {
      this.onInput(this.currentValue);
    }
  }

  /**
   * Update display with current value
   */
  updateDisplay() {
    const inputElement = document.getElementById('answer');
    if (inputElement) {
      inputElement.value = this.currentValue;
      
      // Also update any other relevant display elements
      const questionElement = document.getElementById('question');
      if (questionElement && this.currentValue) {
        // Visual feedback - show entered value
        inputElement.style.color = '#333';
        inputElement.style.fontWeight = 'bold';
      }
    }
    
    // Debug: Log to console for troubleshooting
    console.log('NumberPad Display Update:', this.currentValue);
  }

  /**
   * Animate button press
   * @param {HTMLElement} button - button element
   */
  animateButton(button) {
    button.classList.add('pressed');
    setTimeout(() => {
      button.classList.remove('pressed');
    }, 150);
  }

  /**
   * Enable number pad
   */
  enable() {
    const numberPad = document.getElementById('numberPad');
    if (numberPad) {
      numberPad.style.display = 'block';
    }
  }

  /**
   * Disable number pad
   */
  disable() {
    const numberPad = document.getElementById('numberPad');
    if (numberPad) {
      numberPad.style.display = 'none';
    }
  }

  /**
   * Set current value programmatically
   * @param {string} value - value to set
   */
  setValue(value) {
    this.currentValue = String(value).slice(0, this.maxDigits);
    this.updateDisplay();
  }

  /**
   * Get current value
   * @returns {string} current value
   */
  getValue() {
    return this.currentValue;
  }

  /**
   * Get current value as number or string (smart processing like submit())
   * @returns {number|string|null} processed value matching submit() logic
   */
  getValueAsNumber() {
    if (this.currentValue === '') return null;
    
    // Use same logic as submit() method for consistency
    if (this.currentValue.includes(',')) {
      // Keep as string for comma-separated values (like divisors)
      return this.currentValue;
    } else {
      // Parse as number for single numeric values
      const value = parseInt(this.currentValue);
      return isNaN(value) ? null : value;
    }
  }

  /**
   * Update button states based on context
   * @param {object} context - context information
   */
  updateButtonStates(context = {}) {
    const submitBtn = document.querySelector('[data-action="submit"]');
    const deleteBtn = document.querySelector('[data-action="delete"]');
    
    if (submitBtn) {
      submitBtn.disabled = this.currentValue === '';
      submitBtn.classList.toggle('disabled', this.currentValue === '');
    }
    
    if (deleteBtn) {
      deleteBtn.disabled = this.currentValue === '';
      deleteBtn.classList.toggle('disabled', this.currentValue === '');
    }
  }

  /**
   * Destroy number pad
   */
  destroy() {
    const numberPad = document.getElementById('numberPad');
    if (numberPad) {
      numberPad.remove();
    }
  }
}



// === ui/OverlayManager.js ===
// ui/OverlayManager.js - Mobile-optimized overlay system

class OverlayManager {
  constructor() {
    this.currentOverlay = null;
    this.overlayHistory = [];
    this.createOverlayContainer();
  }

  /**
   * Create overlay container
   */
  createOverlayContainer() {
    const container = document.createElement('div');
    container.id = 'overlayContainer';
    container.className = 'overlay-container';
    container.style.display = 'none'; // Force hidden initially
    container.innerHTML = `
      <div class="overlay-backdrop"></div>
      <div class="overlay-content"></div>
    `;
    document.body.appendChild(container);

    // Handle backdrop clicks
    container.querySelector('.overlay-backdrop').addEventListener('click', () => {
      this.closeOverlay();
    });

    // EMERGENCY: Add swipe-down to close on mobile
    let startY = 0;
    container.addEventListener('touchstart', (e) => {
      startY = e.touches[0].clientY;
    });
    
    container.addEventListener('touchend', (e) => {
      const endY = e.changedTouches[0].clientY;
      if (endY - startY > 100) { // Swipe down 100px = close
        this.closeOverlay();
      }
    });

    // Prevent scrolling when overlay is open
    container.addEventListener('touchmove', (e) => {
      e.preventDefault();
    }, { passive: false });
  }

  /**
   * Show overlay with content
   * @param {string} type - overlay type
   * @param {object} data - data for overlay content
   * @param {object} options - overlay options
   */
  showOverlay(type, data = {}, options = {}) {
    const container = document.getElementById('overlayContainer');
    const content = container.querySelector('.overlay-content');
    
    // Store previous overlay if any
    if (this.currentOverlay) {
      this.overlayHistory.push(this.currentOverlay);
    }
    
    this.currentOverlay = { type, data, options };
    
    // Generate content based on type
    switch (type) {
      case 'modes':
        content.innerHTML = this.generateModesOverlay(data);
        break;
      case 'stats':
        content.innerHTML = this.generateStatsOverlay(data);
        break;
      case 'settings':
        content.innerHTML = this.generateSettingsOverlay(data);
        break;
      case 'fokus':
        content.innerHTML = this.generateFokusOverlay(data);
        break;
      default:
        content.innerHTML = `<div class="error">Unknown overlay type: ${type}</div>`;
    }
    
    // Show overlay
    container.style.display = 'block';
    document.body.classList.add('overlay-open');
    
    // Trigger reflow for animation
    container.offsetHeight;
    container.classList.add('active');
    
    // Setup overlay-specific event listeners
    this.setupOverlayEventListeners(type, data);
  }

  /**
   * Close overlay
   */
  closeOverlay() {
    const container = document.getElementById('overlayContainer');
    if (container) {
      container.classList.remove('active');
      
      setTimeout(() => {
        container.style.display = 'none';
        document.body.classList.remove('overlay-open');
      }, 300);
    }
    
    this.currentOverlay = null;
    this.overlayHistory = [];
  }

  /**
   * Generate modes overlay with categorized learning areas
   * @param {object} data - mode data
   * @returns {string} HTML content
   */
  generateModesOverlay(data) {
    const categories = window.mathSquareApp?.uiManager?.modeCategories || this.getDefaultCategories();
    
    let html = `
      <div class="overlay-header">
        <h2>🎯 Lernbereiche</h2>
        <button class="close-btn" onclick="overlayManager.closeOverlay()">✕</button>
      </div>
      <div class="overlay-body modes-overlay">
    `;
    
    categories.forEach(category => {
      html += `
        <div class="mode-category">
          <h3>${category.category}</h3>
          <div class="mode-grid">
      `;
      
      category.modes.forEach(mode => {
        const isActive = window.mathSquareApp?.gameState?.mode === mode.id;
        html += `
          <button class="mode-btn ${isActive ? 'active' : ''}" 
                  data-mode="${mode.id}" 
                  onclick="overlayManager.selectMode('${mode.id}', ${JSON.stringify(mode.options).replace(/"/g, '&quot;')})">
            <div class="mode-label">${mode.label}</div>
            <div class="mode-desc">${this.getModeDescription(mode.id)}</div>
          </button>
        `;
      });
      
      html += `
          </div>
        </div>
      `;
    });
    
    html += `
      </div>
    `;
    
    return html;
  }

  /**
   * Get default categories as fallback
   * @returns {Array} default categories
   */
  getDefaultCategories() {
    return [
      // Classic Square Root modes
      { 
        category: '🔢 Quadratwurzel',
        modes: [
          { id: 'random', label: 'Zufällig', options: { roundLimit: null } },
          { id: '60up', label: '60s: 1→25', options: {} },
          { id: '60down', label: '60s: 25→1', options: {} }
        ]
      },
      // Extended Square modes  
      {
        category: '🟨 Quadratzahlen',
        modes: [
          { id: 'squareo', label: 'Squareo', options: {} },
          { id: 'find_square', label: 'Quadratzahl finden', options: {} }
        ]
      },
      // Divisor modes
      {
        category: '🟩 Teiler',
        modes: [
          { id: 'divisibility', label: 'Teilbarkeit', options: {} },
          { id: 'find_divisibles', label: 'Teilbare Zahlen', options: {} }
        ]
      },
      // Prime modes
      {
        category: '🟪 Primzahlen',
        modes: [
          { id: 'prime_check', label: 'Primzahl?', options: {} },
          { id: 'find_prime', label: 'Primzahl finden', options: {} }
        ]
      }
    ];
  }

  /**
   * Get mode description for overlay
   * @param {string} modeId - mode identifier
   * @returns {string} description
   */
  getModeDescription(modeId) {
    const descriptions = {
      'random': 'Klassische Quadratwurzel-Aufgaben',
      '60up': 'Reihenfolge von 1² bis 25²',
      '60down': 'Reihenfolge von 25² bis 1²',
      'squareo': 'Quadratzahlen erkennen & Basis finden',
      'find_square': 'Quadratzahl aus Auswahl finden',
      'divisibility': 'Teilbarkeit durch 2-10 prüfen',
      'find_divisibles': 'Teilbare Zahlen finden',
      'prime_check': 'Primzahlen bis 100 erkennen',
      'find_prime': 'Primzahl aus Auswahl finden'
    };
    
    return descriptions[modeId] || 'Beschreibung folgt...';
  }

  /**
   * Handle mode selection from overlay
   * @param {string} modeId - selected mode
   * @param {object} options - mode options
   */
  selectMode(modeId, options) {
    if (window.mathSquareApp?.uiManager?.onModeSelect) {
      window.mathSquareApp.uiManager.onModeSelect(modeId, options);
      window.mathSquareApp.uiManager.setActivePill(modeId);
    }
    this.closeOverlay();
  }

  /**
   * Generate stats overlay
   * @param {object} data - stats data
   * @returns {string} HTML content
   */
  generateStatsOverlay(data) {
    return `
      <div class="overlay-header">
        <h2>📊 Statistiken</h2>
        <button class="close-btn" onclick="overlayManager.closeOverlay()">✕</button>
      </div>
      <div class="overlay-body">
        <p>Statistiken werden implementiert...</p>
      </div>
    `;
  }

  /**
   * Generate settings overlay
   * @param {object} data - settings data
   * @returns {string} HTML content
   */
  generateSettingsOverlay(data) {
    return `
      <div class="overlay-header">
        <h2>⚙️ Einstellungen</h2>
        <button class="close-btn" onclick="overlayManager.closeOverlay()">✕</button>
      </div>
      <div class="overlay-body">
        <p>Einstellungen werden implementiert...</p>
      </div>
    `;
  }

  /**
   * Generate fokus overlay
   * @param {object} data - fokus data
   * @returns {string} HTML content
   */
  generateFokusOverlay(data) {
    return `
      <div class="overlay-header">
        <h2>🎯 Fokus-Modus</h2>
        <button class="close-btn" onclick="overlayManager.closeOverlay()">✕</button>
      </div>
      <div class="overlay-body">
        <p>Fokus-Modus wird implementiert...</p>
      </div>
    `;
  }

  /**
   * Setup overlay-specific event listeners
   * @param {string} type - overlay type
   * @param {object} data - overlay data
   */
  setupOverlayEventListeners(type, data) {
    // Add any overlay-specific event listeners here
  }
}



// === ui/MainMenu.js ===
/**
 * Main Menu System for MathSquare
 * Category-based navigation with no scrolling required
 */
class MainMenu {
  constructor(onModeSelect, onShowStatistics, onShowKnowledgeBase) {
    this.onModeSelect = onModeSelect;
    this.onShowStatistics = onShowStatistics;
    this.onShowKnowledgeBase = onShowKnowledgeBase;
    this.isVisible = false;
    this.currentCategory = null;
    
    this.categories = {
      'quadratwurzel': {
        title: '√ Quadratwurzel',
        color: '#4CAF50',
        icon: '√',
        modes: [
          { id: 'random', title: 'Zufällig', description: 'Gemischte Aufgaben' },
          { id: 'squareo', title: 'Squareo', description: 'Quadratzahl identifizieren' }
        ]
      },
      'quadratzahlen': {
        title: '² Quadratzahlen',
        color: '#2196F3', 
        icon: '²',
        modes: [
          { id: 'find_square', title: 'Quadratzahl finden', description: 'Welche Zahl ist eine Quadratzahl?' },
          { id: '60up', title: '60 aufwärts', description: 'Vom Kleineren zum Größeren' },
          { id: '60down', title: '60 abwärts', description: 'Vom Größeren zum Kleineren' },
          { id: '625', title: '625-Modus', description: 'Spezielle Aufgaben' },
          { id: 'fokus', title: 'Fokus', description: 'Schwerpunkt auf bestimmte Bereiche' }
        ]
      },
      'primzahlen': {
        title: '🔢 Primzahlen',
        color: '#FF9800',
        icon: 'P',
        modes: [
          { id: 'prime_check', title: 'Primzahl-Check', description: 'Ist die Zahl eine Primzahl?' },
          { id: 'find_prime', title: 'Primzahl finden', description: 'Welche Zahl ist eine Primzahl?' },
          { id: 'prime_between', title: 'Primzahl zwischen', description: 'Welche Primzahl liegt zwischen X und Y?' }
        ]
      },
      'teiler': {
        title: '÷ Teiler & Teilbarkeit',
        color: '#9C27B0',
        icon: '÷',
        modes: [
          { id: 'divisibility', title: 'Teilbarkeits-Check', description: 'Ist X durch Y teilbar?' },
          { id: 'find_divisibles', title: 'Vielfache finden', description: 'Welche Zahl ist durch X teilbar?' },
          { id: 'all_divisors', title: 'Alle Teiler', description: 'Gib alle Teiler von X an' },
          { id: 'digit_sum', title: 'Quersumme', description: 'Berechne die Quersumme' }
        ]
      }
    };
    
    this.createMainMenu();
  }

  /**
   * Create main menu overlay structure
   */
  createMainMenu() {
    // Main menu overlay
    this.menuOverlay = document.createElement('div');
    this.menuOverlay.className = 'main-menu-overlay';
    this.menuOverlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.9);
      backdrop-filter: blur(10px);
      z-index: 1000;
      display: none;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      padding: 20px;
    `;

    // Header
    const header = document.createElement('div');
    header.style.cssText = `
      text-align: center;
      margin-bottom: 30px;
      color: white;
    `;
    header.innerHTML = `
      <h1 style="margin: 0; font-size: 2.5em; font-weight: bold;">MathSquare</h1>
      <p style="margin: 10px 0 0 0; font-size: 1.2em; opacity: 0.8;">Wähle eine Kategorie</p>
      <button id="skipMainMenu" style="
        margin: 15px auto 0 auto; 
        background: rgba(255,255,255,0.1); 
        border: 2px solid rgba(255,255,255,0.3); 
        color: white; 
        padding: 8px 16px; 
        border-radius: 20px; 
        cursor: pointer; 
        font-size: 0.9em;
        display: block;
      ">↗️ Direkt zum klassischen Modus</button>
    `;

    // Add skip button listener
    setTimeout(() => {
      const skipBtn = document.getElementById('skipMainMenu');
      if (skipBtn) {
        skipBtn.addEventListener('click', () => {
          this.hide();
          if (this.onModeSelect) {
            this.onModeSelect('random');
          }
        });
      }
    }, 100);

    // Categories grid
    this.categoriesGrid = document.createElement('div');
    this.categoriesGrid.style.cssText = `
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px;
      max-width: 800px;
      width: 100%;
    `;

    // Create category cards
    Object.entries(this.categories).forEach(([key, category]) => {
      const card = this.createCategoryCard(key, category);
      this.categoriesGrid.appendChild(card);
    });

    // Footer with statistics and knowledge base
    const footer = document.createElement('div');
    footer.style.cssText = `
      margin-top: 40px;
      display: flex;
      gap: 20px;
    `;

    const statsButton = this.createFooterButton('📊 Statistiken', () => {
      this.hide();
      if (this.onShowStatistics) this.onShowStatistics();
    });

    const knowledgeButton = this.createFooterButton('📚 Wissensbereich', () => {
      this.hide();
      if (this.onShowKnowledgeBase) this.onShowKnowledgeBase();
    });

    footer.appendChild(statsButton);
    footer.appendChild(knowledgeButton);

    // Assemble menu
    this.menuOverlay.appendChild(header);
    this.menuOverlay.appendChild(this.categoriesGrid);
    this.menuOverlay.appendChild(footer);

    // Category submenu overlay
    this.submenuOverlay = document.createElement('div');
    this.submenuOverlay.className = 'submenu-overlay';
    this.submenuOverlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.9);
      backdrop-filter: blur(10px);
      z-index: 1001;
      display: none;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      padding: 20px;
    `;

    document.body.appendChild(this.menuOverlay);
    document.body.appendChild(this.submenuOverlay);

    // Close on background click
    this.menuOverlay.addEventListener('click', (e) => {
      if (e.target === this.menuOverlay) this.hide();
    });
    this.submenuOverlay.addEventListener('click', (e) => {
      if (e.target === this.submenuOverlay) this.hideSubmenu();
    });
  }

  /**
   * Create category card
   */
  createCategoryCard(key, category) {
    const card = document.createElement('div');
    card.style.cssText = `
      background: ${category.color};
      border-radius: 15px;
      padding: 25px;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s ease;
      color: white;
      min-height: 150px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      position: relative;
      overflow: hidden;
    `;

    card.innerHTML = `
      <div style="font-size: 3em; margin-bottom: 10px;">${category.icon}</div>
      <h3 style="margin: 0 0 10px 0; font-size: 1.3em;">${category.title}</h3>
      <p style="margin: 0; opacity: 0.9; font-size: 0.9em;">${category.modes.length} Modi verfügbar</p>
    `;

    // Hover effects
    card.addEventListener('mouseenter', () => {
      card.style.transform = 'scale(1.05)';
      card.style.boxShadow = '0 10px 25px rgba(0,0,0,0.3)';
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'scale(1)';
      card.style.boxShadow = 'none';
    });

    card.addEventListener('click', () => {
      this.showSubmenu(key, category);
    });

    return card;
  }

  /**
   * Create footer button
   */
  createFooterButton(text, onClick) {
    const button = document.createElement('button');
    button.textContent = text;
    button.style.cssText = `
      background: rgba(255,255,255,0.1);
      border: 2px solid rgba(255,255,255,0.3);
      color: white;
      padding: 12px 24px;
      border-radius: 25px;
      cursor: pointer;
      font-size: 1em;
      transition: all 0.3s ease;
    `;

    button.addEventListener('mouseenter', () => {
      button.style.background = 'rgba(255,255,255,0.2)';
      button.style.borderColor = 'rgba(255,255,255,0.5)';
    });

    button.addEventListener('mouseleave', () => {
      button.style.background = 'rgba(255,255,255,0.1)';
      button.style.borderColor = 'rgba(255,255,255,0.3)';
    });

    button.addEventListener('click', onClick);
    return button;
  }

  /**
   * Show category submenu
   */
  showSubmenu(categoryKey, category) {
    this.currentCategory = categoryKey;
    
    // Clear previous content
    this.submenuOverlay.innerHTML = '';

    // Header with back button
    const header = document.createElement('div');
    header.style.cssText = `
      text-align: center;
      margin-bottom: 30px;
      color: white;
      position: relative;
      width: 100%;
    `;

    const backButton = document.createElement('button');
    backButton.innerHTML = '← Zurück';
    backButton.style.cssText = `
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: 2px solid white;
      color: white;
      padding: 8px 16px;
      border-radius: 20px;
      cursor: pointer;
      font-size: 1em;
    `;
    backButton.addEventListener('click', () => this.hideSubmenu());

    header.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: center; position: relative;">
        <div style="font-size: 2em; margin-right: 15px;">${category.icon}</div>
        <h2 style="margin: 0; font-size: 2em;">${category.title}</h2>
      </div>
    `;
    header.insertBefore(backButton, header.firstChild);

    // Modes grid
    const modesGrid = document.createElement('div');
    modesGrid.style.cssText = `
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 15px;
      max-width: 900px;
      width: 100%;
    `;

    category.modes.forEach(mode => {
      const modeCard = this.createModeCard(mode, category.color);
      modesGrid.appendChild(modeCard);
    });

    this.submenuOverlay.appendChild(header);
    this.submenuOverlay.appendChild(modesGrid);
    
    this.submenuOverlay.style.display = 'flex';
  }

  /**
   * Create mode card
   */
  createModeCard(mode, categoryColor) {
    const card = document.createElement('div');
    card.style.cssText = `
      background: rgba(255,255,255,0.1);
      border: 2px solid rgba(255,255,255,0.2);
      border-radius: 12px;
      padding: 20px;
      cursor: pointer;
      transition: all 0.3s ease;
      color: white;
      text-align: center;
      backdrop-filter: blur(5px);
    `;

    card.innerHTML = `
      <h3 style="margin: 0 0 10px 0; color: ${categoryColor}; font-size: 1.2em;">${mode.title}</h3>
      <p style="margin: 0; opacity: 0.8; font-size: 0.9em; line-height: 1.4;">${mode.description}</p>
    `;

    card.addEventListener('mouseenter', () => {
      card.style.background = 'rgba(255,255,255,0.15)';
      card.style.borderColor = categoryColor;
      card.style.transform = 'translateY(-2px)';
    });

    card.addEventListener('mouseleave', () => {
      card.style.background = 'rgba(255,255,255,0.1)';
      card.style.borderColor = 'rgba(255,255,255,0.2)';
      card.style.transform = 'translateY(0)';
    });

    card.addEventListener('click', () => {
      if (this.onModeSelect) {
        this.onModeSelect(mode.id);
      }
      this.hide();
    });

    return card;
  }

  /**
   * Show main menu
   */
  show() {
    this.isVisible = true;
    this.menuOverlay.style.display = 'flex';
    
    // Animate in
    setTimeout(() => {
      this.menuOverlay.style.opacity = '1';
    }, 10);
  }

  /**
   * Hide main menu
   */
  hide() {
    this.isVisible = false;
    this.menuOverlay.style.display = 'none';
    this.hideSubmenu();
  }

  /**
   * Hide submenu and show main menu
   */
  hideSubmenu() {
    this.submenuOverlay.style.display = 'none';
    this.currentCategory = null;
  }

  /**
   * Toggle menu visibility
   */
  toggle() {
    if (this.isVisible) {
      this.hide();
    } else {
      this.show();
    }
  }
}

// === app.js ===
// app.js - Main application orchestrator (refactored modular version)

class MathSquareApp {
  constructor() {
    // Initialize core components
    this.gameState = new GameState();
    this.weightSystem = new WeightSystem(this.gameState);
    this.statistics = new Statistics(this.gameState);
    this.gameModes = new GameModes(this.gameState, this.weightSystem, this.statistics);
    this.uiManager = new UIManager(this.gameState);
    this.feedbackSystem = new FeedbackSystem(this.uiManager);
    this.overlayManager = new OverlayManager();
    
    // Initialize main menu with fallback
    try {
      this.mainMenu = new MainMenu(
        (modeId) => this.startGameMode(modeId),
        () => this.showStatistics(),
        () => this.showKnowledgeBase()
      );
      console.log('✅ MainMenu initialized successfully');
    } catch (e) {
      console.error('❌ MainMenu failed, using fallback:', e.message);
      this.mainMenu = this.createFallbackMenu();
    }
    
    // Initialize number pad
    this.numberPad = new NumberPad(
      (value) => this.onNumberInput(value),
      (value) => this.onNumberSubmit(value),
      () => this.onNumberDelete()
    );
    
    // Timer for mode countdown
    this.modeTimer = null;
    
    // Make accessible globally for overlays
    window.mathSquareApp = this;
    window.overlayManager = this.overlayManager;
    window.mainMenu = this.mainMenu;
    
    this.initialize();
  }

  /**
   * Initialize the application
   */
  initialize() {
    this.gameState.weights = this.weightSystem.loadWeights();
    this.setupUI();
    this.setupEventListeners();
    this.updateUI();
    
    // EMERGENCY: Ensure no overlays are open on start
    this.overlayManager.closeOverlay();
    
    // EMERGENCY: Add global overlay close function
    window.closeOverlay = () => this.overlayManager.closeOverlay();
    
    // Add emergency escape key listener
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.overlayManager.closeOverlay();
        this.mainMenu.hide();
        console.log('🚨 Emergency escape triggered!');
      }
    });
    
    // Emergency escape button
    const emergencyBtn = document.getElementById('emergencyEscape');
    if (emergencyBtn) {
      emergencyBtn.style.display = 'block';
      emergencyBtn.addEventListener('click', () => {
        this.overlayManager.closeOverlay();
        this.mainMenu.hide();
        emergencyBtn.style.display = 'none';
        console.log('🚨 Emergency button clicked!');
        // Start a simple random mode as fallback
        this.startGameMode(this.gameState.MODES.RANDOM);
      });
    }
    
    // Show main menu AFTER ensuring overlays are clean
    setTimeout(() => {
      this.mainMenu.show();
    }, 100);
  }

  /**
   * Setup UI components
   */
  setupUI() {
    // Build mode selection pills - organized by learning areas
    const modes = [
      // Classic Square Root modes
      { 
        category: '🔢 Quadratwurzel',
        modes: [
          { id: this.gameState.MODES.RANDOM, label: 'Zufällig', options: { roundLimit: null } },
          { id: this.gameState.MODES.SIXTY_UP, label: '60s: 1→25', options: {} },
          { id: this.gameState.MODES.SIXTY_DOWN, label: '60s: 25→1', options: {} }
        ]
      },
      // Extended Square modes  
      {
        category: '🟨 Quadratzahlen',
        modes: [
          { id: this.gameState.MODES.SQUAREO, label: 'Squareo', options: {} },
          { id: this.gameState.MODES.FIND_SQUARE, label: 'Quadratzahl finden', options: {} }
        ]
      },
      // Divisor modes
      {
        category: '🟩 Teiler',
        modes: [
          { id: this.gameState.MODES.DIVISIBILITY, label: 'Teilbarkeit', options: {} },
          { id: this.gameState.MODES.FIND_DIVISIBLES, label: 'Teilbare Zahlen', options: {} }
        ]
      },
      // Prime modes
      {
        category: '🟪 Primzahlen',
        modes: [
          { id: this.gameState.MODES.PRIME_CHECK, label: 'Primzahl?', options: {} },
          { id: this.gameState.MODES.FIND_PRIME, label: 'Primzahl finden', options: {} }
        ]
      }
    ];
    
    this.uiManager.buildCategorizedModePills(modes, (modeId, options) => this.startMode(modeId, options));
    this.uiManager.setActivePill(this.gameState.MODES.RANDOM);
    
    // Render initial statistics
    this.renderStatsPanel();
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    // Traditional submit button (desktop)
    this.uiManager.addEventListener('submit', 'click', () => this.checkAnswer());
    
    // Enter key on input (desktop)
    this.uiManager.addEventListener('answer', 'keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.checkAnswer();
      }
    });
    
    // Yes/No answer events
    window.addEventListener('yesNoAnswer', (e) => {
      this.handleYesNoAnswer(e.detail.answer);
    });
    
    // Multiple Choice answer events
    window.addEventListener('multipleChoiceAnswer', (e) => {
      this.handleMultipleChoiceAnswer(e.detail.answer);
    });
    
    // Disable native input on mobile
    const answerInput = document.getElementById('answer');
    if (answerInput) {
      answerInput.addEventListener('focus', (e) => {
        if (window.innerWidth <= 480) {
          e.preventDefault();
          e.target.blur();
        }
      });
    }
    
    // Mobile navigation
    document.getElementById('modesBtn').addEventListener('click', () => {
      this.showModesOverlay();
    });
    
    document.getElementById('statsBtn').addEventListener('click', () => {
      this.showStatsOverlay();
    });
    
    document.getElementById('settingsBtn').addEventListener('click', () => {
      this.showSettingsOverlay();
    });
    
    // Challenge buttons (if still present)
    const challenge20Up = document.getElementById('challengeSchnelle20Up');
    if (challenge20Up) {
      challenge20Up.addEventListener('click', () => {
        this.startGameMode(this.gameState.MODES.SIXTY_UP);
        this.uiManager.setActivePill(this.gameState.MODES.SIXTY_UP);
      });
    }
    
    const challenge20Down = document.getElementById('challengeSchnelle20Down');
    if (challenge20Down) {
      challenge20Down.addEventListener('click', () => {
        this.startGameMode(this.gameState.MODES.SIXTY_DOWN);
        this.uiManager.setActivePill(this.gameState.MODES.SIXTY_DOWN);
      });
    }
    
    const challenge20Random = document.getElementById('challengeSchnelle20Random');
    if (challenge20Random) {
      challenge20Random.addEventListener('click', () => {
        this.startGameMode(this.gameState.MODES.RANDOM, { roundLimit: 20 });
        this.uiManager.setActivePill(this.gameState.MODES.RANDOM);
      });
    }
    
    // Exercise buttons (if still present)
    const exercise625 = document.getElementById('exercise625');
    if (exercise625) {
      exercise625.addEventListener('click', () => {
        this.startMode(this.gameState.MODES.MODE_625);
        this.uiManager.clearActivePills();
      });
    }
    
    const exerciseFokus = document.getElementById('exerciseFokus');
    if (exerciseFokus) {
      exerciseFokus.addEventListener('click', () => {
        this.startMode(this.gameState.MODES.FOKUS);
        this.uiManager.clearActivePills();
      });
    }
    
    // Modi button to open main menu
    const openModiBtn = document.getElementById('openModiBtn');
    if (openModiBtn) {
      openModiBtn.addEventListener('click', () => {
        this.mainMenu.show();
      });
    }
    
    // Stats and reset buttons (if still present)
    const openStatsBtn = document.getElementById('openStatsBtn');
    if (openStatsBtn) {
      openStatsBtn.addEventListener('click', () => {
        this.renderStatsPanel();
      });
    }
    
    const resetAllBtn = document.getElementById('resetAllBtn');
    if (resetAllBtn) {
      resetAllBtn.addEventListener('click', () => {
        this.resetAllData();
      });
    }
  }

    /**
   * Start game mode from main menu
   * @param {string} modeId - mode identifier
   * @param {object} options - mode options
   */
  startGameMode(modeId, options = {}) {
    console.log('Starting game mode:', modeId);
    this.startMode(modeId, options);
  }

  /**
   * Start specific mode
   * @param {string} mode - mode to start
   * @param {object} options - mode options
   */
  startMode(mode, options = {}) {
    console.log('Starting mode:', mode, options);
    this.gameModes.startMode(mode, options);
    
    // Start timer for timed modes
    const config = this.gameState.getCurrentModeConfig();
    if (config.hasTimer && config.duration) {
      this.startModeTimer(config.duration);
    }
    
    this.updateUI();
    this.generateQuestion();
  }

  /**
   * Generate new question
   */
  generateQuestion() {
    const questionData = this.gameModes.generateQuestion();
    
    if (!questionData) {
      // Mode finished
      this.onModeFinished();
      return;
    }
    
    this.uiManager.renderQuestion(questionData);
    this.updateUI();
  }

  /**
   * Check submitted answer
   */
  checkAnswer() {
    const userAnswer = this.numberPad.getValueAsNumber() || this.uiManager.getCurrentAnswer();
    if (userAnswer === null) return;
    
    const result = this.gameModes.processAnswer(userAnswer);
    
    // Clear number pad
    this.numberPad.clear();
    
    // Show feedback
    this.feedbackSystem.showAnswerFeedback(result);
    
    // Update UI
    this.updateUI();
    
    // Check if mode is finished
    if (this.gameModes.isModeFinished()) {
      setTimeout(() => this.onModeFinished(), 350);
    } else {
      // Auto-advance to next question
      setTimeout(() => {
        if (!this.gameModes.isModeFinished()) {
          this.generateQuestion();
        }
      }, 350);
    }
  }

  /**
   * Handle number pad input
   * @param {string} value - current input value
   */
  onNumberInput(value) {
    // Update button states
    this.numberPad.updateButtonStates();
  }

  /**
   * Handle number pad submission
   * @param {number} value - submitted value
   */
  onNumberSubmit(value) {
    console.log('NumberPad submitted:', value);
    
    if (value === null || value === undefined) return;
    
    const result = this.gameModes.processAnswer(value);
    
    // Clear number pad
    this.numberPad.clear();
    
    // Show feedback
    this.feedbackSystem.showAnswerFeedback(result);
    
    // Update UI
    this.updateUI();
    
    // Check if mode is finished
    if (this.gameModes.isModeFinished()) {
      setTimeout(() => this.onModeFinished(), 350);
    } else {
    // Auto-advance to next question
    setTimeout(() => {
      if (!this.gameModes.isModeFinished()) {
        this.generateQuestion();
      }
    }, 350);
    }
  }

  /**
   * Handle Yes/No answer
   * @param {boolean} answer - true for Yes, false for No
   */
  handleYesNoAnswer(answer) {
    const result = this.gameModes.processAnswer(answer);
    
    // Show feedback
    this.feedbackSystem.showAnswerFeedback(result);
    
    // Update UI
    this.updateUI();
    
    // Special handling for Squareo two-stage questions
    if (result.correct && this.gameState.currentQuestion?.type === 'squareo' && 
        this.gameState.currentQuestion.stage === 'check' && answer === true) {
      // Move to stage 2: Ask for square root
      setTimeout(() => {
        this.gameState.currentQuestion.stage = 'root';
        this.uiManager.renderQuestion(this.gameState.currentQuestion);
      }, 1000);
      return;
    }
    
    // Check if mode is finished
    if (this.gameModes.isModeFinished()) {
      setTimeout(() => this.onModeFinished(), 1000);
    } else {
      // Auto-advance to next question
      setTimeout(() => {
        if (!this.gameModes.isModeFinished()) {
          this.generateQuestion();
        }
      }, 1000);
    }
  }

  /**
   * Handle Multiple Choice answer
   * @param {number} answer - selected answer
   */
  handleMultipleChoiceAnswer(answer) {
    const result = this.gameModes.processAnswer(answer);
    
    // Show feedback
    this.feedbackSystem.showAnswerFeedback(result);
    
    // Update UI
    this.updateUI();
    
    // Check if mode is finished
    if (this.gameModes.isModeFinished()) {
      setTimeout(() => this.onModeFinished(), 1000);
    } else {
      // Auto-advance to next question
      setTimeout(() => {
        if (!this.gameModes.isModeFinished()) {
          this.generateQuestion();
        }
      }, 1000);
    }
  }

  /**
   * Handle number pad delete
   */
  onNumberDelete() {
    // Update button states
    this.numberPad.updateButtonStates();
  }

  /**
   * Show modes overlay
   */
  showModesOverlay() {
    this.overlayManager.showOverlay('modes', {});
  }

  /**
   * Show statistics overlay
   */
  showStatsOverlay() {
    const highscores = this.statistics.getAllHighscores();
    const weightStats = this.weightSystem.getWeightStats(this.gameState.weights);
    const sessionStats = this.statistics.getSessionStats();
    
    const statsData = {
      highscores: {
        sixtyUp: highscores[this.gameState.MODES.SIXTY_UP],
        sixtyDown: highscores[this.gameState.MODES.SIXTY_DOWN],
        random: highscores[this.gameState.MODES.RANDOM]
      },
      weights: weightStats,
      session: sessionStats
    };
    
    this.overlayManager.showOverlay('stats', statsData);
  }

  /**
   * Show settings overlay
   */
  showSettingsOverlay() {
    this.overlayManager.showOverlay('settings', {});
  }

  /**
   * Select mode from overlay (called by overlay manager)
   * @param {string} mode - mode to select
   */
  selectModeFromOverlay(mode) {
    switch (mode) {
      case 'random':
        this.startMode(this.gameState.MODES.RANDOM);
        break;
      case '60up':
        this.startMode(this.gameState.MODES.SIXTY_UP);
        break;
      case '60down':
        this.startMode(this.gameState.MODES.SIXTY_DOWN);
        break;
      case '625':
        this.startMode(this.gameState.MODES.MODE_625);
        break;
      case 'fokus':
        this.startMode(this.gameState.MODES.FOKUS);
        break;
      case 'challenge20up':
        this.startMode(this.gameState.MODES.SIXTY_UP);
        break;
      case 'challenge20down':
        this.startMode(this.gameState.MODES.SIXTY_DOWN);
        break;
      case 'challenge20random':
        this.startMode(this.gameState.MODES.RANDOM, { roundLimit: 20 });
        break;
    }
  }

  /**
   * Handle mode completion
   */
  onModeFinished() {
    this.stopModeTimer();
    
    const summary = this.gameModes.getModeSummary();
    this.uiManager.showModeEndSummary(summary, () => {
      // Return to random mode
      this.startMode(this.gameState.MODES.RANDOM);
      this.uiManager.setActivePill(this.gameState.MODES.RANDOM);
      this.renderStatsPanel();
    });
  }

  /**
   * Start mode countdown timer
   * @param {number} seconds - duration in seconds
   */
  startModeTimer(seconds) {
    this.stopModeTimer();
    this.gameModes.startModeTimer(seconds);
    
    this.modeTimer = setInterval(() => {
      const remaining = this.gameModes.getRemainingTime();
      this.uiManager.updateModeTimer(remaining);
      
      if (remaining <= 0) {
        this.onModeFinished();
      }
    }, 250);
  }

  /**
   * Stop mode timer
   */
  stopModeTimer() {
    if (this.modeTimer) {
      clearInterval(this.modeTimer);
      this.modeTimer = null;
    }
    this.gameModes.stopModeTimer();
    this.uiManager.updateModeTimer(null);
  }

  /**
   * Update all UI elements
   */
  updateUI() {
    const progress = this.gameModes.getProgress();
    const timingStats = this.statistics.getTimingStats();
    
    this.uiManager.updateAll({
      counters: {
        correct: this.gameState.correctCount,
        wrong: this.gameState.wrongCount
      },
      progress: progress,
      timing: timingStats
    });
  }

  /**
   * Render statistics panel
   */
  renderStatsPanel() {
    const highscores = this.statistics.getAllHighscores();
    const weightStats = this.weightSystem.getWeightStats(this.gameState.weights);
    const sessionStats = this.statistics.getSessionStats();
    
    const statsData = {
      highscores: {
        sixtyUp: highscores[this.gameState.MODES.SIXTY_UP],
        sixtyDown: highscores[this.gameState.MODES.SIXTY_DOWN],
        random: highscores[this.gameState.MODES.RANDOM]
      },
      weights: weightStats,
      session: sessionStats
    };
    
    this.uiManager.renderStatsPanel(statsData, () => this.resetWeights());
  }

  /**
   * Reset weight system
   */
  resetWeights() {
    this.gameState.weights = this.weightSystem.resetWeights();
    this.renderStatsPanel();
  }

  /**
   * Create fallback menu if MainMenu class fails
   */
  createFallbackMenu() {
    return {
      show: () => {
        console.log('🚨 Fallback menu: Starting random mode directly');
        this.startGameMode(this.gameState.MODES.RANDOM);
      },
      hide: () => {
        console.log('Fallback menu hidden');
      },
      isVisible: false
    };
  }

  /**
   * Show statistics overlay
   */
  showStatistics() {
    console.log('Statistics requested - placeholder');
    // TODO: Implement comprehensive statistics overlay with tabs
    alert('Statistik-Overlay kommt bald! 📊');
  }

  /**
   * Show knowledge base overlay
   */
  showKnowledgeBase() {
    console.log('Knowledge base requested - placeholder');
    // TODO: Implement knowledge base with math rules
    alert('Wissensbereich kommt bald! 📚\nHier werden Teilbarkeitsregeln, Quadratzahlen, etc. stehen.');
  }

  /**
   * Reset all application data
   */
  resetAllData() {
    if (!this.uiManager.showConfirmation('Alle lokalen Statistiken löschen?')) {
      return;
    }
    
    Storage.clearAll();
    this.gameState.weights = this.weightSystem.loadWeights();
    this.gameState.correctCount = 0;
    this.gameState.wrongCount = 0;
    
    this.updateUI();
    this.renderStatsPanel();
    
    alert('Zurückgesetzt');
  }
}

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.mathSquareApp = new MathSquareApp();
});


