// ui/OverlayManager.js - Mobile-optimized overlay system

class OverlayManager {
  constructor() {
    this.currentOverlay = null;
    this.overlayHistory = [];
    this.createOverlayContainer();
  }

  /**
   * Create overlay container
   */
  createOverlayContainer() {
    const container = document.createElement('div');
    container.id = 'overlayContainer';
    container.className = 'overlay-container';
    container.style.display = 'none'; // Force hidden initially
    container.innerHTML = `
      <div class="overlay-backdrop"></div>
      <div class="overlay-content"></div>
    `;
    document.body.appendChild(container);

    // Handle backdrop clicks
    container.querySelector('.overlay-backdrop').addEventListener('click', () => {
      this.closeOverlay();
    });

    // EMERGENCY: Add swipe-down to close on mobile
    let startY = 0;
    container.addEventListener('touchstart', (e) => {
      startY = e.touches[0].clientY;
    });
    
    container.addEventListener('touchend', (e) => {
      const endY = e.changedTouches[0].clientY;
      if (endY - startY > 100) { // Swipe down 100px = close
        this.closeOverlay();
      }
    });

    // Prevent scrolling when overlay is open
    container.addEventListener('touchmove', (e) => {
      e.preventDefault();
    }, { passive: false });
  }

  /**
   * Show overlay with content
   * @param {string} type - overlay type
   * @param {object} data - data for overlay content
   * @param {object} options - overlay options
   */
  showOverlay(type, data = {}, options = {}) {
    const container = document.getElementById('overlayContainer');
    const content = container.querySelector('.overlay-content');
    
    // Store previous overlay if any
    if (this.currentOverlay) {
      this.overlayHistory.push(this.currentOverlay);
    }
    
    this.currentOverlay = { type, data, options };
    
    // Generate content based on type
    switch (type) {
      case 'modes':
        content.innerHTML = this.generateModesOverlay(data);
        break;
      case 'stats':
        content.innerHTML = this.generateStatsOverlay(data);
        break;
      case 'settings':
        content.innerHTML = this.generateSettingsOverlay(data);
        break;
      case 'fokus':
        content.innerHTML = this.generateFokusOverlay(data);
        break;
      default:
        content.innerHTML = `<div class="error">Unknown overlay type: ${type}</div>`;
    }
    
    // Show overlay
    container.style.display = 'block';
    document.body.classList.add('overlay-open');
    
    // Trigger reflow for animation
    container.offsetHeight;
    container.classList.add('active');
    
    // Setup overlay-specific event listeners
    this.setupOverlayEventListeners(type, data);
  }

  /**
   * Close overlay
   */
  closeOverlay() {
    const container = document.getElementById('overlayContainer');
    if (container) {
      container.classList.remove('active');
      
      setTimeout(() => {
        container.style.display = 'none';
        document.body.classList.remove('overlay-open');
      }, 300);
    }
    
    this.currentOverlay = null;
    this.overlayHistory = [];
  }

  /**
   * Generate modes overlay with categorized learning areas
   * @param {object} data - mode data
   * @returns {string} HTML content
   */
  generateModesOverlay(data) {
    const categories = window.mathSquareApp?.uiManager?.modeCategories || this.getDefaultCategories();
    
    let html = `
      <div class="overlay-header">
        <h2>🎯 Lernbereiche</h2>
        <button class="close-btn" onclick="overlayManager.closeOverlay()">✕</button>
      </div>
      <div class="overlay-body modes-overlay">
    `;
    
    categories.forEach(category => {
      html += `
        <div class="mode-category">
          <h3>${category.category}</h3>
          <div class="mode-grid">
      `;
      
      category.modes.forEach(mode => {
        const isActive = window.mathSquareApp?.gameState?.mode === mode.id;
        html += `
          <button class="mode-btn ${isActive ? 'active' : ''}" 
                  data-mode="${mode.id}" 
                  onclick="overlayManager.selectMode('${mode.id}', ${JSON.stringify(mode.options).replace(/"/g, '&quot;')})">
            <div class="mode-label">${mode.label}</div>
            <div class="mode-desc">${this.getModeDescription(mode.id)}</div>
          </button>
        `;
      });
      
      html += `
          </div>
        </div>
      `;
    });
    
    html += `
      </div>
    `;
    
    return html;
  }

  /**
   * Get default categories as fallback
   * @returns {Array} default categories
   */
  getDefaultCategories() {
    return [
      // Classic Square Root modes
      { 
        category: '🔢 Quadratwurzel',
        modes: [
          { id: 'random', label: 'Zufällig', options: { roundLimit: null } },
          { id: '60up', label: '60s: 1→25', options: {} },
          { id: '60down', label: '60s: 25→1', options: {} }
        ]
      },
      // Extended Square modes  
      {
        category: '🟨 Quadratzahlen',
        modes: [
          { id: 'squareo', label: 'Squareo', options: {} },
          { id: 'find_square', label: 'Quadratzahl finden', options: {} }
        ]
      },
      // Divisor modes
      {
        category: '🟩 Teiler',
        modes: [
          { id: 'divisibility', label: 'Teilbarkeit', options: {} },
          { id: 'find_divisibles', label: 'Teilbare Zahlen', options: {} }
        ]
      },
      // Prime modes
      {
        category: '🟪 Primzahlen',
        modes: [
          { id: 'prime_check', label: 'Primzahl?', options: {} },
          { id: 'find_prime', label: 'Primzahl finden', options: {} }
        ]
      }
    ];
  }

  /**
   * Get mode description for overlay
   * @param {string} modeId - mode identifier
   * @returns {string} description
   */
  getModeDescription(modeId) {
    const descriptions = {
      'random': 'Klassische Quadratwurzel-Aufgaben',
      '60up': 'Reihenfolge von 1² bis 25²',
      '60down': 'Reihenfolge von 25² bis 1²',
      'squareo': 'Quadratzahlen erkennen & Basis finden',
      'find_square': 'Quadratzahl aus Auswahl finden',
      'divisibility': 'Teilbarkeit durch 2-10 prüfen',
      'find_divisibles': 'Teilbare Zahlen finden',
      'prime_check': 'Primzahlen bis 100 erkennen',
      'find_prime': 'Primzahl aus Auswahl finden'
    };
    
    return descriptions[modeId] || 'Beschreibung folgt...';
  }

  /**
   * Handle mode selection from overlay
   * @param {string} modeId - selected mode
   * @param {object} options - mode options
   */
  selectMode(modeId, options) {
    if (window.mathSquareApp?.uiManager?.onModeSelect) {
      window.mathSquareApp.uiManager.onModeSelect(modeId, options);
      window.mathSquareApp.uiManager.setActivePill(modeId);
    }
    this.closeOverlay();
  }

  /**
   * Generate stats overlay
   * @param {object} data - stats data
   * @returns {string} HTML content
   */
  generateStatsOverlay(data) {
    return `
      <div class="overlay-header">
        <h2>📊 Statistiken</h2>
        <button class="close-btn" onclick="overlayManager.closeOverlay()">✕</button>
      </div>
      <div class="overlay-body">
        <p>Statistiken werden implementiert...</p>
      </div>
    `;
  }

  /**
   * Generate settings overlay
   * @param {object} data - settings data
   * @returns {string} HTML content
   */
  generateSettingsOverlay(data) {
    return `
      <div class="overlay-header">
        <h2>⚙️ Einstellungen</h2>
        <button class="close-btn" onclick="overlayManager.closeOverlay()">✕</button>
      </div>
      <div class="overlay-body">
        <p>Einstellungen werden implementiert...</p>
      </div>
    `;
  }

  /**
   * Generate fokus overlay
   * @param {object} data - fokus data
   * @returns {string} HTML content
   */
  generateFokusOverlay(data) {
    return `
      <div class="overlay-header">
        <h2>🎯 Fokus-Modus</h2>
        <button class="close-btn" onclick="overlayManager.closeOverlay()">✕</button>
      </div>
      <div class="overlay-body">
        <p>Fokus-Modus wird implementiert...</p>
      </div>
    `;
  }

  /**
   * Setup overlay-specific event listeners
   * @param {string} type - overlay type
   * @param {object} data - overlay data
   */
  setupOverlayEventListeners(type, data) {
    // Add any overlay-specific event listeners here
  }
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = OverlayManager;
}