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

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = FeedbackSystem;
}