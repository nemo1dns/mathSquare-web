// iPhone Viewport Simulator - Add to dev tools or create separate test page

class iPhoneSimulator {
  constructor() {
    this.devices = {
      'iphone-se-1': { width: 320, height: 568, name: 'iPhone SE (1st gen)' },
      'iphone-se-2': { width: 375, height: 667, name: 'iPhone SE (2nd/3rd gen)' },
      'iphone-12-mini': { width: 375, height: 812, name: 'iPhone 12 mini' },
      'iphone-12': { width: 390, height: 844, name: 'iPhone 12/13/14' },
      'iphone-12-pro': { width: 393, height: 852, name: 'iPhone 12 Pro' },
      'iphone-14-plus': { width: 428, height: 926, name: 'iPhone 14 Plus' },
      'iphone-14-pro-max': { width: 430, height: 932, name: 'iPhone 14 Pro Max' }
    };
    
    this.createSimulator();
  }
  
  createSimulator() {
    // Create simulator controls
    const controls = document.createElement('div');
    controls.id = 'iphone-simulator';
    controls.style.cssText = `
      position: fixed;
      top: 10px;
      right: 10px;
      z-index: 10000;
      background: rgba(0,0,0,0.9);
      color: white;
      padding: 10px;
      border-radius: 8px;
      font-family: monospace;
      font-size: 12px;
    `;
    
    let html = '<div><strong>📱 iPhone Simulator</strong></div>';
    html += '<div style="margin: 8px 0;">Current: <span id="current-device">Desktop</span></div>';
    
    Object.keys(this.devices).forEach(deviceId => {
      const device = this.devices[deviceId];
      html += `<button onclick="window.iPhoneSimulator.setDevice('${deviceId}')" 
                style="display:block;width:100%;margin:2px 0;padding:4px;background:#333;color:white;border:1px solid #666;border-radius:4px;cursor:pointer;">
                ${device.name}<br><small>${device.width}×${device.height}</small>
               </button>`;
    });
    
    html += `<button onclick="window.iPhoneSimulator.resetDevice()" 
              style="display:block;width:100%;margin:8px 0 2px 0;padding:4px;background:#666;color:white;border:1px solid #888;border-radius:4px;cursor:pointer;">
              🖥️ Reset to Desktop
             </button>`;
    
    controls.innerHTML = html;
    document.body.appendChild(controls);
    
    // Add viewport info
    this.addViewportInfo();
    
    window.iPhoneSimulator = this;
  }
  
  setDevice(deviceId) {
    const device = this.devices[deviceId];
    if (!device) return;
    
    // Simulate device viewport
    const viewport = document.querySelector('meta[name="viewport"]');
    if (viewport) {
      viewport.content = `width=${device.width}, initial-scale=1.0, maximum-scale=1.0, user-scalable=no`;
    }
    
    // Set body dimensions (for dev simulation)
    document.body.style.width = device.width + 'px';
    document.body.style.height = device.height + 'px';
    document.body.style.maxWidth = device.width + 'px';
    document.body.style.maxHeight = device.height + 'px';
    document.body.style.overflow = 'hidden';
    
    // Update current device display
    document.getElementById('current-device').textContent = device.name;
    
    console.log(`📱 Simulating ${device.name} (${device.width}×${device.height})`);
    
    // Trigger resize event
    window.dispatchEvent(new Event('resize'));
  }
  
  resetDevice() {
    // Reset viewport
    const viewport = document.querySelector('meta[name="viewport"]');
    if (viewport) {
      viewport.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover';
    }
    
    // Reset body styles
    document.body.style.width = '';
    document.body.style.height = '';
    document.body.style.maxWidth = '';
    document.body.style.maxHeight = '';
    document.body.style.overflow = '';
    
    document.getElementById('current-device').textContent = 'Desktop';
    
    // Trigger resize event
    window.dispatchEvent(new Event('resize'));
  }
  
  addViewportInfo() {
    const info = document.createElement('div');
    info.id = 'viewport-info';
    info.style.cssText = `
      position: fixed;
      bottom: 10px;
      right: 10px;
      z-index: 10000;
      background: rgba(0,0,0,0.8);
      color: white;
      padding: 8px;
      border-radius: 4px;
      font-family: monospace;
      font-size: 11px;
    `;
    
    this.updateViewportInfo();
    document.body.appendChild(info);
    
    // Update on resize
    window.addEventListener('resize', () => this.updateViewportInfo());
  }
  
  updateViewportInfo() {
    const info = document.getElementById('viewport-info');
    if (info) {
      info.innerHTML = `
        Screen: ${screen.width}×${screen.height}<br>
        Window: ${window.innerWidth}×${window.innerHeight}<br>
        Device Pixel Ratio: ${window.devicePixelRatio || 1}<br>
        Orientation: ${window.innerHeight > window.innerWidth ? 'Portrait' : 'Landscape'}
      `;
    }
  }
}

// Auto-initialize on desktop for testing
if (window.innerWidth > 480) {
  document.addEventListener('DOMContentLoaded', () => {
    new iPhoneSimulator();
  });
}

// Add CSS for mobile viewport debugging
const debugCSS = `
/* Viewport debugging helper */
body.debug-viewport::before {
  content: 'Screen: ' attr(data-screen-size) ' | Viewport: ' attr(data-viewport-size);
  position: fixed;
  top: 0;
  left: 0;
  background: rgba(255, 0, 0, 0.8);
  color: white;
  padding: 4px 8px;
  font-size: 10px;
  z-index: 9999;
  font-family: monospace;
}
`;

const style = document.createElement('style');
style.textContent = debugCSS;
document.head.appendChild(style);