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

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = GameState;
}