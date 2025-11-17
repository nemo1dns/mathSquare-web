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
