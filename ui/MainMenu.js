/**
 * Main Menu System for MathSquare
 * Category-based navigation with no scrolling required
 */
class MainMenu {
  constructor(onModeSelect, onShowStatistics, onShowKnowledgeBase) {
    this.onModeSelect = onModeSelect;
    this.onShowStatistics = onShowStatistics;
    this.onShowKnowledgeBase = onShowKnowledgeBase;
    this.isVisible = false;
    this.currentCategory = null;
    
    this.categories = {
      'quadratwurzel': {
        title: '√ Quadratwurzel',
        color: '#4CAF50',
        icon: '√',
        modes: [
          { id: 'random', title: 'Zufällig', description: 'Gemischte Aufgaben' },
          { id: 'squareo', title: 'Squareo', description: 'Quadratzahl identifizieren' }
        ]
      },
      'quadratzahlen': {
        title: '² Quadratzahlen',
        color: '#2196F3', 
        icon: '²',
        modes: [
          { id: 'find_square', title: 'Quadratzahl finden', description: 'Welche Zahl ist eine Quadratzahl?' },
          { id: '60up', title: '60 aufwärts', description: 'Vom Kleineren zum Größeren' },
          { id: '60down', title: '60 abwärts', description: 'Vom Größeren zum Kleineren' },
          { id: '625', title: '625-Modus', description: 'Spezielle Aufgaben' },
          { id: 'fokus', title: 'Fokus', description: 'Schwerpunkt auf bestimmte Bereiche' }
        ]
      },
      'primzahlen': {
        title: '🔢 Primzahlen',
        color: '#FF9800',
        icon: 'P',
        modes: [
          { id: 'prime_check', title: 'Primzahl-Check', description: 'Ist die Zahl eine Primzahl?' },
          { id: 'find_prime', title: 'Primzahl finden', description: 'Welche Zahl ist eine Primzahl?' },
          { id: 'prime_between', title: 'Primzahl zwischen', description: 'Welche Primzahl liegt zwischen X und Y?' }
        ]
      },
      'teiler': {
        title: '÷ Teiler & Teilbarkeit',
        color: '#9C27B0',
        icon: '÷',
        modes: [
          { id: 'divisibility', title: 'Teilbarkeits-Check', description: 'Ist X durch Y teilbar?' },
          { id: 'find_divisibles', title: 'Vielfache finden', description: 'Welche Zahl ist durch X teilbar?' },
          { id: 'all_divisors', title: 'Alle Teiler', description: 'Gib alle Teiler von X an' },
          { id: 'digit_sum', title: 'Quersumme', description: 'Berechne die Quersumme' }
        ]
      }
    };
    
    this.createMainMenu();
  }

  /**
   * Create main menu overlay structure
   */
  createMainMenu() {
    // Main menu overlay
    this.menuOverlay = document.createElement('div');
    this.menuOverlay.className = 'main-menu-overlay';
    this.menuOverlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.9);
      backdrop-filter: blur(10px);
      z-index: 1000;
      display: none;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      padding: 20px;
    `;

    // Header
    const header = document.createElement('div');
    header.style.cssText = `
      text-align: center;
      margin-bottom: 30px;
      color: white;
    `;
    header.innerHTML = `
      <h1 style="margin: 0; font-size: 2.5em; font-weight: bold;">MathSquare</h1>
      <p style="margin: 10px 0 0 0; font-size: 1.2em; opacity: 0.8;">Wähle eine Kategorie</p>
      <button id="skipMainMenu" style="
        margin: 15px auto 0 auto; 
        background: rgba(255,255,255,0.1); 
        border: 2px solid rgba(255,255,255,0.3); 
        color: white; 
        padding: 8px 16px; 
        border-radius: 20px; 
        cursor: pointer; 
        font-size: 0.9em;
        display: block;
      ">↗️ Direkt zum klassischen Modus</button>
    `;

    // Add skip button listener
    setTimeout(() => {
      const skipBtn = document.getElementById('skipMainMenu');
      if (skipBtn) {
        skipBtn.addEventListener('click', () => {
          this.hide();
          if (this.onModeSelect) {
            this.onModeSelect('random');
          }
        });
      }
    }, 100);

    // Categories grid
    this.categoriesGrid = document.createElement('div');
    this.categoriesGrid.style.cssText = `
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px;
      max-width: 800px;
      width: 100%;
    `;

    // Create category cards
    Object.entries(this.categories).forEach(([key, category]) => {
      const card = this.createCategoryCard(key, category);
      this.categoriesGrid.appendChild(card);
    });

    // Footer with statistics and knowledge base
    const footer = document.createElement('div');
    footer.style.cssText = `
      margin-top: 40px;
      display: flex;
      gap: 20px;
    `;

    const statsButton = this.createFooterButton('📊 Statistiken', () => {
      this.hide();
      if (this.onShowStatistics) this.onShowStatistics();
    });

    const knowledgeButton = this.createFooterButton('📚 Wissensbereich', () => {
      this.hide();
      if (this.onShowKnowledgeBase) this.onShowKnowledgeBase();
    });

    footer.appendChild(statsButton);
    footer.appendChild(knowledgeButton);

    // Assemble menu
    this.menuOverlay.appendChild(header);
    this.menuOverlay.appendChild(this.categoriesGrid);
    this.menuOverlay.appendChild(footer);

    // Category submenu overlay
    this.submenuOverlay = document.createElement('div');
    this.submenuOverlay.className = 'submenu-overlay';
    this.submenuOverlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.9);
      backdrop-filter: blur(10px);
      z-index: 1001;
      display: none;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      padding: 20px;
    `;

    document.body.appendChild(this.menuOverlay);
    document.body.appendChild(this.submenuOverlay);

    // Close on background click
    this.menuOverlay.addEventListener('click', (e) => {
      if (e.target === this.menuOverlay) this.hide();
    });
    this.submenuOverlay.addEventListener('click', (e) => {
      if (e.target === this.submenuOverlay) this.hideSubmenu();
    });
  }

  /**
   * Create category card
   */
  createCategoryCard(key, category) {
    const card = document.createElement('div');
    card.style.cssText = `
      background: ${category.color};
      border-radius: 15px;
      padding: 25px;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s ease;
      color: white;
      min-height: 150px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      position: relative;
      overflow: hidden;
    `;

    card.innerHTML = `
      <div style="font-size: 3em; margin-bottom: 10px;">${category.icon}</div>
      <h3 style="margin: 0 0 10px 0; font-size: 1.3em;">${category.title}</h3>
      <p style="margin: 0; opacity: 0.9; font-size: 0.9em;">${category.modes.length} Modi verfügbar</p>
    `;

    // Hover effects
    card.addEventListener('mouseenter', () => {
      card.style.transform = 'scale(1.05)';
      card.style.boxShadow = '0 10px 25px rgba(0,0,0,0.3)';
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'scale(1)';
      card.style.boxShadow = 'none';
    });

    card.addEventListener('click', () => {
      this.showSubmenu(key, category);
    });

    return card;
  }

  /**
   * Create footer button
   */
  createFooterButton(text, onClick) {
    const button = document.createElement('button');
    button.textContent = text;
    button.style.cssText = `
      background: rgba(255,255,255,0.1);
      border: 2px solid rgba(255,255,255,0.3);
      color: white;
      padding: 12px 24px;
      border-radius: 25px;
      cursor: pointer;
      font-size: 1em;
      transition: all 0.3s ease;
    `;

    button.addEventListener('mouseenter', () => {
      button.style.background = 'rgba(255,255,255,0.2)';
      button.style.borderColor = 'rgba(255,255,255,0.5)';
    });

    button.addEventListener('mouseleave', () => {
      button.style.background = 'rgba(255,255,255,0.1)';
      button.style.borderColor = 'rgba(255,255,255,0.3)';
    });

    button.addEventListener('click', onClick);
    return button;
  }

  /**
   * Show category submenu
   */
  showSubmenu(categoryKey, category) {
    this.currentCategory = categoryKey;
    
    // Clear previous content
    this.submenuOverlay.innerHTML = '';

    // Header with back button
    const header = document.createElement('div');
    header.style.cssText = `
      text-align: center;
      margin-bottom: 30px;
      color: white;
      position: relative;
      width: 100%;
    `;

    const backButton = document.createElement('button');
    backButton.innerHTML = '← Zurück';
    backButton.style.cssText = `
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: 2px solid white;
      color: white;
      padding: 8px 16px;
      border-radius: 20px;
      cursor: pointer;
      font-size: 1em;
    `;
    backButton.addEventListener('click', () => this.hideSubmenu());

    header.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: center; position: relative;">
        <div style="font-size: 2em; margin-right: 15px;">${category.icon}</div>
        <h2 style="margin: 0; font-size: 2em;">${category.title}</h2>
      </div>
    `;
    header.insertBefore(backButton, header.firstChild);

    // Modes grid
    const modesGrid = document.createElement('div');
    modesGrid.style.cssText = `
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 15px;
      max-width: 900px;
      width: 100%;
    `;

    category.modes.forEach(mode => {
      const modeCard = this.createModeCard(mode, category.color);
      modesGrid.appendChild(modeCard);
    });

    this.submenuOverlay.appendChild(header);
    this.submenuOverlay.appendChild(modesGrid);
    
    this.submenuOverlay.style.display = 'flex';
  }

  /**
   * Create mode card
   */
  createModeCard(mode, categoryColor) {
    const card = document.createElement('div');
    card.style.cssText = `
      background: rgba(255,255,255,0.1);
      border: 2px solid rgba(255,255,255,0.2);
      border-radius: 12px;
      padding: 20px;
      cursor: pointer;
      transition: all 0.3s ease;
      color: white;
      text-align: center;
      backdrop-filter: blur(5px);
    `;

    card.innerHTML = `
      <h3 style="margin: 0 0 10px 0; color: ${categoryColor}; font-size: 1.2em;">${mode.title}</h3>
      <p style="margin: 0; opacity: 0.8; font-size: 0.9em; line-height: 1.4;">${mode.description}</p>
    `;

    card.addEventListener('mouseenter', () => {
      card.style.background = 'rgba(255,255,255,0.15)';
      card.style.borderColor = categoryColor;
      card.style.transform = 'translateY(-2px)';
    });

    card.addEventListener('mouseleave', () => {
      card.style.background = 'rgba(255,255,255,0.1)';
      card.style.borderColor = 'rgba(255,255,255,0.2)';
      card.style.transform = 'translateY(0)';
    });

    card.addEventListener('click', () => {
      if (this.onModeSelect) {
        this.onModeSelect(mode.id);
      }
      this.hide();
    });

    return card;
  }

  /**
   * Show main menu
   */
  show() {
    this.isVisible = true;
    this.menuOverlay.style.display = 'flex';
    
    // Animate in
    setTimeout(() => {
      this.menuOverlay.style.opacity = '1';
    }, 10);
  }

  /**
   * Hide main menu
   */
  hide() {
    this.isVisible = false;
    this.menuOverlay.style.display = 'none';
    this.hideSubmenu();
  }

  /**
   * Hide submenu and show main menu
   */
  hideSubmenu() {
    this.submenuOverlay.style.display = 'none';
    this.currentCategory = null;
  }

  /**
   * Toggle menu visibility
   */
  toggle() {
    if (this.isVisible) {
      this.hide();
    } else {
      this.show();
    }
  }
}