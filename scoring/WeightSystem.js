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

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = WeightSystem;
}