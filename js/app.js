import { initializeToolbar } from './toolbar.js';
import { initializeElements } from './layers.js';
import { initializeCanvas } from './canvas.js';
import { initializeProperties } from './properties.js';
import { initializeExport } from './export.js';
import { ExportManager } from './export-manager.js';
import { EffectsManager } from './effects/effects-manager.js';
import { initializePresets } from './presets.js';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize managers globally
  window.exportManager = new ExportManager();
  window.effectsManager = new EffectsManager();
  
  // Create layer manager 
  window.loadingScreenManager = {
    components: [],
    settings: {
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      backdropFilter: 'none',
      filterIntensity: 5,
      transitionDuration: 500,
      showLogo: false,
      logoSize: 200,
      logoSrc: null,
      logoUrl: null,
      endTransition: 'fade-out',
      blindsCount: 12,
      pixelSize: 40,
      pixelateMethod: 'fade',
    },
    
    addComponent(type, properties) {
      const id = Date.now();
      this.components.push({
        id,
        type,
        properties: properties || {}
      });
      return id;
    },
    
    updateComponent(id, properties) {
      const component = this.components.find(c => c.id === id);
      if (component) {
        component.properties = { ...component.properties, ...properties };
        this.notifyChange();
      }
    },
    
    removeComponent(id) {
      this.components = this.components.filter(c => c.id !== id);
      this.notifyChange();
    },
    
    updateSettings(settings) {
      this.settings = { ...this.settings, ...settings };
      this.notifyChange();
      this.applySettings();
    },
    
    applySettings() {
      const container = document.querySelector('.loading-screen-container');
      if (!container) return;
      
      const { backgroundColor, backdropFilter, filterIntensity } = this.settings;
      const hasPillReveal = this.components.some(c => c.type === 'pill-reveal');
      container.style.backgroundColor = hasPillReveal ? 'transparent' : backgroundColor;
      
      if (backdropFilter === 'blur') {
        container.style.backdropFilter = `blur(${filterIntensity}px)`;
        container.style.mixBlendMode = 'normal';
      } else if (backdropFilter === 'grayscale') {
        container.style.backdropFilter = `grayscale(${filterIntensity / 10})`;
        container.style.mixBlendMode = 'normal';
      } else if (backdropFilter === 'mix-blend-difference') {
        container.style.backdropFilter = 'none';
        container.style.mixBlendMode = 'difference';
      } else {
        container.style.backdropFilter = 'none';
        container.style.mixBlendMode = 'normal';
      }
      
      const logoContainer = document.querySelector('.logo-container');
      const activeLogoSrc = this.settings.logoUrl || this.settings.logoSrc;

      if (this.settings.showLogo) {
        if (!logoContainer) {
          const newLogoContainer = document.createElement('div');
          newLogoContainer.className = 'logo-container';
          
          if (activeLogoSrc) {
            const logoImg = document.createElement('img');
            logoImg.src = activeLogoSrc;
            logoImg.alt = 'Logo';
            logoImg.style.maxWidth = `${this.settings.logoSize}px`;
            logoImg.style.maxHeight = `${this.settings.logoSize}px`;
            newLogoContainer.appendChild(logoImg);
          }
          
          const content = document.querySelector('.loading-screen-content');
          if (content) content.insertBefore(newLogoContainer, content.firstChild);
          else container.prepend(newLogoContainer);
        } else {
          const logoImg = logoContainer.querySelector('img');
          if (logoImg) {
            logoImg.src = activeLogoSrc || '';
            logoImg.style.maxWidth = `${this.settings.logoSize}px`;
            logoImg.style.maxHeight = `${this.settings.logoSize}px`;
          } else if (activeLogoSrc) {
            const newLogoImg = document.createElement('img');
            newLogoImg.src = activeLogoSrc;
            newLogoImg.alt = 'Logo';
            newLogoImg.style.maxWidth = `${this.settings.logoSize}px`;
            newLogoImg.style.maxHeight = `${this.settings.logoSize}px`;
            logoContainer.appendChild(newLogoImg);
          }
        }
      } else if (logoContainer) {
        logoContainer.remove();
      }
    },
    
    notifyChange() {
      window.dispatchEvent(new CustomEvent('loadingscreenupdate'));
    }
  };

  // Initialize all modules
  initializeElements();
  initializeToolbar();
  initializeCanvas();
  initializeProperties();
  initializeExport();
  initializePresets();
  
  // Add website URL loading functionality
  const websiteUrl = document.getElementById('website-url');
  const loadWebsiteBtn = document.getElementById('load-website-btn');
  const websitePreview = document.getElementById('website-preview');
  
  loadWebsiteBtn.addEventListener('click', () => {
    const url = websiteUrl.value;
    if (url) {
      try {
        // Validate URL format
        new URL(url);
        websitePreview.src = url;
      } catch (e) {
        alert('Please enter a valid URL (including http:// or https://)');
      }
    }
  });
  
  // Initialize loading screen container
  const loadingScreenContainer = document.querySelector('.loading-screen-container');
  if (loadingScreenContainer) {
    loadingScreenContainer.innerHTML = `
      <div class="loading-screen-content">
        <!-- Components will be added here -->
      </div>
    `;
    
    // Apply initial settings
    window.loadingScreenManager.applySettings();
  }
  
  // Add 3D toggle functionality
  const toggle3dBtn = document.getElementById('toggle-3d-btn');
  const monitorContainer = document.querySelector('.monitor-container');

  if (toggle3dBtn && monitorContainer) {
    toggle3dBtn.addEventListener('click', () => {
      const is3d = monitorContainer.classList.toggle('perspective-mode');
      toggle3dBtn.classList.toggle('active', is3d);
    });
  }

  // Add remove component button functionality
  const removeComponentBtn = document.getElementById('remove-component-btn');

  if (removeComponentBtn) {
    // Initially disable the button if no component exists
    updateRemoveButtonState();
    
    removeComponentBtn.addEventListener('click', () => {
      removeCurrentComponent();
    });
  }
  
  // Function to remove the current component
  function removeCurrentComponent() {
    const loadingScreenContent = document.querySelector('.loading-screen-content');
    
    if (!loadingScreenContent) return;
    
    // Clear the loading screen content
    loadingScreenContent.innerHTML = '';
    
    // Clear the components array
    window.loadingScreenManager.components = [];
    
    // Clear the component-specific options panel
    const componentOptions = document.querySelector('.component-specific-options');
    if (componentOptions) {
      componentOptions.innerHTML = '';
    }
    
    // Notify system of the change
    window.loadingScreenManager.notifyChange();
    
    // Update remove button state
    updateRemoveButtonState();
    updateTransitionControlsForPill();
    // Stop simulation if needed
    checkAndManageSimulation();
  }
  
  // Function to update remove button state based on existing components
  function updateRemoveButtonState() {
    const removeComponentBtn = document.getElementById('remove-component-btn');
    if (!removeComponentBtn) return;
    
    // Enable/disable based on whether there are components
    const hasComponents = window.loadingScreenManager.components.length > 0;
    removeComponentBtn.disabled = !hasComponents;
    removeComponentBtn.title = hasComponents ? 'Remove current component' : 'No component to remove';
  }

  // Helper: enable/disable and hide transition controls when pill reveal is present
  function updateTransitionControlsForPill() {
    const hasPill = window.loadingScreenManager.components.some(c => c.type === 'pill-reveal');

    const endTransitionSelectEl = document.querySelector('[data-prop="end-transition"]');
    const endTransitionProperty = endTransitionSelectEl ? endTransitionSelectEl.closest('.property') : null;

    const durationInputEl = document.querySelector('[data-prop="transition-duration"]');
    const durationProperty = durationInputEl ? durationInputEl.closest('.property') : null;

    const blindsProperty = document.querySelector('.blinds-control');
    const pixelateProperty = document.querySelector('.pixelate-control');

    const previewBtnEl = document.querySelector('.preview-transition-btn');
    const previewProperty = previewBtnEl ? previewBtnEl.closest('.property') : null;

    const toggleDisabled = (el, disabled) => {
      if (!el) return;
      if (disabled) {
        el.classList.add('disabled');
        const inputs = el.querySelectorAll('input, select, button');
        inputs.forEach(i => i.disabled = true);
      } else {
        el.classList.remove('disabled');
        const inputs = el.querySelectorAll('input, select, button');
        inputs.forEach(i => i.disabled = false);
      }
    };

    const toggleHidden = (el, hidden) => {
      if (!el) return;
      el.style.display = hidden ? 'none' : '';
    };

    if (hasPill) {
      // Disable and hide all default transition UI when pill reveal is active
      if (endTransitionSelectEl) {
        endTransitionSelectEl.disabled = true;
        endTransitionSelectEl.title = 'Disabled when Inline Pill Reveal is used';
      }
      toggleHidden(endTransitionProperty, true);

      if (durationInputEl) {
        durationInputEl.disabled = true;
      }
      toggleHidden(durationProperty, true);

      toggleDisabled(blindsProperty, true);
      toggleHidden(blindsProperty, true);

      toggleDisabled(pixelateProperty, true);
      toggleHidden(pixelateProperty, true);

      if (previewBtnEl) {
        previewBtnEl.disabled = true;
        previewBtnEl.title = 'Disabled when Inline Pill Reveal is used';
      }
      toggleHidden(previewProperty, true);

      // Keep an internal fallback transition value but it is ignored when pill is present
      window.loadingScreenManager.settings.endTransition = window.loadingScreenManager.settings.endTransition || 'fade-out';
    } else {
      // Re-enable and show default transition controls when pill reveal is not used
      if (endTransitionSelectEl) {
        endTransitionSelectEl.disabled = false;
        endTransitionSelectEl.title = '';
      }
      toggleHidden(endTransitionProperty, false);

      if (durationInputEl) {
        durationInputEl.disabled = false;
      }
      toggleHidden(durationProperty, false);

      toggleDisabled(blindsProperty, false);
      toggleHidden(blindsProperty, false);

      toggleDisabled(pixelateProperty, false);
      toggleHidden(pixelateProperty, false);

      if (previewBtnEl) {
        previewBtnEl.disabled = false;
        previewBtnEl.title = '';
      }
      toggleHidden(previewProperty, false);
    }
  }
  
  // Listen for component creations to update remove button state
  window.addEventListener('createcomponent', () => {
    updateRemoveButtonState();
    updateTransitionControlsForPill();
  });
  
  // Create component from element type
  window.addEventListener('createcomponent', (e) => {
    const { type, properties } = e.detail;
    const loadingScreenContent = document.querySelector('.loading-screen-content');
    
    if (!loadingScreenContent) return;
    
    // Clear existing components before adding a new one
    loadingScreenContent.innerHTML = '';
    
    // Also clear the components array to ensure we only keep the current component
    window.loadingScreenManager.components = [];
    
    let component;
    
    switch (type) {
      case 'circle-spinner':
        component = document.createElement('div');
        component.className = 'loading-component circle-spinner';
        break;
        
      case 'dots-spinner':
        component = document.createElement('div');
        component.className = 'loading-component dots-spinner';
        component.innerHTML = `
          <div class="dot"></div>
          <div class="dot"></div>
          <div class="dot"></div>
        `;
        break;
        
      case 'blocks-spinner':
        component = document.createElement('div');
        component.className = 'loading-component blocks-spinner';
        // Default 3x3 grid
        component.innerHTML = `
          <div class="block"></div>
          <div class="block"></div>
          <div class="block"></div>
          <div class="block"></div>
          <div class="block"></div>
          <div class="block"></div>
          <div class="block"></div>
          <div class="block"></div>
          <div class="block"></div>
        `;
        component.style.display = 'grid';
        component.style.gridTemplateColumns = 'repeat(3, 1fr)';
        component.style.gap = '4px';
        break;
        
      case 'activity-indicator':
        component = document.createElement('div');
        component.className = 'loading-component activity-indicator';
        component.innerHTML = `
          <div class="spinner">
            <div class="spinner-item"></div>
            <div class="spinner-item"></div>
            <div class="spinner-item"></div>
            <div class="spinner-item"></div>
            <div class="spinner-item"></div>
            <div class="spinner-item"></div>
            <div class="spinner-item"></div>
            <div class="spinner-item"></div>
            <div class="spinner-item"></div>
            <div class="spinner-item"></div>
            <div class="spinner-item"></div>
            <div class="spinner-item"></div>
          </div>
        `;
        break;
      
      case 'pulse-rings':
        component = document.createElement('div');
        component.className = 'loading-component pulse-rings';
        component.innerHTML = `
          <div class="ring"></div>
          <div class="ring"></div>
          <div class="ring"></div>
        `;
        break;

      case 'wave-bars':
        component = document.createElement('div');
        component.className = 'loading-component wave-bars';
        component.innerHTML = `
          <div class="bar"></div>
          <div class="bar"></div>
          <div class="bar"></div>
          <div class="bar"></div>
          <div class="bar"></div>
        `;
        break;

      case 'linear-progress':
        component = document.createElement('div');
        component.className = 'loading-component linear-progress';
        component.innerHTML = `<div class="bar"></div>`;
        break;
        
      case 'rainbow-progress':
        component = document.createElement('div');
        component.className = 'loading-component rainbow-progress';
        component.innerHTML = `<div class="bar"></div>`;
        break;
        
      case 'loading-text':
        component = document.createElement('div');
        component.className = 'loading-component loading-text';
        component.textContent = 'Loading';
        break;
        
      case 'percentage-text':
        component = document.createElement('div');
        component.className = 'loading-component percentage-text';
        component.textContent = '0%';
        component.dataset.showPercent = 'true';
        break;
      case 'fullscreen-progress':
        component = document.createElement('div');
        component.className = 'loading-component fullscreen-progress';
        component.innerHTML = `<div class="bar"></div>`;
        break;
      case 'pill-reveal':
        component = document.createElement('div');
        component.className = 'loading-component pill-reveal-container';
        component.innerHTML = `
          <div class="pill-hole">
              <div class="pill-fill"></div>
              <div class="pill-text"></div>
          </div>
        `;
        // Apply default inline styles so it looks correct immediately
        component.style.setProperty('--overlay-bg', '#111111');
        component.style.setProperty('--pill-width', '18rem');
        component.style.setProperty('--pill-height', '4rem');
        component.style.setProperty('--pill-radius', '1rem');
        component.style.setProperty('--reveal-delay', '3s');
        component.style.setProperty('--reveal-duration', '2s');
        component.style.setProperty('--reveal-to-fill', '1');
        break;
      case 'custom-image':
        component = document.createElement('div');
        component.className = 'loading-component custom-image-container position-center';
        
        // Create placeholder for image upload
        const placeholder = document.createElement('div');
        placeholder.className = 'custom-image-placeholder';
        placeholder.innerHTML = `
          <svg viewBox="0 0 24 24">
            <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" stroke-width="2" fill="none"/>
            <path d="M12 7v10M7 12h10" stroke="currentColor" stroke-width="2"/>
          </svg>
          <span>Image</span>
        `;
        
        // Add hidden file input
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = 'image/*';
        fileInput.style.display = 'none';
        
        // Trigger file upload when placeholder is clicked
        placeholder.addEventListener('click', () => {
          fileInput.click();
        });
        
        // Handle file selection
        fileInput.addEventListener('change', (e) => {
          if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
              // Remove placeholder
              placeholder.remove();
              
              // Create and add image
              const img = document.createElement('img');
              img.className = 'custom-image';
              img.src = event.target.result;
              component.appendChild(img);
              
              // Save image data to component properties
              window.loadingScreenManager.updateComponent(
                parseInt(component.dataset.componentId),
                { 'image-src': event.target.result }
              );
            };
            reader.readAsDataURL(e.target.files[0]);
          }
        });
        
        component.appendChild(placeholder);
        component.appendChild(fileInput);
        break;
      case 'liquid-wave':
        component = document.createElement('div');
        component.className = 'loading-component liquid-wave';
        component.innerHTML = `
          <div class="wave-container">
            <div class="wave"></div>
          </div>
        `;
        break;
        
      case 'tile-mosaic':
        component = document.createElement('div');
        component.className = 'loading-component tile-mosaic';
        for (let i = 0; i < 100; i++) {
          const tile = document.createElement('div');
          tile.className = 'tile';
          component.appendChild(tile);
        }
        break;
        
      case 'scanning-laser':
        component = document.createElement('div');
        component.className = 'loading-component scanning-laser';
        component.innerHTML = `<div class="laser-line"></div>`;
        break;

      case 'circular-progress':
        component = document.createElement('div');
        component.className = 'loading-component circular-progress';
        component.innerHTML = `
          <svg viewBox="0 0 100 100">
            <circle class="background" cx="50" cy="50" r="40" />
            <circle class="progress" cx="50" cy="50" r="40" />
          </svg>
        `;
        break;
    }
    
    if (component) {
      // Add component to manager
      const componentId = window.loadingScreenManager.addComponent(type, properties);
      component.dataset.componentId = componentId;

      // If we provided properties, apply them immediately
      if (properties) {
        Object.entries(properties).forEach(([prop, val]) => {
          applyComponentProperties(component, prop, val);
        });
      }
      
      // Add selection handling
      component.addEventListener('click', (e) => {
        e.stopPropagation();
        
        // Deselect all components
        document.querySelectorAll('.loading-component').forEach(comp => {
          comp.classList.remove('selected');
        });
        
        // Select this component
        component.classList.add('selected');
        
        // Update properties panel for this component
        updateComponentPropertiesPanel(type, properties || window.loadingScreenManager.components.find(c => c.id === componentId)?.properties);
      });
      
      // Add to DOM
      loadingScreenContent.appendChild(component);
      
      // Select the new component
      component.click();
      
      // Update remove button state after adding component
      updateRemoveButtonState();
      updateTransitionControlsForPill();
      // Check if we need to start progress simulation
      checkAndManageSimulation();
    }
  });
  
  // Initialize component-specific properties panel
  function updateComponentPropertiesPanel(type, existingProps = {}) {
    const componentOptions = document.querySelector('.component-specific-options');
    if (!componentOptions) return;
    
    switch (type) {
      case 'circle-spinner':
        componentOptions.innerHTML = `
          <div class="property">
            <label>Spinner Size</label>
            <input type="range" data-prop="spinner-size" min="20" max="100" value="${existingProps['spinner-size'] || 48}">
          </div>
          <div class="property">
            <label>Spinner Color</label>
            <input type="color" data-prop="spinner-color" value="${existingProps['spinner-color'] || '#ffffff'}">
          </div>
          <div class="property">
            <label>Spinner Speed</label>
            <input type="range" data-prop="spinner-speed" min="0.5" max="3" step="0.1" value="${existingProps['spinner-speed'] || 1}">
          </div>
        `;
        break;
        
      case 'dots-spinner':
        componentOptions.innerHTML = `
          <div class="property">
            <label>Dot Size</label>
            <input type="range" data-prop="dot-size" min="4" max="20" value="${existingProps['dot-size'] || 12}">
          </div>
          <div class="property">
            <label>Dot Color</label>
            <input type="color" data-prop="dot-color" value="${existingProps['dot-color'] || '#ffffff'}">
          </div>
          <div class="property">
            <label>Animation Speed</label>
            <input type="range" data-prop="animation-speed" min="0.5" max="3" step="0.1" value="${existingProps['animation-speed'] || 1.4}">
          </div>
        `;
        break;
        
      case 'blocks-spinner':
        componentOptions.innerHTML = `
          <div class="property">
            <label>Block Size</label>
            <input type="range" data-prop="block-size" min="4" max="20" value="${existingProps['block-size'] || 12}">
          </div>
          <div class="property">
            <label>Block Color</label>
            <input type="color" data-prop="block-color" value="${existingProps['block-color'] || '#ffffff'}">
          </div>
          <div class="property">
            <label>Animation Speed</label>
            <input type="range" data-prop="animation-speed" min="0.5" max="3" step="0.1" value="${existingProps['animation-speed'] || 1.8}">
          </div>
          <div class="property">
            <label>Grid Size</label>
            <select data-prop="grid-size">
              <option value="2" ${existingProps['grid-size'] == 2 ? 'selected' : ''}>2×2</option>
              <option value="3" ${!existingProps['grid-size'] || existingProps['grid-size'] == 3 ? 'selected' : ''}>3×3</option>
              <option value="4" ${existingProps['grid-size'] == 4 ? 'selected' : ''}>4×4</option>
              <option value="5" ${existingProps['grid-size'] == 5 ? 'selected' : ''}>5×5</option>
            </select>
          </div>
          <div class="property">
            <label>Grid Gap</label>
            <input type="range" data-prop="grid-gap" min="2" max="10" value="${existingProps['grid-gap'] || 4}">
          </div>
        `;
        break;
        
      case 'linear-progress':
        componentOptions.innerHTML = `
          <div class="property">
            <label>Progress Bar Width</label>
            <input type="range" data-prop="progress-width" min="100" max="400" value="${existingProps['progress-width'] || 240}">
          </div>
          <div class="property">
            <label>Progress Bar Height</label>
            <input type="range" data-prop="progress-height" min="2" max="10" value="${existingProps['progress-height'] || 4}">
          </div>
          <div class="property">
            <label>Bar Color</label>
            <input type="color" data-prop="bar-color" value="${existingProps['bar-color'] || '#ffffff'}">
          </div>
          <div class="property">
            <label>Animation Speed</label>
            <input type="range" data-prop="animation-speed" min="0.5" max="3" step="0.1" value="${existingProps['animation-speed'] || 2}">
          </div>
        `;
        break;
        
      case 'rainbow-progress':
        componentOptions.innerHTML = `
          <div class="property">
            <label>Progress Bar Width</label>
            <input type="range" data-prop="progress-width" min="100" max="400" value="240">
          </div>
          <div class="property">
            <label>Progress Bar Height</label>
            <input type="range" data-prop="progress-height" min="2" max="20" value="8">
          </div>
          <div class="property">
            <label>Background Color</label>
            <input type="color" data-prop="bg-color" value="#333333">
          </div>
          <div class="property">
            <label>Color Scheme</label>
            <select data-prop="color-scheme">
              <option value="rainbow">Rainbow</option>
              <option value="sunset">Sunset</option>
              <option value="ocean">Ocean</option>
              <option value="neon">Neon</option>
            </select>
          </div>
          <div class="property">
            <label>Animation Speed</label>
            <input type="range" data-prop="animation-speed" min="0.5" max="5" step="0.1" value="3">
          </div>
        `;
        break;
        
      case 'loading-text':
        componentOptions.innerHTML = `
          <div class="property">
            <label>Text Content</label>
            <input type="text" data-prop="text-content" value="${existingProps['text-content'] || 'Loading'}">
          </div>
          <div class="property">
            <label>Font Size</label>
            <input type="range" data-prop="font-size" min="12" max="40" value="${existingProps['font-size'] || 20}">
          </div>
          <div class="property">
            <label>Font Family</label>
            <select data-prop="font-family">
              <option value="Arial, sans-serif" ${existingProps['font-family'] == 'Arial, sans-serif' ? 'selected' : ''}>Arial</option>
              <option value="'Times New Roman', serif" ${existingProps['font-family'] == "'Times New Roman', serif" ? 'selected' : ''}>Times New Roman</option>
              <option value="Georgia, serif" ${existingProps['font-family'] == 'Georgia, serif' ? 'selected' : ''}>Georgia</option>
              <option value="'Courier New', monospace" ${existingProps['font-family'] == "'Courier New', monospace" ? 'selected' : ''}>Courier New</option>
              <option value="'Segoe UI', sans-serif" ${existingProps['font-family'] == "'Segoe UI', sans-serif" ? 'selected' : ''}>Segoe UI</option>
              <option value="'Roboto', sans-serif" ${existingProps['font-family'] == "'Roboto', sans-serif" ? 'selected' : ''}>Roboto</option>
              <option value="'Open Sans', sans-serif" ${existingProps['font-family'] == "'Open Sans', sans-serif" ? 'selected' : ''}>Open Sans</option>
              <option value="'Manrope', sans-serif" ${existingProps['font-family'] == "'Manrope', sans-serif" ? 'selected' : ''}>Manrope</option>
              <option value="'Poppins', sans-serif" ${existingProps['font-family'] == "'Poppins', sans-serif" ? 'selected' : ''}>Poppins</option>
              <option value="'Montserrat', sans-serif" ${existingProps['font-family'] == "'Montserrat', sans-serif" ? 'selected' : ''}>Montserrat</option>
              <option value="'Inter', sans-serif" ${existingProps['font-family'] == "'Inter', sans-serif" ? 'selected' : ''}>Inter</option>
              <option value="'Raleway', sans-serif" ${existingProps['font-family'] == "'Raleway', sans-serif" ? 'selected' : ''}>Raleway</option>
              <option value="'Source Sans Pro', sans-serif" ${existingProps['font-family'] == "'Source Sans Pro', sans-serif" ? 'selected' : ''}>Source Sans Pro</option>
              <option value="'Nunito', sans-serif" ${existingProps['font-family'] == "'Nunito', sans-serif" ? 'selected' : ''}>Nunito</option>
              <option value="'Funnel Display', sans-serif" ${existingProps['font-family'] == "'Funnel Display', sans-serif" ? 'selected' : ''}>Funnel Display</option>
            </select>
          </div>
          <div class="property">
            <label>Text Color</label>
            <input type="color" data-prop="text-color" value="${existingProps['text-color'] || '#ffffff'}">
          </div>
          <div class="property">
            <label>Text Transform</label>
            <select data-prop="text-transform">
              <option value="none" ${existingProps['text-transform'] == 'none' ? 'selected' : ''}>Normal</option>
              <option value="uppercase" ${existingProps['text-transform'] == 'uppercase' ? 'selected' : ''}>Uppercase</option>
              <option value="lowercase" ${existingProps['text-transform'] == 'lowercase' ? 'selected' : ''}>Lowercase</option>
            </select>
          </div>
          <div class="property">
            <label>Position</label>
            <select data-prop="text-position">
              <option value="center" ${existingProps['text-position'] == 'center' ? 'selected' : ''}>Center</option>
              <option value="top" ${existingProps['text-position'] == 'top' ? 'selected' : ''}>Top</option>
              <option value="bottom" ${existingProps['text-position'] == 'bottom' ? 'selected' : ''}>Bottom</option>
              <option value="top-left" ${existingProps['text-position'] == 'top-left' ? 'selected' : ''}>Top Left</option>
              <option value="top-right" ${existingProps['text-position'] == 'top-right' ? 'selected' : ''}>Top Right</option>
              <option value="bottom-left" ${existingProps['text-position'] == 'bottom-left' ? 'selected' : ''}>Bottom Left</option>
              <option value="bottom-right" ${existingProps['text-position'] == 'bottom-right' ? 'selected' : ''}>Bottom Right</option>
            </select>
          </div>
        `;
        break;
        
      case 'percentage-text':
        componentOptions.innerHTML = `
          <div class="property">
            <label>Font Size</label>
            <input type="range" data-prop="font-size" min="16" max="240" value="${existingProps['font-size'] || 32}">
          </div>
          <div class="property">
            <label>Font Family</label>
            <select data-prop="font-family">
              <option value="Arial, sans-serif" ${existingProps['font-family'] == 'Arial, sans-serif' ? 'selected' : ''}>Arial</option>
              <option value="'Times New Roman', serif" ${existingProps['font-family'] == "'Times New Roman', serif" ? 'selected' : ''}>Times New Roman</option>
              <option value="Georgia, serif" ${existingProps['font-family'] == 'Georgia, serif' ? 'selected' : ''}>Georgia</option>
              <option value="'Courier New', monospace" ${existingProps['font-family'] == "'Courier New', monospace" ? 'selected' : ''}>Courier New</option>
              <option value="'Segoe UI', sans-serif" ${existingProps['font-family'] == "'Segoe UI', sans-serif" ? 'selected' : ''}>Segoe UI</option>
              <option value="'Roboto', sans-serif" ${existingProps['font-family'] == "'Roboto', sans-serif" ? 'selected' : ''}>Roboto</option>
              <option value="'Open Sans', sans-serif" ${existingProps['font-family'] == "'Open Sans', sans-serif" ? 'selected' : ''}>Open Sans</option>
              <option value="'Manrope', sans-serif" ${existingProps['font-family'] == "'Manrope', sans-serif" ? 'selected' : ''}>Manrope</option>
              <option value="'Poppins', sans-serif" ${existingProps['font-family'] == "'Poppins', sans-serif" ? 'selected' : ''}>Poppins</option>
              <option value="'Montserrat', sans-serif" ${existingProps['font-family'] == "'Montserrat', sans-serif" ? 'selected' : ''}>Montserrat</option>
              <option value="'Inter', sans-serif" ${existingProps['font-family'] == "'Inter', sans-serif" ? 'selected' : ''}>Inter</option>
              <option value="'Raleway', sans-serif" ${existingProps['font-family'] == "'Raleway', sans-serif" ? 'selected' : ''}>Raleway</option>
              <option value="'Source Sans Pro', sans-serif" ${existingProps['font-family'] == "'Source Sans Pro', sans-serif" ? 'selected' : ''}>Source Sans Pro</option>
              <option value="'Nunito', sans-serif" ${existingProps['font-family'] == "'Nunito', sans-serif" ? 'selected' : ''}>Nunito</option>
              <option value="'Funnel Display', sans-serif" ${existingProps['font-family'] == "'Funnel Display', sans-serif" ? 'selected' : ''}>Funnel Display</option>
            </select>
          </div>
          <div class="property">
            <label>Text Color</label>
            <input type="color" data-prop="text-color" value="${existingProps['text-color'] || '#ffffff'}">
          </div>
          <div class="property">
            <label>Position</label>
            <select data-prop="text-position">
              <option value="center" ${existingProps['text-position'] == 'center' ? 'selected' : ''}>Center</option>
              <option value="top" ${existingProps['text-position'] == 'top' ? 'selected' : ''}>Top</option>
              <option value="bottom" ${existingProps['text-position'] == 'bottom' ? 'selected' : ''}>Bottom</option>
              <option value="top-left" ${existingProps['text-position'] == 'top-left' ? 'selected' : ''}>Top Left</option>
              <option value="top-right" ${existingProps['text-position'] == 'top-right' ? 'selected' : ''}>Top Right</option>
              <option value="bottom-left" ${existingProps['text-position'] == 'bottom-left' ? 'selected' : ''}>Bottom Left</option>
              <option value="bottom-right" ${existingProps['text-position'] == 'bottom-right' ? 'selected' : ''}>Bottom Right</option>
            </select>
          </div>
          <div class="property">
            <label>Show % Symbol</label>
            <div class="checkbox-wrapper">
              <input type="checkbox" id="show-percent" data-prop="show-percent" ${existingProps['show-percent'] !== false ? 'checked' : ''}>
              <label for="show-percent">Show % symbol</label>
            </div>
          </div>
          <div class="property">
            <label>Display actual DOM loading percentage</label>
            <div class="checkbox-wrapper">
              <input type="checkbox" id="use-real-progress" data-prop="use-real-progress" ${existingProps['use-real-progress'] === true ? 'checked' : ''}>
              <label for="use-real-progress">Track actual page loading progress</label>
            </div>
          </div>
          <div class="property">
            <label>Animation Duration (ms)</label>
            <input type="number" data-prop="animation-duration" value="${existingProps['animation-duration'] || 2000}">
          </div>
        `;
        break;
        
      case 'pill-reveal':
        componentOptions.innerHTML = `
          <div class="property">
            <label>Overlay Background</label>
            <input type="color" data-prop="overlay-bg" value="${existingProps['overlay-bg'] || '#111111'}">
          </div>
          <div class="property">
            <label>Pill Width (rem)</label>
            <input type="range" data-prop="pill-width" min="5" max="30" step="1" value="${existingProps['pill-width'] || 18}">
          </div>
          <div class="property">
            <label>Pill Height (rem)</label>
            <input type="range" data-prop="pill-height" min="2" max="10" step="0.5" value="${existingProps['pill-height'] || 4}">
          </div>
          <div class="property">
            <label>Pill Radius (rem)</label>
            <input type="range" data-prop="pill-radius" min="0" max="5" step="0.5" value="${existingProps['pill-radius'] || 1}">
          </div>
          <div class="property">
            <label>Fill Color</label>
            <input type="color" data-prop="pill-fill-color" value="${existingProps['pill-fill-color'] || '#111111'}">
          </div>
          <div class="property">
            <label>Expand to Fill Screen</label>
            <div class="checkbox-wrapper">
              <input type="checkbox" id="reveal-to-fill" data-prop="reveal-to-fill" ${existingProps['reveal-to-fill'] !== false ? 'checked' : ''}>
              <label for="reveal-to-fill">Expand to Fill</label>
            </div>
          </div>
          <div class="property">
            <label>Expanded Padding (rem)</label>
            <input type="range" data-prop="expanded-padding" min="0" max="5" step="0.5" value="${existingProps['expanded-padding'] || 0.5}">
          </div>
          <div class="property">
            <label>Expanded Radius (rem)</label>
            <input type="range" data-prop="expanded-radius" min="0" max="5" step="0.5" value="${existingProps['expanded-radius'] || 1.5}">
          </div>
          <div class="property">
            <label>Show Fill Animation</label>
            <div class="checkbox-wrapper">
              <input type="checkbox" id="show-pill-fill" data-prop="show-pill-fill" ${existingProps['show-pill-fill'] !== false ? 'checked' : ''}>
              <label for="show-pill-fill">Show Pill Fill</label>
            </div>
          </div>
          <div class="property">
            <label>Show Text</label>
            <div class="checkbox-wrapper">
              <input type="checkbox" id="show-pill-text" data-prop="show-pill-text" ${existingProps['show-pill-text'] !== false ? 'checked' : ''}>
              <label for="show-pill-text">Show Text</label>
            </div>
          </div>
          <div class="property">
            <label>Text Content</label>
            <input type="text" data-prop="pill-text-content" value="${existingProps['pill-text-content'] || 'BLCK CLD COLLECTIVE'}">
          </div>
          <div class="property">
            <label>Text Color</label>
            <input type="color" data-prop="pill-text-color" value="${existingProps['pill-text-color'] || '#333333'}">
          </div>
          <div class="property">
            <label>Border CSS</label>
            <input type="text" data-prop="pill-border" value="${existingProps['pill-border'] || '1px solid #333'}">
          </div>
          <div class="property">
            <label>Font Size</label>
            <input type="range" data-prop="font-size" min="10" max="48" step="1" value="${existingProps['font-size'] || 14}">
          </div>
          <div class="property">
            <label>Font Family</label>
            <select data-prop="font-family">
              <option value='-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' ${!existingProps['font-family'] || existingProps['font-family'] === '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' ? 'selected' : ''}>System Default</option>
              <option value="Arial, sans-serif" ${existingProps['font-family'] == 'Arial, sans-serif' ? 'selected' : ''}>Arial</option>
              <option value="'Times New Roman', serif" ${existingProps['font-family'] == "'Times New Roman', serif" ? 'selected' : ''}>Times New Roman</option>
              <option value="'Roboto', sans-serif" ${existingProps['font-family'] == "'Roboto', sans-serif" ? 'selected' : ''}>Roboto</option>
              <option value="'Open Sans', sans-serif" ${existingProps['font-family'] == "'Open Sans', sans-serif" ? 'selected' : ''}>Open Sans</option>
              <option value="'Inter', sans-serif" ${existingProps['font-family'] == "'Inter', sans-serif" ? 'selected' : ''}>Inter</option>
            </select>
          </div>
          <div class="property">
            <label>Disable on Mobile</label>
            <div class="checkbox-wrapper">
              <input type="checkbox" id="disable-on-mobile" data-prop="disable-on-mobile" ${existingProps['disable-on-mobile'] !== false ? 'checked' : ''}>
              <label for="disable-on-mobile">Disable on mobile</label>
            </div>
          </div>
          <div class="property">
            <label>Reveal Delay (s)</label>
            <input type="range" data-prop="reveal-delay" min="0" max="10" step="0.5" value="${existingProps['reveal-delay'] || 3}">
          </div>
          <div class="property">
            <label>Reveal Duration (s)</label>
            <input type="range" data-prop="reveal-duration" min="0.25" max="5" step="0.25" value="${existingProps['reveal-duration'] || 2}">
          </div>
          <div class="property">
            <button class="preview-transition-btn" id="preview-pill-reveal">Preview Animation</button>
          </div>
        `;
        
        // Add preview handler for pill-reveal
        const previewBtn = componentOptions.querySelector('#preview-pill-reveal');
        if (previewBtn) {
          previewBtn.addEventListener('click', () => {
            const selectedComponent = document.querySelector('.loading-component.pill-reveal-container');
            if (selectedComponent) {
              const computed = getComputedStyle(selectedComponent);
              const revealToFill = computed.getPropertyValue('--reveal-to-fill').trim();
              const isConstrained = revealToFill ? revealToFill === '1' : true;
              const durVar = computed.getPropertyValue('--reveal-duration').trim();
              const durationSeconds = durVar ? parseFloat(durVar) : 2;
              const duration = durationSeconds * 1000;

              // reset any previous state
              selectedComponent.classList.remove('is-expanded', 'is-constrained-mode');

              if (isConstrained) {
                selectedComponent.classList.add('is-constrained-mode');
              }
              // trigger expansion
              requestAnimationFrame(() => {
                selectedComponent.classList.add('is-expanded');
              });

              setTimeout(() => {
                selectedComponent.classList.remove('is-expanded', 'is-constrained-mode');
                // Re-trigger the fill animation to match delay/duration
                const fill = selectedComponent.querySelector('.pill-fill');
                if (fill) {
                  fill.style.animation = 'none';
                  void fill.offsetWidth; /* trigger reflow */
                  fill.style.animation = '';
                }
              }, duration + 500);
            }
          });
        }
        break;
        
      case 'fullscreen-progress':
        componentOptions.innerHTML = `
          <div class="property">
            <label>Bar Color</label>
            <input type="color" data-prop="bar-color" value="#ffffff">
          </div>
          <div class="property">
            <label>Opacity</label>
            <input type="range" data-prop="bar-opacity" min="0.1" max="1" step="0.1" value="0.3">
          </div>
          <div class="property">
            <label>Animation Speed</label>
            <input type="range" data-prop="animation-speed" min="0.5" max="10" step="0.5" value="3">
          </div>
          <div class="property">
            <label>Direction</label>
            <select data-prop="direction">
              <option value="horizontal">Horizontal</option>
              <option value="vertical">Vertical</option>
            </select>
          </div>
          <div class="property">
            <label>Gradient</label>
            <div class="checkbox-wrapper">
              <input type="checkbox" id="use-gradient" data-prop="use-gradient">
              <label for="use-gradient">Use gradient colors</label>
            </div>
          </div>
          <div class="property gradient-colors" style="display: none;">
            <label>Gradient Start Color</label>
            <input type="color" data-prop="gradient-start" value="#4facfe">
          </div>
          <div class="property gradient-colors" style="display: none;">
            <label>Gradient End Color</label>
            <input type="color" data-prop="gradient-end" value="#00f2fe">
          </div>
        `;
        
        // Add handler for gradient checkbox
        const gradientCheckbox = componentOptions.querySelector('#use-gradient');
        const gradientColors = componentOptions.querySelectorAll('.gradient-colors');
        
        gradientCheckbox.addEventListener('change', () => {
          gradientColors.forEach(el => {
            el.style.display = gradientCheckbox.checked ? 'block' : 'none';
          });
        });
        break;
        
      case 'activity-indicator':
        componentOptions.innerHTML = `
          <div class="property">
            <label>Indicator Size</label>
            <input type="range" data-prop="indicator-size" min="20" max="100" value="48">
          </div>
          <div class="property">
            <label>Indicator Color</label>
            <input type="color" data-prop="indicator-color" value="#ffffff">
          </div>
          <div class="property">
            <label>Animation Speed</label>
            <input type="range" data-prop="animation-speed" min="0.5" max="3" step="0.1" value="1.2">
          </div>
          <div class="property">
            <label>Spinner Items</label>
            <select data-prop="spinner-items">
              <option value="12" selected>12 Items</option>
              <option value="8">8 Items</option>
              <option value="6">6 Items</option>
            </select>
          </div>
        `;
        break;
        
      case 'custom-image':
        componentOptions.innerHTML = `
          <div class="property">
            <label>Image Source</label>
            <div class="image-upload">
              <input type="file" id="image-file-input" accept="image/*" style="display: none">
              <button class="image-upload-btn">Upload Image File</button>
              <div style="margin: 8px 0; color: #444; text-align: center; font-size: 11px;">— OR —</div>
              <input type="text" data-prop="image-url" id="image-url-input" placeholder="Paste external image URL..." value="${existingProps['image-url'] || ''}" style="width: 100%; background: #1e1e1e; border: 1px solid #333; color: #f1f1f1; padding: 6px 10px; border-radius: 4px; font-size: 12px;">
              <div class="image-preview" style="margin-top: 12px;">
                <div class="empty-state">Click to change image</div>
              </div>
            </div>
          </div>
          <div class="property">
            <label>Position</label>
            <select data-prop="image-position">
              <option value="center">Center</option>
              <option value="top">Top</option>
              <option value="bottom">Bottom</option>
              <option value="left">Left</option>
              <option value="right">Right</option>
              <option value="top-left">Top Left</option>
              <option value="top-right">Top Right</option>
              <option value="bottom-left">Bottom Left</option>
              <option value="bottom-right">Bottom Right</option>
              <option value="fullscreen">Fullscreen Cover</option>
            </select>
          </div>
          <div class="property image-size-property">
            <label>Image Size</label>
            <input type="range" data-prop="image-size" min="50" max="500" value="200">
          </div>
          <div class="property">
            <label>Opacity</label>
            <input type="range" data-prop="image-opacity" min="0.1" max="1" step="0.1" value="1">
          </div>
          <div class="property">
            <label>Border Radius</label>
            <input type="range" data-prop="image-border-radius" min="0" max="50" value="0">
          </div>
          <div class="property">
            <label>Animation Effect</label>
            <select data-prop="image-animation">
              <option value="none">None</option>
              <option value="pulse">Pulse</option>
              <option value="fade">Fade</option>
              <option value="zoom">Zoom</option>
              <option value="rotate">Rotate</option>
            </select>
          </div>
          <div class="property">
            <label>Shadow</label>
            <select data-prop="image-shadow">
              <option value="none">None</option>
              <option value="light">Light</option>
              <option value="medium">Medium</option>
              <option value="strong">Strong</option>
            </select>
          </div>
        `;
        
        // Handle image upload button
        const imageUploadBtn = componentOptions.querySelector('.image-upload-btn');
        const imageFileInput = componentOptions.querySelector('input[type="file"]');
        const imagePreview = componentOptions.querySelector('.image-preview');
        
        if (imageUploadBtn && imageFileInput) {
          // Find current component and update preview with existing image
          const selectedComponent = document.querySelector('.loading-component.selected');
          if (selectedComponent) {
            const img = selectedComponent.querySelector('img');
            if (img && img.src) {
              imagePreview.innerHTML = `<img src="${img.src}" alt="Custom Image">`;
            }
          }
          
          // Handle button click to trigger file input
          imageUploadBtn.addEventListener('click', () => {
            imageFileInput.click();
          });
          
          // Handle file selection
          imageFileInput.addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
              const reader = new FileReader();
              reader.onload = (event) => {
                // Update preview
                imagePreview.innerHTML = `<img src="${event.target.result}" alt="Custom Image">`;
                
                // Update component
                const selectedComponent = document.querySelector('.loading-component.selected');
                if (selectedComponent) {
                  const componentId = parseInt(selectedComponent.dataset.componentId);
                  let img = selectedComponent.querySelector('img');
                  
                  if (!img) {
                    // If placeholder is still there, remove it
                    const placeholder = selectedComponent.querySelector('.custom-image-placeholder');
                    if (placeholder) placeholder.remove();
                    
                    // Create new image
                    img = document.createElement('img');
                    img.className = 'custom-image';
                    selectedComponent.appendChild(img);
                  }
                  
                  // Update image source
                  img.src = event.target.result;
                  
                  // Save image data
                  window.loadingScreenManager.updateComponent(componentId, {
                    'image-src': event.target.result
                  });
                }
              };
              reader.readAsDataURL(e.target.files[0]);
            }
          });
        }
        
        // Add position change handler to show/hide size slider
        const positionSelect = componentOptions.querySelector('[data-prop="image-position"]');
        const imageSizeProperty = componentOptions.querySelector('.image-size-property');
        
        if (positionSelect && imageSizeProperty) {
          // Initial state
          imageSizeProperty.style.display = positionSelect.value === 'fullscreen' ? 'none' : 'block';
          
          // Handle position changes
          positionSelect.addEventListener('change', () => {
            imageSizeProperty.style.display = positionSelect.value === 'fullscreen' ? 'none' : 'block';
          });
        }
        break;
    
      default:
        componentOptions.innerHTML = '';
    }
    
    // Add event listeners to component-specific properties
    const propInputs = componentOptions.querySelectorAll('[data-prop]');
    propInputs.forEach(input => {
      const propName = input.dataset.prop;
      
      input.addEventListener('input', (e) => {
        const selectedComponent = document.querySelector('.loading-component.selected');
        if (selectedComponent) {
          const componentId = parseInt(selectedComponent.dataset.componentId);
          
          let value;
          if (input.type === 'checkbox') {
            value = input.checked;
          } else if (input.type === 'number' || input.type === 'range') {
            value = parseFloat(input.value);
          } else {
            value = input.value;
          }
          
          window.loadingScreenManager.updateComponent(componentId, {
            [propName]: value
          });
          
          // Apply property changes immediately
          applyComponentProperties(selectedComponent, propName, value);
        }
      });
    });
    
    // Initialize range inputs
    initializeRangeInputs();
  }
  
  function applyComponentProperties(component, propName, value) {
    switch (propName) {
      case 'spinner-size':
        component.style.width = `${value}px`;
        component.style.height = `${value}px`;
        break;
        
      case 'spinner-color':
        component.style.borderTopColor = value;
        break;
        
      case 'spinner-speed':
        component.style.animationDuration = `${1/value}s`;
        break;
        
      case 'dot-size':
        const dots = component.querySelectorAll('.dot');
        dots.forEach(dot => {
          dot.style.width = `${value}px`;
          dot.style.height = `${value}px`;
        });
        break;
        
      case 'dot-color':
        const colorDots = component.querySelectorAll('.dot');
        colorDots.forEach(dot => {
          dot.style.backgroundColor = value;
        });
        break;
        
      case 'animation-speed':
        if (component.classList.contains('dots-spinner')) {
          const animDots = component.querySelectorAll('.dot');
          animDots.forEach(dot => {
            dot.style.animationDuration = `${value}s`;
          });
        } else if (component.classList.contains('linear-progress')) {
          const bar = component.querySelector('.bar');
          if (bar) bar.style.animationDuration = `${value}s`;
        } else if (component.classList.contains('blocks-spinner')) {
          const blocks = component.querySelectorAll('.block');
          blocks.forEach(block => {
            block.style.animationDuration = `${value}s`;
          });
        } else if (component.classList.contains('rainbow-progress')) {
          const bar = component.querySelector('.bar');
          if (bar) {
            bar.style.animationDuration = `${value}s, ${value}s`;
          }
        } else if (component.classList.contains('fullscreen-progress')) {
          const bar = component.querySelector('.bar');
          if (bar) {
            bar.style.animationDuration = `${value}s`;
          }
        } else if (component.classList.contains('activity-indicator')) {
          const spinnerItems = component.querySelectorAll('.spinner-item');
          spinnerItems.forEach(item => {
            item.style.animationDuration = `${value}s`;
          });
        }
        break;
        
      case 'progress-width':
        component.style.width = `${value}px`;
        break;
        
      case 'progress-height':
        component.style.height = `${value}px`;
        component.style.borderRadius = `${value/2}px`;
        break;
        
      case 'bar-color':
        if (component.classList.contains('fullscreen-progress')) {
          const bar = component.querySelector('.bar');
          if (bar && !component.querySelector('#use-gradient')?.checked) {
            const opacity = component.dataset.barOpacity || 0.3;
            bar.style.backgroundColor = `rgba(${hexToRgb(value)}, ${opacity})`;
          }
        }
        break;
        
      case 'bar-opacity':
        if (component.classList.contains('fullscreen-progress')) {
          const bar = component.querySelector('.bar');
          if (bar && !component.querySelector('#use-gradient')?.checked) {
            const color = component.dataset.barColor || '#ffffff';
            bar.style.backgroundColor = `rgba(${hexToRgb(color)}, ${value})`;
          }
          component.dataset.barOpacity = value;
        }
        break;
        
      case 'bg-color':
        if (component.classList.contains('rainbow-progress')) {
          component.style.backgroundColor = value;
        }
        break;
        
      case 'color-scheme':
        if (component.classList.contains('rainbow-progress')) {
          const bar = component.querySelector('.bar');
          if (bar) {
            switch(value) {
              case 'rainbow':
                bar.style.background = 'linear-gradient(90deg, #ff0000, #ff9900, #ffff00, #33cc33, #3399ff, #cc33ff)';
                break;
              case 'sunset':
                bar.style.background = 'linear-gradient(90deg, #ff7e5f, #feb47b, #ffcda5, #ffd4a5)';
                break;
              case 'ocean':
                bar.style.background = 'linear-gradient(90deg, #4facfe, #00f2fe, #1dd6d4, #2fccc0)';
                break;
              case 'neon':
                bar.style.background = 'linear-gradient(90deg, #f83cff, #c053ff, #862dff, #5e29ff)';
                break;
            }
            bar.style.backgroundSize = '600% 100%';
          }
        }
        break;
        
      case 'text-content':
        if (component.classList.contains('loading-text')) {
          component.textContent = value;
        }
        break;
        
      case 'font-size':
        component.style.fontSize = `${value}px`;
        break;
        
      case 'font-family':
        component.style.fontFamily = value;
        break;
        
      case 'text-color':
        component.style.color = value;
        break;
        
      case 'text-transform':
        if (component.classList.contains('loading-text')) {
          component.style.textTransform = value;
        }
        break;
        
      case 'text-position':
        // Remove all position classes first
        component.classList.remove(
          'text-position-center', 
          'text-position-top', 
          'text-position-bottom', 
          'text-position-top-left', 
          'text-position-top-right', 
          'text-position-bottom-left', 
          'text-position-bottom-right'
        );
        
        // Add the new position class
        component.classList.add(`text-position-${value}`);
        
        // Update the loading screen content container if needed
        const loadingScreenContent = document.querySelector('.loading-screen-content');
        if (loadingScreenContent && value === 'center') {
          // Ensure proper centering in the flex container
          loadingScreenContent.style.display = 'flex';
          loadingScreenContent.style.alignItems = 'center';
          loadingScreenContent.style.justifyContent = 'center';
        }
        break;
      case 'show-percent':
        if (component.classList.contains('percentage-text')) {
          // Get current text and update the % symbol
          const numericValue = parseInt(component.textContent);
          if (!isNaN(numericValue)) {
            component.textContent = numericValue + (value ? '%' : '');
            component.dataset.showPercent = value.toString(); 
          }
        }
        break;
      case 'block-size':
        const blocks = component.querySelectorAll('.block');
        blocks.forEach(block => {
          block.style.width = `${value}px`;
          block.style.height = `${value}px`;
        });
        break;
        
      case 'block-color':
        const colorBlocks = component.querySelectorAll('.block');
        colorBlocks.forEach(block => {
          block.style.backgroundColor = value;
        });
        break;
        
      case 'grid-size':
        if (component.classList.contains('blocks-spinner')) {
          // Clear existing blocks
          component.innerHTML = '';
          
          // Create new grid of blocks
          const gridSize = parseInt(value);
          component.style.gridTemplateColumns = `repeat(${gridSize}, 1fr)`;
          
          // Create blocks
          const totalBlocks = gridSize * gridSize;
          for (let i = 0; i < totalBlocks; i++) {
            const block = document.createElement('div');
            block.className = 'block';
            
            // Apply existing styles if present
            const blockSize = component.dataset.blockSize;
            const blockColor = component.dataset.blockColor;
            const animSpeed = component.dataset.animationSpeed;
            
            if (blockSize) block.style.width = block.style.height = `${blockSize}px`;
            if (blockColor) block.style.backgroundColor = blockColor;
            
            // Add delay based on position
            block.style.animationDelay = `${(i * 0.1) % 1}s`;
            
            component.appendChild(block);
          }
        }
        break;
        
      case 'grid-gap':
        if (component.classList.contains('blocks-spinner')) {
          component.style.gap = `${value}px`;
        }
        break;
      case 'direction':
        if (component.classList.contains('fullscreen-progress')) {
          if (value === 'vertical') {
            component.classList.add('vertical');
          } else {
            component.classList.remove('vertical');
          }
        }
        break;
      case 'use-gradient':
        if (component.classList.contains('fullscreen-progress')) {
          const bar = component.querySelector('.bar');
          if (bar) {
            if (value) {
              const startColor = component.dataset.gradientStart || '#4facfe';
              const endColor = component.dataset.gradientEnd || '#00f2fe';
              bar.style.background = `linear-gradient(to right, ${startColor}, ${endColor})`;
            } else {
              const color = component.dataset.barColor || '#ffffff';
              const opacity = component.dataset.barOpacity || 0.3;
              bar.style.backgroundColor = `rgba(${hexToRgb(color)}, ${opacity})`;
              bar.style.background = '';
            }
          }
        }
        break;
      case 'gradient-start':
      case 'gradient-end':
        if (component.classList.contains('fullscreen-progress') && component.querySelector('#use-gradient')?.checked) {
          const bar = component.querySelector('.bar');
          if (bar) {
            const startColor = propName === 'gradient-start' ? value : component.dataset.gradientStart || '#4facfe';
            const endColor = propName === 'gradient-end' ? value : component.dataset.gradientEnd || '#00f2fe';
            bar.style.background = `linear-gradient(to right, ${startColor}, ${endColor})`;
            
            if (propName === 'gradient-start') {
              component.dataset.gradientStart = value;
            } else {
              component.dataset.gradientEnd = value;
            }
          }
        }
        break;
      case 'indicator-size':
        component.style.width = `${value}px`;
        component.style.height = `${value}px`;
        break;
        
      case 'indicator-color':
        const spinnerItems = component.querySelectorAll('.spinner-item');
        spinnerItems.forEach(item => {
          item.style.backgroundColor = value;
        });
        break;
        
      case 'spinner-items':
        if (component.classList.contains('activity-indicator')) {
          const spinner = component.querySelector('.spinner');
          if (spinner) {
            // Clear existing items
            spinner.innerHTML = '';
            
            // Create new items
            const totalItems = parseInt(value);
            const degreePerItem = 360 / totalItems;
            
            for (let i = 0; i < totalItems; i++) {
              const item = document.createElement('div');
              item.className = 'spinner-item';
              item.style.transform = `rotate(${i * degreePerItem}deg)`;
              item.style.animationDelay = `-${(totalItems - i) * (1.2 / totalItems)}s`;
              
              // Apply existing properties if present
              const color = component.dataset.indicatorColor;
              const speed = component.dataset.animationSpeed;
              
              if (color) item.style.backgroundColor = color;
              if (speed) item.style.animationDuration = `${speed}s`;
              
              spinner.appendChild(item);
            }
          }
        }
        break;
      case 'image-position':
        if (component.classList.contains('custom-image-container')) {
          // Remove all position classes
          component.classList.remove(
            'position-center', 
            'position-top', 
            'position-bottom', 
            'position-left', 
            'position-right',
            'position-top-left',
            'position-top-right',
            'position-bottom-left',
            'position-bottom-right',
            'position-fullscreen'
          );
          
          // Add the selected position class
          component.classList.add(`position-${value}`);
          
          // Additional handling for fullscreen
          const img = component.querySelector('img');
          if (img) {
            if (value === 'fullscreen') {
              img.style.width = '100%';
              img.style.height = '100%';
              img.style.objectFit = 'cover';
              component.style.position = 'absolute';
              component.style.top = '0';
              component.style.left = '0';
              component.style.width = '100%';
              component.style.height = '100%';
              component.style.maxWidth = 'none';
              component.style.maxHeight = 'none';
              component.style.zIndex = '1';
              component.style.padding = '0';
              
              // Ensure the component is directly inside the loading-screen-content
              const loadingScreenContent = document.querySelector('.loading-screen-content');
              if (loadingScreenContent && component.parentElement !== loadingScreenContent) {
                loadingScreenContent.appendChild(component);
              }
              
              // Hide size slider in properties panel
              const imageSizeProperty = document.querySelector('.image-size-property');
              if (imageSizeProperty) {
                imageSizeProperty.style.display = 'none';
              }
            } else {
              // For all other positions, ensure the container fills the space
              // but maintains proper padding/positioning
              img.style.width = '';
              img.style.height = '';
              img.style.objectFit = 'contain';
              component.style.position = 'absolute';
              component.style.top = '0';
              component.style.left = '0';
              component.style.width = '100%';
              component.style.height = '100%';
              component.style.padding = '20px';
              
              // Update padding based on position
              if (value.includes('top')) {
                component.style.paddingTop = '40px';
              }
              if (value.includes('bottom')) {
                component.style.paddingBottom = '40px';
              }
              if (value.includes('left')) {
                component.style.paddingLeft = '40px';
              }
              if (value.includes('right')) {
                component.style.paddingRight = '40px';
              }
              
              // Apply stored size if available
              const storedSize = component.dataset.imageSize;
              if (storedSize) {
                img.style.maxWidth = `${storedSize}px`;
                img.style.maxHeight = `${storedSize}px`;
              }
              
              // Show size slider in properties panel
              const imageSizeProperty = document.querySelector('.image-size-property');
              if (imageSizeProperty) {
                imageSizeProperty.style.display = 'block';
              }
            }
          }
        }
        break;
        
      case 'image-size':
        if (component.classList.contains('custom-image-container')) {
          const img = component.querySelector('img');
          if (img && component.classList.contains('position-fullscreen') === false) {
            img.style.maxWidth = `${value}px`;
            img.style.maxHeight = `${value}px`;
            // Store size for position changes
            component.dataset.imageSize = value;
          }
        }
        break;
        
      case 'image-opacity':
        if (component.classList.contains('custom-image-container')) {
          const img = component.querySelector('img');
          if (img) {
            img.style.opacity = value;
          }
        }
        break;
      case 'image-border-radius':
        if (component.classList.contains('custom-image-container')) {
          const img = component.querySelector('img');
          if (img) {
            img.style.borderRadius = `${value}px`;
          }
        }
        break;
      case 'image-animation':
        if (component.classList.contains('custom-image-container')) {
          const img = component.querySelector('img');
          if (img) {
            // Remove all animation classes
            img.classList.remove('effect-pulse', 'effect-fade', 'effect-zoom', 'effect-rotate');
            
            // Add new animation if applicable
            if (value !== 'none') {
              img.classList.add(`effect-${value}`);
            }
          }
        }
        break;
      case 'image-shadow':
        if (component.classList.contains('custom-image-container')) {
          const img = component.querySelector('img');
          if (img) {
            switch (value) {
              case 'none':
                img.style.boxShadow = 'none';
                break;
              case 'light':
                img.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.1)';
                break;
              case 'medium':
                img.style.boxShadow = '0 8px 16px rgba(0, 0, 0, 0.2)';
                break;
              case 'strong':
                img.style.boxShadow = '0 12px 24px rgba(0, 0, 0, 0.3)';
                break;
            }
          }
        }
        break;
      case 'use-real-progress':
        if (component.classList.contains('percentage-text')) {
          component.dataset.useRealProgress = value.toString();
          
          // If switching to real progress, reset to 0% and wait for actual loading
          if (value) {
            const showPercent = component.dataset.showPercent !== 'false';
            component.textContent = '0' + (showPercent ? '%' : '');
          }
        }
        break;
        
      case 'overlay-bg':
        if (component.classList.contains('pill-reveal-container')) {
          component.style.setProperty('--overlay-bg', value);
        }
        break;
      case 'pill-width':
        if (component.classList.contains('pill-reveal-container')) {
          component.style.setProperty('--pill-width', `${value}rem`);
        }
        break;
      case 'pill-height':
        if (component.classList.contains('pill-reveal-container')) {
          component.style.setProperty('--pill-height', `${value}rem`);
        }
        break;
      case 'pill-radius':
        if (component.classList.contains('pill-reveal-container')) {
          component.style.setProperty('--pill-radius', `${value}rem`);
        }
        break;
      case 'pill-fill-color':
        if (component.classList.contains('pill-reveal-container')) {
          component.style.setProperty('--pill-fill-color', value);
        }
        break;
      case 'reveal-to-fill':
        if (component.classList.contains('pill-reveal-container')) {
          component.style.setProperty('--reveal-to-fill', value ? '1' : '0');
        }
        break;
      case 'expanded-padding':
        if (component.classList.contains('pill-reveal-container')) {
          component.style.setProperty('--expanded-padding', `${value}rem`);
        }
        break;
      case 'expanded-radius':
        if (component.classList.contains('pill-reveal-container')) {
          component.style.setProperty('--expanded-radius', `${value}rem`);
        }
        break;
      case 'show-pill-fill':
        if (component.classList.contains('pill-reveal-container')) {
          component.style.setProperty('--show-pill-fill', value ? '1' : '0');
        }
        break;
      case 'show-pill-text':
        if (component.classList.contains('pill-reveal-container')) {
          component.style.setProperty('--show-pill-text', value ? '1' : '0');
        }
        break;
      case 'pill-text-content':
        if (component.classList.contains('pill-reveal-container')) {
          component.style.setProperty('--pill-text-content', `"${value}"`);
        }
        break;
      case 'pill-text-color':
        if (component.classList.contains('pill-reveal-container')) {
          component.style.setProperty('--pill-text-color', value);
        }
        break;
      case 'pill-border':
        if (component.classList.contains('pill-reveal-container')) {
          component.style.setProperty('--pill-border', value);
        }
        break;
      case 'disable-on-mobile':
        if (component.classList.contains('pill-reveal-container')) {
          component.style.setProperty('--disable-on-mobile', value ? '1' : '0');
        }
        break;
      case 'reveal-delay':
        if (component.classList.contains('pill-reveal-container')) {
          component.style.setProperty('--reveal-delay', `${value}s`);
          // Re-trigger animation
          const fill = component.querySelector('.pill-fill');
          if (fill) {
            fill.style.animation = 'none';
            fill.offsetHeight;
            fill.style.animation = null;
          }
        }
        break;
      case 'reveal-duration':
        if (component.classList.contains('pill-reveal-container')) {
          component.style.setProperty('--reveal-duration', `${value}s`);
        }
        break;
    }
    
    // Additional handling for pill font
    if (propName === 'font-family' && component.classList.contains('pill-reveal-container')) {
      const textEl = component.querySelector('.pill-text');
      if (textEl) textEl.style.fontFamily = value;
    }
    if (propName === 'font-size' && component.classList.contains('pill-reveal-container')) {
      const textEl = component.querySelector('.pill-text');
      if (textEl) textEl.style.fontSize = `${value}px`;
    }
  }

  function hexToRgb(hex) {
    hex = hex.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return `${r}, ${g}, ${b}`;
  }

  // Handle logo checkbox toggle
  const showLogoCheckbox = document.getElementById('show-logo');
  if (showLogoCheckbox) {
    showLogoCheckbox.addEventListener('change', () => {
      const logoUpload = document.querySelector('.logo-upload');
      if (showLogoCheckbox.checked) {
        logoUpload.style.display = 'block';
      } else {
        logoUpload.style.display = 'none';
      }
      
      window.loadingScreenManager.updateSettings({
        showLogo: showLogoCheckbox.checked
      });
    });
  }

  // Handle logo upload & URL
  const logoInput = document.getElementById('logo-file-input');
  const logoUrlInput = document.getElementById('logo-url-input');
  const logoSizeInput = document.getElementById('logo-size-input');
  const logoUploadBtn = document.querySelector('.logo-upload .image-upload-btn');
  const logoPreview = document.querySelector('.logo-upload .image-preview');

  if (logoUploadBtn && logoInput) {
    logoUploadBtn.addEventListener('click', () => logoInput.click());
    
    logoInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          logoPreview.innerHTML = `<img src="${event.target.result}" alt="Logo">`;
          logoUrlInput.value = ''; // Clear URL if file uploaded
          window.loadingScreenManager.updateSettings({ logoSrc: event.target.result, logoUrl: null });
          window.loadingScreenManager.applySettings();
        };
        reader.readAsDataURL(file);
      }
    });

    logoUrlInput.addEventListener('input', (e) => {
      const url = e.target.value.trim();
      if (url) {
        logoPreview.innerHTML = `<img src="${url}" alt="Logo">`;
        window.loadingScreenManager.updateSettings({ logoUrl: url });
      } else {
        logoPreview.innerHTML = `<div class="empty-state">No logo selected</div>`;
        window.loadingScreenManager.updateSettings({ logoUrl: null });
      }
      window.loadingScreenManager.applySettings();
    });

    logoSizeInput.addEventListener('input', (e) => {
      window.loadingScreenManager.updateSettings({ logoSize: parseInt(e.target.value) });
    });
  }
  
  // Remove loading duration input reference
  const bgColorInput = document.querySelector('[data-prop="bg-color"]');
  const bgOpacityInput = document.querySelector('[data-prop="bg-opacity"]');
  const backdropFilterSelect = document.querySelector('[data-prop="backdrop-filter"]');
  const filterIntensityInput = document.querySelector('[data-prop="filter-intensity"]');
  const transitionSelect = document.querySelector('[data-prop="transition"]');
  const transitionDurationInput = document.querySelector('[data-prop="transition-duration"]');
  const endTransitionSelect = document.querySelector('[data-prop="end-transition"]');
  const blindsCountInput = document.querySelector('[data-prop="blinds-count"]');
  const blindsControl = document.querySelector('.blinds-control');
  const pixelSizeInput = document.querySelector('[data-prop="pixel-size"]');
  const pixelateControl = document.querySelector('.pixelate-control');
  const pixelateMethodSelect = document.querySelector('[data-prop="pixelate-method"]');
  // Removed loadingDurationInput
  const previewTransitionBtn = document.querySelector('.preview-transition-btn');
  
  if (bgColorInput && bgOpacityInput) {
    const updateBackgroundColor = () => {
      const color = bgColorInput.value;
      const opacity = bgOpacityInput.value;
      const rgba = hexToRgba(color, opacity);
      
      window.loadingScreenManager.updateSettings({
        backgroundColor: rgba
      });
    };
    
    bgColorInput.addEventListener('input', updateBackgroundColor);
    bgOpacityInput.addEventListener('input', updateBackgroundColor);
  }
  
  if (backdropFilterSelect) {
    backdropFilterSelect.addEventListener('change', () => {
      window.loadingScreenManager.updateSettings({
        backdropFilter: backdropFilterSelect.value
      });
    });
  }
  
  if (filterIntensityInput) {
    filterIntensityInput.addEventListener('input', () => {
      window.loadingScreenManager.updateSettings({
        filterIntensity: parseFloat(filterIntensityInput.value)
      });
    });
  }
  
  if (transitionSelect) {
    transitionSelect.addEventListener('change', () => {
      window.loadingScreenManager.updateSettings({
        transition: transitionSelect.value
      });
    });
  }
  
  if (transitionDurationInput) {
    transitionDurationInput.addEventListener('input', () => {
      window.loadingScreenManager.updateSettings({
        transitionDuration: parseInt(transitionDurationInput.value)
      });
    });
  }
  
  if (endTransitionSelect) {
    const updateTransitionControlsVisibility = () => {
      if (blindsControl) {
        blindsControl.style.display = endTransitionSelect.value.startsWith('blinds-') ? 'block' : 'none';
      }
      if (pixelateControl) {
        pixelateControl.style.display = endTransitionSelect.value === 'pixelate' ? 'block' : 'none';
      }
    };

    endTransitionSelect.addEventListener('change', () => {
      window.loadingScreenManager.updateSettings({
        endTransition: endTransitionSelect.value
      });
      updateTransitionControlsVisibility();
    });
    
    // Initial check
    updateTransitionControlsVisibility();
  }

  if (blindsCountInput) {
    blindsCountInput.addEventListener('input', () => {
      window.loadingScreenManager.updateSettings({
        blindsCount: parseInt(blindsCountInput.value)
      });
    });
  }

  if (pixelSizeInput) {
    pixelSizeInput.addEventListener('input', () => {
      window.loadingScreenManager.updateSettings({
        pixelSize: parseInt(pixelSizeInput.value)
      });
    });
  }

  if (pixelateMethodSelect) {
    pixelateMethodSelect.addEventListener('change', () => {
      window.loadingScreenManager.updateSettings({
        pixelateMethod: pixelateMethodSelect.value
      });
    });
  }
  
  if (previewTransitionBtn) {
    previewTransitionBtn.addEventListener('click', () => {
      previewEndTransition();
    });
  }
  
  // Unified progress simulation for editor preview
  let previewSimulationInterval = null;
  function startPreviewSimulation() {
    if (previewSimulationInterval) clearInterval(previewSimulationInterval);
    
    let percent = 0;
    previewSimulationInterval = setInterval(() => {
      percent += 1;
      updateLoadingPercentage(percent);
      if (percent >= 100) {
        clearInterval(previewSimulationInterval);
        previewSimulationInterval = null;
      }
    }, 30);
  }

  // Stop simulation if no progress components are active
  function checkAndManageSimulation() {
    const progressTypes = [
      'linear-progress', 'circular-progress', 'rainbow-progress', 
      'fullscreen-progress', 'liquid-wave', 'tile-mosaic', 
      'scanning-laser', 'percentage-text'
    ];
    
    const hasProgressComponent = window.loadingScreenManager.components.some(c => progressTypes.includes(c.type));
    
    if (hasProgressComponent) {
      if (!previewSimulationInterval) startPreviewSimulation();
    } else {
      if (previewSimulationInterval) {
        clearInterval(previewSimulationInterval);
        previewSimulationInterval = null;
      }
    }
  }

  // Function to preview the end transition
  function previewEndTransition() {
    const loadingScreen = document.querySelector('.loading-screen-container');
    const hasPill = window.loadingScreenManager.components.some(c => c.type === 'pill-reveal');
    const endTransition = window.loadingScreenManager.settings.endTransition || 'fade-out';
    const duration = window.loadingScreenManager.settings.transitionDuration || 500;
    
    // First make sure loading screen is visible
    loadingScreen.style.display = 'flex';
    loadingScreen.style.opacity = '1';
    loadingScreen.style.transform = 'none';
    loadingScreen.style.transition = 'none';
    
    // After a short delay, apply the transition
    setTimeout(() => {
      if (hasPill) {
        const pillComponent = loadingScreen.querySelector('.pill-reveal-container');
        if (pillComponent) {
          const style = getComputedStyle(pillComponent);
          const isConstrained = parseInt(style.getPropertyValue('--reveal-to-fill')) === 1;
          const durationS = parseFloat(style.getPropertyValue('--reveal-duration')) || 2;
          
          pillComponent.classList.remove('is-expanded', 'is-constrained-mode');
          if (isConstrained) pillComponent.classList.add('is-constrained-mode');
          
          requestAnimationFrame(() => {
            pillComponent.classList.add('is-expanded');
          });

          setTimeout(() => {
            loadingScreen.style.display = 'none';
            pillComponent.classList.remove('is-expanded', 'is-constrained-mode');
            // Reset for next time
            setTimeout(() => {
              loadingScreen.style.display = 'flex';
              window.loadingScreenManager.applySettings();
            }, 500);
          }, (durationS * 1000) + 100);
        }
        return;
      }

      if (endTransition.startsWith('blinds-')) {
        const sliceCount = window.loadingScreenManager.settings.blindsCount || 12;
        const slices = [];
        const bgColor = window.loadingScreenManager.settings.backgroundColor;
        const content = loadingScreen.querySelector('.loading-screen-content');
        const isHorizontal = endTransition === 'blinds-left' || endTransition === 'blinds-right';
        
        if (content) {
          content.style.transition = `transform ${duration}ms cubic-bezier(0.7, 0, 0.3, 1), opacity ${duration/2}ms ease-in-out`;
          content.style.zIndex = '1';
        }

        for (let i = 0; i < sliceCount; i++) {
          const slice = document.createElement('div');
          let style = `
            position: absolute;
            background: ${bgColor};
            z-index: 10000;
            transition: transform ${duration}ms cubic-bezier(0.7, 0, 0.3, 1) ${i * 50}ms;
            pointer-events: none;
            transform: translate(0,0);
          `;

          if (isHorizontal) {
            style += `
              top: ${i * (100 / sliceCount)}%;
              left: 0;
              width: 100.5%;
              height: ${100 / sliceCount}%;
              transform-origin: ${endTransition === 'blinds-left' ? 'left' : 'right'};
            `;
          } else {
            style += `
              top: 0;
              left: ${i * (100 / sliceCount)}%;
              width: ${100 / sliceCount}%;
              height: 100.5%;
              transform-origin: ${endTransition === 'blinds-up' ? 'top' : 'bottom'};
            `;
          }
          
          slice.style.cssText = style;
          loadingScreen.appendChild(slice);
          slices.push(slice);
        }

        loadingScreen.style.backgroundColor = 'transparent';
        loadingScreen.style.backdropFilter = 'none';
        loadingScreen.style.overflow = 'hidden';

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            slices.forEach(s => {
              if (endTransition === 'blinds-up') s.style.transform = 'translateY(-100%)';
              else if (endTransition === 'blinds-down') s.style.transform = 'translateY(100%)';
              else if (endTransition === 'blinds-left') s.style.transform = 'translateX(-100%)';
              else if (endTransition === 'blinds-right') s.style.transform = 'translateX(100%)';
            });
            if (content) {
              content.style.transform = isHorizontal ? 'translateX(-50px)' : 'translateY(-50px)';
              content.style.opacity = '0';
            }
          });
        });

        setTimeout(() => {
          loadingScreen.style.display = 'none';
          slices.forEach(s => s.remove());
          window.loadingScreenManager.applySettings();
          loadingScreen.style.opacity = '1';
          loadingScreen.style.transform = 'none';
          loadingScreen.style.display = 'flex';
          loadingScreen.style.overflow = '';
          if (content) {
            content.style.transform = '';
            content.style.opacity = '';
            content.style.transition = '';
          }
        }, duration + (sliceCount * 50) + 100);

        return;
      }

      if (endTransition === 'pixelate') {
        const pixelSize = window.loadingScreenManager.settings.pixelSize || 40;
        const pixelateMethod = window.loadingScreenManager.settings.pixelateMethod || 'fade';
        const bgColor = window.loadingScreenManager.settings.backgroundColor;
        const content = loadingScreen.querySelector('.loading-screen-content');
        const rect = loadingScreen.getBoundingClientRect();
        
        const cols = Math.ceil(rect.width / pixelSize);
        const rows = Math.ceil(rect.height / pixelSize);
        const pixels = [];

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const pixel = document.createElement('div');
            pixel.style.cssText = `
              position: absolute;
              top: ${r * pixelSize}px;
              left: ${c * pixelSize}px;
              width: ${pixelSize}px;
              height: ${pixelSize}px;
              background: ${bgColor};
              z-index: 10000;
              ${pixelateMethod === 'fade' ? `transition: opacity ${duration / 2}ms ease-in-out;` : 'transition: none !important;'}
              pointer-events: none;
              opacity: 1;
            `;
            loadingScreen.appendChild(pixel);
            pixels.push(pixel);
          }
        }

        loadingScreen.style.backgroundColor = 'transparent';
        loadingScreen.style.backdropFilter = 'none';
        loadingScreen.style.transition = 'none';

        if (content) {
          content.style.transition = pixelateMethod === 'fade' ? `opacity ${duration / 2}ms ease-in-out` : 'none';
          content.style.opacity = '0';
        }

        // Shuffle pixels for random effect
        for (let i = pixels.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pixels[i], pixels[j]] = [pixels[j], pixels[i]];
        }

        requestAnimationFrame(() => {
          pixels.forEach((p, i) => {
            setTimeout(() => {
              if (pixelateMethod === 'fade') {
                p.style.opacity = '0';
              } else {
                p.style.visibility = 'hidden';
                p.style.opacity = '0';
              }
            }, (i / pixels.length) * duration);
          });
        });

        setTimeout(() => {
          loadingScreen.style.display = 'none';
          pixels.forEach(p => p.remove());
          window.loadingScreenManager.applySettings();
          loadingScreen.style.display = 'flex';
          loadingScreen.style.opacity = '1';
          if (content) content.style.opacity = '';
        }, duration + 300);

        return;
      }

      if (endTransition === 'doors-h' || endTransition === 'doors-v') {
        const isHorizontal = endTransition === 'doors-h';
        const bgColor = window.loadingScreenManager.settings.backgroundColor;
        const content = loadingScreen.querySelector('.loading-screen-content');
        const door1 = document.createElement('div');
        const door2 = document.createElement('div');
        
        const commonStyle = `
          position: absolute;
          background: ${bgColor};
          z-index: 10000;
          transition: transform ${duration}ms cubic-bezier(0.7, 0, 0.3, 1);
          pointer-events: none;
        `;

        if (isHorizontal) {
          door1.style.cssText = commonStyle + `top:0; left:0; width:50.5%; height:100%; transform-origin:left;`;
          door2.style.cssText = commonStyle + `top:0; right:0; width:50.5%; height:100%; transform-origin:right;`;
        } else {
          door1.style.cssText = commonStyle + `top:0; left:0; width:100%; height:50.5%; transform-origin:top;`;
          door2.style.cssText = commonStyle + `bottom:0; left:0; width:100%; height:50.5%; transform-origin:bottom;`;
        }

        loadingScreen.appendChild(door1);
        loadingScreen.appendChild(door2);
        loadingScreen.style.backgroundColor = 'transparent';
        loadingScreen.style.backdropFilter = 'none';

        if (content) {
          content.style.transition = `opacity ${duration/2}ms ease-in-out`;
          content.style.opacity = '0';
        }

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (isHorizontal) {
              door1.style.transform = 'translateX(-100%)';
              door2.style.transform = 'translateX(100%)';
            } else {
              door1.style.transform = 'translateY(-100%)';
              door2.style.transform = 'translateY(100%)';
            }
          });
        });

        setTimeout(() => {
          loadingScreen.style.display = 'none';
          door1.remove();
          door2.remove();
          window.loadingScreenManager.applySettings();
          loadingScreen.style.display = 'flex';
          if (content) content.style.opacity = '';
        }, duration + 100);
        return;
      }

      loadingScreen.style.transition = `opacity ${duration}ms ease-in-out, transform ${duration}ms ease-in-out`;
      
      switch (endTransition) {
        case 'fade-out':
          loadingScreen.style.opacity = '0';
          break;
        case 'slide-up':
          loadingScreen.style.transform = 'translateY(-100%)';
          break;
        case 'slide-down':
          loadingScreen.style.transform = 'translateY(100%)';
          break;
        case 'slide-left':
          loadingScreen.style.transform = 'translateX(-100%)';
          break;
        case 'slide-right':
          loadingScreen.style.transform = 'translateX(100%)';
          break;
        case 'shrink':
          loadingScreen.style.transform = 'scale(0)';
          loadingScreen.style.opacity = '0';
          break;
      }
      
      // Reset after the transition completes
      setTimeout(() => {
        loadingScreen.style.display = 'none';
        // After a short delay, reset for next preview
        setTimeout(() => {
          loadingScreen.style.opacity = '1';
          loadingScreen.style.transform = 'none';
          loadingScreen.style.display = 'flex';
        }, 500);
      }, duration);
    }, 500);
  }
  
  function updateLoadingPercentage(percent) {
    const percentageText = document.querySelector('.loading-component.percentage-text');
    if (percentageText) {
      percentageText.textContent = percent + (percentageText.dataset.showPercent !== 'false' ? '%' : '');
    }
    
    // Update other progress indicators if they exist in preview
    const liquidWave = document.querySelector('.loading-component.liquid-wave .wave-container');
    if (liquidWave) liquidWave.style.width = percent + '%';
    
    const laser = document.querySelector('.loading-component.scanning-laser .laser-line');
    if (laser) laser.style.top = percent + '%';
    
    const mosaic = document.querySelector('.loading-component.tile-mosaic');
    if (mosaic) {
      const tiles = mosaic.querySelectorAll('.tile');
      const activeCount = Math.floor((percent / 100) * tiles.length);
      tiles.forEach((tile, i) => {
        tile.classList.toggle('active', i < activeCount);
      });
    }

    const linearBar = document.querySelector('.loading-component.linear-progress .bar');
    if (linearBar) linearBar.style.width = percent + '%';

    const rainbowBar = document.querySelector('.loading-component.rainbow-progress .bar');
    if (rainbowBar) rainbowBar.style.width = percent + '%';

    const fullscreenBar = document.querySelector('.loading-component.fullscreen-progress .bar');
    if (fullscreenBar) {
      if (fullscreenBar.parentElement.classList.contains('vertical')) {
        fullscreenBar.style.height = percent + '%';
        fullscreenBar.style.width = '100%';
      } else {
        fullscreenBar.style.width = percent + '%';
        fullscreenBar.style.height = '100%';
      }
    }

    const circularProgress = document.querySelector('.loading-component.circular-progress .progress');
    if (circularProgress) {
      const radius = circularProgress.r.baseVal.value;
      const circumference = 2 * Math.PI * radius;
      const offset = circumference - (percent / 100) * circumference;
      circularProgress.style.strokeDasharray = `${circumference} ${circumference}`;
      circularProgress.style.strokeDashoffset = offset;
    }
  }

  // Helper functions
  function hexToRgba(hex, opacity) {
    hex = hex.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }
  
  function initializeRangeInputs() {
    document.querySelectorAll('input[type="range"]').forEach(input => {
      const parent = input.closest('.property');
      
      const updateValueDisplay = (val) => {
        if (!parent) return;
        const min = parseFloat(input.min) || 0;
        const max = parseFloat(input.max) || 100;
        const progress = ((val - min) / (max - min)) * 100;
        input.style.setProperty('--range-progress', `${progress}%`);
        
        // Formatted display value
        let displayVal = val;
        if (input.dataset.prop === 'bg-opacity' || input.dataset.prop === 'image-opacity' || input.dataset.prop === 'bar-opacity') {
          displayVal = Math.round(val * 100) + '%';
        } else if (input.dataset.prop === 'reveal-duration') {
          displayVal = val.toFixed(2).replace(/\.00$/,'') + 's';
        } else if (input.dataset.prop.includes('size') || input.dataset.prop.includes('width') || input.dataset.prop.includes('height')) {
          displayVal = Math.round(val) + 'px';
        } else if (input.dataset.prop.includes('speed') || input.dataset.prop.includes('intensity')) {
          displayVal = val.toFixed(1);
        } else if (input.dataset.prop.includes('duration') || input.dataset.prop.includes('time')) {
          displayVal = val + 'ms';
        } else {
          displayVal = val;
        }
        
        parent.setAttribute('data-value', displayVal);
      };

      // Set initial value
      updateValueDisplay(parseFloat(input.value) || 0);

      // Update on input change
      input.addEventListener('input', (e) => {
        updateValueDisplay(parseFloat(e.target.value));
      });
    });
  }
  
  // Initialize range inputs on page load
  initializeRangeInputs();
});