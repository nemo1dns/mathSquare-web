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

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = MathUtils;
}