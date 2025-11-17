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

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = DivisorQuestionGenerator;
}