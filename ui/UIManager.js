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

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = UIManager;
}