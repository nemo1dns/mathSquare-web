/**
 * Prime Question Generators
 * Handles prime number identification and selection questions
 */
class PrimeQuestionGenerator {
  constructor(mathUtils) {
    this.mathUtils = mathUtils;
  }

  /**
   * Generate Prime Check question
   * @returns {object} question object
   */
  generatePrimeCheckQuestion() {
    const primes = this.mathUtils.getPrimes(150); // Primes up to 150 as requested
    const nonPrimes = [];
    
    // Generate composite numbers between 4 and 150
    for (let i = 4; i <= 150; i++) {
      if (!this.mathUtils.isPrime(i)) {
        nonPrimes.push(i);
      }
    }
    
    // 50/50 chance for prime vs composite
    const isPrime = Math.random() < 0.5;
    const number = isPrime 
      ? this.mathUtils.randomChoice(primes)
      : this.mathUtils.randomChoice(nonPrimes);
    
    return {
      type: 'prime_check',
      text: `Ist ${number} eine Primzahl?`,
      number: number,
      correctAnswer: isPrime,
      explanation: isPrime 
        ? `Ja! ${number} ist eine Primzahl`
        : `Nein, ${number} ist keine Primzahl`,
      inputType: 'yesno'
    };
  }

  /**
   * Generate Find Prime question (Multiple choice)
   * @returns {object} question object
   */
  generateFindPrimeQuestion() {
    const primes = this.mathUtils.getPrimes(150); // Extended to 150 as requested
    const correctAnswer = this.mathUtils.randomChoice(primes.slice(1)); // Skip 2 for variety
    
    // Generate 3 wrong answers (composite numbers)
    const wrongAnswers = [];
    while (wrongAnswers.length < 3) {
      const candidate = this.mathUtils.randomInt(4, 150);
      if (!this.mathUtils.isPrime(candidate) && 
          !wrongAnswers.includes(candidate) && 
          candidate !== correctAnswer) {
        wrongAnswers.push(candidate);
      }
    }
    
    const options = this.mathUtils.shuffle([correctAnswer, ...wrongAnswers]);
    
    return {
      type: 'find_prime',
      text: 'Welche Zahl ist eine Primzahl?',
      options: options,
      correctAnswer: correctAnswer,
      explanation: `${correctAnswer} ist eine Primzahl`,
      inputType: 'multiple_choice'
    };
  }

  /**
   * Generate Prime Between question
   * @returns {object} question object  
   */
  generatePrimeBetweenQuestion() {
    const primes = this.mathUtils.getPrimes(150); // Primes up to 150
    
    // Select a random prime that's not at the edges
    const targetPrime = primes[this.mathUtils.randomInt(2, primes.length - 3)];
    
    // Find suitable bounds around the target prime
    let lower, upper;
    
    // Strategy: Create a range where exactly one prime exists
    const prevPrime = primes[primes.indexOf(targetPrime) - 1];
    const nextPrime = primes[primes.indexOf(targetPrime) + 1];
    
    // Set bounds to exclude neighboring primes
    lower = prevPrime + 1;
    upper = nextPrime - 1;
    
    // Ensure we have a reasonable range (at least 3 numbers)
    if (upper - lower < 2) {
      // Fallback: wider range that might include multiple primes
      lower = targetPrime - this.mathUtils.randomInt(3, 8);
      upper = targetPrime + this.mathUtils.randomInt(3, 8);
      lower = Math.max(2, lower);
      upper = Math.min(150, upper);
    }
    
    return {
      type: 'prime_between',
      text: `Welche Primzahl liegt zwischen ${lower} und ${upper}?`,
      correctAnswer: targetPrime,
      explanation: `${targetPrime} ist die einzige Primzahl zwischen ${lower} und ${upper}`,
      inputType: 'numeric',
      bounds: { lower, upper }
    };
  }
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = PrimeQuestionGenerator;
}