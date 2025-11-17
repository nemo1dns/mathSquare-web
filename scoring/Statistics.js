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

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Statistics;
}