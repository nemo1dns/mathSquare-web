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

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SquareQuestionGenerator;
}