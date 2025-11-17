// ui/NumberPad.js - Custom number pad for mobile input

class NumberPad {
  constructor(onInput, onSubmit, onDelete) {
    this.onInput = onInput;
    this.onSubmit = onSubmit;
    this.onDelete = onDelete;
    this.currentValue = '';
    this.maxDigits = 4; // Maximal 4 Ziffern für Quadratzahlen (bis 625)
    
    this.createNumberPad();
    this.setupEventListeners();
  }

  /**
   * Create the number pad HTML structure
   */
  createNumberPad() {
    const numberPadContainer = document.createElement('div');
    numberPadContainer.id = 'numberPad';
    numberPadContainer.className = 'number-pad';
    
    numberPadContainer.innerHTML = `
      <div class="number-pad-grid">
        <button class="num-btn" data-number="1">1</button>
        <button class="num-btn" data-number="2">2</button>
        <button class="num-btn" data-number="3">3</button>
        <button class="num-btn" data-number="4">4</button>
        <button class="num-btn" data-number="5">5</button>
        <button class="num-btn" data-number="6">6</button>
        <button class="num-btn" data-number="7">7</button>
        <button class="num-btn" data-number="8">8</button>
        <button class="num-btn" data-number="9">9</button>
        <button class="num-btn delete-btn" data-action="delete">⌫</button>
        <button class="num-btn" data-number="0">0</button>
        <button class="num-btn comma-btn" data-special=",">,</button>
        <button class="num-btn submit-btn" data-action="submit">✓</button>
      </div>
    `;
    
    // Insert after the main input area
    const inputArea = document.querySelector('.input-area');
    if (inputArea) {
      inputArea.appendChild(numberPadContainer);
    } else {
      document.body.appendChild(numberPadContainer);
    }
  }

  /**
   * Setup event listeners for number pad
   */
  setupEventListeners() {
    const numberPad = document.getElementById('numberPad');
    if (!numberPad) return;

    numberPad.addEventListener('click', (e) => {
      e.preventDefault();
      const button = e.target.closest('.num-btn');
      if (!button) return;

      // Add visual feedback
      this.animateButton(button);

      const number = button.dataset.number;
      const action = button.dataset.action;
      const special = button.dataset.special;

      if (number !== undefined) {
        this.addDigit(number);
      } else if (special !== undefined) {
        this.addSpecialChar(special);
      } else if (action === 'delete') {
        this.deleteDigit();
      } else if (action === 'submit') {
        this.submit();
      }
    });

    // Prevent touch scrolling on number pad
    numberPad.addEventListener('touchstart', (e) => {
      e.preventDefault();
    }, { passive: false });

    numberPad.addEventListener('touchmove', (e) => {
      e.preventDefault();
    }, { passive: false });
  }

  /**
   * Add a digit to current value
   * @param {string} digit - digit to add
   */
  addDigit(digit) {
    if (this.currentValue.length >= this.maxDigits) return;
    
    this.currentValue += digit;
    this.updateDisplay();
    
    if (this.onInput) {
      this.onInput(this.currentValue);
    }
  }

  /**
   * Add special character (comma, space, etc.)
   * @param {string} char - special character to add
   */
  addSpecialChar(char) {
    // For comma-separated input, allow longer values
    if (char === ',' && this.currentValue.length < 50) {
      // Don't add comma if last character is already comma or if string is empty
      if (this.currentValue.length > 0 && !this.currentValue.endsWith(',')) {
        this.currentValue += char;
        this.updateDisplay();
        
        if (this.onInput) {
          this.onInput(this.currentValue);
        }
      }
    }
  }

  /**
   * Delete last digit
   */
  deleteDigit() {
    this.currentValue = this.currentValue.slice(0, -1);
    this.updateDisplay();
    
    if (this.onInput) {
      this.onInput(this.currentValue);
    }
  }

  /**
   * Submit current value
   */
  submit() {
    if (this.currentValue === '') return;
    
    // Check if this is a comma-separated input or a single number
    let value;
    if (this.currentValue.includes(',')) {
      // Keep as string for comma-separated values (like divisors)
      value = this.currentValue;
    } else {
      // Parse as number for single numeric values
      value = parseInt(this.currentValue);
    }
    
    console.log('NumberPad submit:', this.currentValue, '→', value, 'callback exists:', !!this.onSubmit);
    
    if (this.onSubmit) {
      this.onSubmit(value);
    } else {
      console.warn('NumberPad: No onSubmit callback set!');
    }
  }

  /**
   * Clear current value
   */
  clear() {
    this.currentValue = '';
    this.updateDisplay();
    
    if (this.onInput) {
      this.onInput(this.currentValue);
    }
  }

  /**
   * Update display with current value
   */
  updateDisplay() {
    const inputElement = document.getElementById('answer');
    if (inputElement) {
      inputElement.value = this.currentValue;
      
      // Also update any other relevant display elements
      const questionElement = document.getElementById('question');
      if (questionElement && this.currentValue) {
        // Visual feedback - show entered value
        inputElement.style.color = '#333';
        inputElement.style.fontWeight = 'bold';
      }
    }
    
    // Debug: Log to console for troubleshooting
    console.log('NumberPad Display Update:', this.currentValue);
  }

  /**
   * Animate button press
   * @param {HTMLElement} button - button element
   */
  animateButton(button) {
    button.classList.add('pressed');
    setTimeout(() => {
      button.classList.remove('pressed');
    }, 150);
  }

  /**
   * Enable number pad
   */
  enable() {
    const numberPad = document.getElementById('numberPad');
    if (numberPad) {
      numberPad.style.display = 'block';
    }
  }

  /**
   * Disable number pad
   */
  disable() {
    const numberPad = document.getElementById('numberPad');
    if (numberPad) {
      numberPad.style.display = 'none';
    }
  }

  /**
   * Set current value programmatically
   * @param {string} value - value to set
   */
  setValue(value) {
    this.currentValue = String(value).slice(0, this.maxDigits);
    this.updateDisplay();
  }

  /**
   * Get current value
   * @returns {string} current value
   */
  getValue() {
    return this.currentValue;
  }

  /**
   * Get current value as number or string (smart processing like submit())
   * @returns {number|string|null} processed value matching submit() logic
   */
  getValueAsNumber() {
    if (this.currentValue === '') return null;
    
    // Use same logic as submit() method for consistency
    if (this.currentValue.includes(',')) {
      // Keep as string for comma-separated values (like divisors)
      return this.currentValue;
    } else {
      // Parse as number for single numeric values
      const value = parseInt(this.currentValue);
      return isNaN(value) ? null : value;
    }
  }

  /**
   * Update button states based on context
   * @param {object} context - context information
   */
  updateButtonStates(context = {}) {
    const submitBtn = document.querySelector('[data-action="submit"]');
    const deleteBtn = document.querySelector('[data-action="delete"]');
    
    if (submitBtn) {
      submitBtn.disabled = this.currentValue === '';
      submitBtn.classList.toggle('disabled', this.currentValue === '');
    }
    
    if (deleteBtn) {
      deleteBtn.disabled = this.currentValue === '';
      deleteBtn.classList.toggle('disabled', this.currentValue === '');
    }
  }

  /**
   * Destroy number pad
   */
  destroy() {
    const numberPad = document.getElementById('numberPad');
    if (numberPad) {
      numberPad.remove();
    }
  }
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = NumberPad;
}