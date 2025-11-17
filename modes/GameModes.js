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

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = GameModes;
}