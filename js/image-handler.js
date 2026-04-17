import { EffectsManager } from './effects/effects-manager.js';

const effectsManager = new EffectsManager();

export function initializeImageHandler(layerId) {
  const canvas = document.querySelector('.canvas');
  
  // Create empty placeholder 
  const placeholder = document.createElement('div');
  placeholder.className = 'image-placeholder empty';
  placeholder.dataset.layerId = layerId;
  
  // Position in center of viewport
  const rect = canvas.getBoundingClientRect();
  const centerX = (window.innerWidth - 200) / 2;
  const centerY = (window.innerHeight - 200) / 2;
  
  placeholder.style.left = `${centerX}px`;
  placeholder.style.top = `${centerY}px`;
  
  // Add handles for resizing
  const handles = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
  handles.forEach(position => {
    const handle = document.createElement('div');
    handle.className = `selection-handle ${position}`;
    handle.style.display = 'none';
    placeholder.appendChild(handle);
  });
  
  canvas.appendChild(placeholder);
  
  function initializeImageInteractions() {
    let isDragging = false;
    let startX, startY;
    let elementX, elementY;
    
    function selectImage(element) {
      // Deselect all other elements
      document.querySelectorAll('.image-placeholder, .text-element').forEach(el => {
        el.classList.remove('selected');
        el.querySelectorAll('.selection-handle').forEach(handle => {
          handle.style.display = 'none';
        });
      });
      
      // Select current element
      element.classList.add('selected');
      element.querySelectorAll('.selection-handle').forEach(handle => {
        handle.style.display = 'block';
      });
      
      // Select corresponding layer
      document.querySelectorAll('.layer-list li').forEach(layer => {
        layer.classList.remove('active');
      });
      const correspondingLayer = document.querySelector(`.layer-list li[data-layer-id="${element.dataset.layerId}"]`);
      if (correspondingLayer) {
        correspondingLayer.classList.add('active');
      }
      
      // Update properties panel
      import('./properties.js').then(module => {
        module.initializeProperties().updateProperties(element);
      });
    }
    
    function handleMouseDown(e) {
      if (e.target.closest('.selection-handle') || e.target.closest('.fx-btn')) {
        return;
      }
      
      e.preventDefault();
      e.stopPropagation();
      
      isDragging = true;
      selectImage(placeholder);
      
      // Store initial mouse position
      startX = e.clientX;
      startY = e.clientY;
      
      // Store initial element position
      elementX = parseInt(placeholder.style.left) || 0;
      elementY = parseInt(placeholder.style.top) || 0;
      
      // Add dragging class
      placeholder.classList.add('dragging');
    }
    
    function handleMouseMove(e) {
      if (!isDragging) return;
      
      e.preventDefault();
      
      // Calculate distance moved
      const deltaX = e.clientX - startX;
      const deltaY = e.clientY - startY;
      
      // Update element position based on initial position plus movement
      placeholder.style.left = `${elementX + deltaX}px`;
      placeholder.style.top = `${elementY + deltaY}px`;
      
      // Update properties panel
      import('./properties.js').then(module => {
        module.initializeProperties().updateProperties(placeholder);
      });
    }
    
    function handleMouseUp() {
      if (!isDragging) return;
      
      isDragging = false;
      placeholder.classList.remove('dragging');
    }
    
    placeholder.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    // Initialize resizing functionality
    function initializeResizing(element) {
      const handles = element.querySelectorAll('.selection-handle');
      
      handles.forEach(handle => {
        handle.addEventListener('mousedown', startResizing);
      });

      function startResizing(e) {
        e.stopPropagation();
        
        const handle = e.target;
        const image = element.querySelector('img');
        if (!image) return;
        
        const rect = image.getBoundingClientRect();
        const startX = e.clientX;
        const startY = e.clientY;
        
        const initialWidth = image.offsetWidth;
        const initialHeight = image.offsetHeight;
        const initialLeft = element.offsetLeft;
        const initialTop = element.offsetTop;
        
        const aspectRatio = initialWidth / initialHeight;
        const isLeftHandle = handle.className.includes('left');
        const isTopHandle = handle.className.includes('top');
        
        function resize(e) {
          let newWidth = initialWidth;
          let newHeight = initialHeight;
          let newLeft = initialLeft;
          let newTop = initialTop;

          if (isLeftHandle) {
            const deltaX = (startX - e.clientX);
            newWidth = initialWidth + deltaX;
            newLeft = initialLeft - deltaX;
          } else {
            const deltaX = (e.clientX - startX);
            newWidth = initialWidth + deltaX;
          }

          newHeight = newWidth / aspectRatio;

          if (isTopHandle) {
            const deltaY = (startY - e.clientY);
            newHeight = initialHeight + deltaY;
            newTop = initialTop - deltaY;
            newWidth = newHeight * aspectRatio;
            if (isLeftHandle) {
              newLeft = initialLeft - (newWidth - initialWidth);
            }
          }

          if (newWidth >= 50 && newHeight >= 50) {
            image.style.width = `${newWidth}px`;
            image.style.height = `${newHeight}px`;
            element.style.left = `${newLeft}px`;
            element.style.top = `${newTop}px`;
            
            // Update properties panel
            import('./properties.js').then(module => {
              module.initializeProperties().updateProperties(element);
            });
          }
        }
        
        function stopResizing() {
          window.removeEventListener('mousemove', resize);
          window.removeEventListener('mouseup', stopResizing);
        }
        
        window.addEventListener('mousemove', resize);
        window.addEventListener('mouseup', stopResizing);
      }
    }

    // Initialize resizing for placeholder
    initializeResizing(placeholder);
  }
  
  // Add FX button click handler
  placeholder.addEventListener('click', (e) => {
    const fxBtn = e.target.closest('.fx-btn');
    if (fxBtn) {
      e.stopPropagation();
      
      createFXPanel(placeholder, layerId);
    }
  });

  return {
    placeholder,
    initializeImageInteractions
  };
}

export function createFXPanel(element, layerId) {
  // Remove any existing FX panels
  document.querySelectorAll('.fx-panel-canvas').forEach(panel => panel.remove());
  
  // Create new FX panel
  const fxPanel = document.createElement('div');
  fxPanel.className = 'fx-panel-canvas';
  
  // Get active effect and its parameters
  const activeEffect = window.effectsManager?.getActiveEffect(layerId);
  const activeParams = window.effectsManager?.getEffectParams(layerId);

  // Check if effectsManager exists
  if (!window.effectsManager) {
    console.error('Effects manager not initialized');
    return;
  }

  fxPanel.innerHTML = `
    <span class="panel-title">FX & Animations</span>
    <button class="fx-close">×</button>
    <div class="fx-accordion-container">
      ${Object.entries(window.effectsManager.effects).map(([effectName, effect]) => `
        <div class="fx-accordion">
          <div class="fx-accordion-header ${activeEffect === effectName ? 'active' : ''}">
            <div class="fx-accordion-title">
              ${getEffectIcon(effectName)}
              <span>${formatEffectName(effectName)}</span>
            </div>
            <svg class="fx-accordion-arrow" width="12" height="12" viewBox="0 0 12 12">
              <path d="M2 4l4 4 4-4" stroke="currentColor" stroke-width="2" fill="none"/>
            </svg>
          </div>
          <div class="fx-accordion-content ${activeEffect === effectName ? 'active' : ''}">
            <div class="fx-parameters">
              ${Object.entries(effect.params || {}).map(([paramName, param]) => `
                <div class="fx-parameter">
                  ${renderParameter(paramName, param, activeParams?.[paramName])}
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `;

  // Add panel to body
  document.body.appendChild(fxPanel);

  // Add accordion click handlers
  fxPanel.querySelectorAll('.fx-accordion-header').forEach(header => {
    header.addEventListener('click', () => {
      const content = header.nextElementSibling;
      const effectName = header.querySelector('.fx-accordion-title span').textContent.toLowerCase().replace(/\s+/g, '-');
      
      // If clicking the active effect, remove it
      if (header.classList.contains('active')) {
        header.classList.remove('active');
        content.classList.remove('active');
        window.effectsManager.removeEffect(layerId);
      } else {
        // Remove active class from all accordions
        fxPanel.querySelectorAll('.fx-accordion-header').forEach(h => {
          h.classList.remove('active');
          h.nextElementSibling.classList.remove('active');
        });
        
        // Activate clicked accordion
        header.classList.add('active');
        content.classList.add('active');
        
        // Apply effect with default parameters
        window.effectsManager.applyEffect(layerId, effectName);
      }
    });
  });

  // Add parameter change handlers
  fxPanel.querySelectorAll('.fx-parameter input, .fx-parameter select').forEach(input => {
    input.addEventListener('input', () => {
      const paramName = input.dataset.param;
      const value = input.type === 'number' || input.type === 'range' ? parseFloat(input.value) : input.value;
      
      window.effectsManager.updateEffectParams(layerId, {
        [paramName]: value
      });
    });
  });

  // Add close button handler
  const closeBtn = fxPanel.querySelector('.fx-close');
  closeBtn.addEventListener('click', () => {
    fxPanel.classList.remove('active');
    setTimeout(() => fxPanel.remove(), 200);
  });

  // Show panel with animation
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      fxPanel.classList.add('active');
    });
  });
}

// Helper function to format effect name
function formatEffectName(name) {
  return name.split('-').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ');
}

// Helper function to get effect icon
function getEffectIcon(effectName) {
  const icons = {
    rotate: `<iconify-icon icon="material-symbols:sync-rounded"></iconify-icon>`,
    'hover-bloom': `<iconify-icon icon="material-symbols:brightness-high-outline-rounded"></iconify-icon>`,
    'hover-tilt': `<iconify-icon icon="material-symbols:rotate-left-rounded"></iconify-icon>`
  };

  return icons[effectName] || `<iconify-icon icon="material-symbols:extension-outline"></iconify-icon>`;
}

// Helper function to render parameter input
function renderParameter(name, param, value) {
  switch (param.type) {
    case 'range':
      return `
        <div class="fx-parameter-row">
          <label>${param.label}</label>
          <input type="number" 
            data-param="${name}"
            value="${value ?? param.default}"
            min="${param.min}"
            max="${param.max}"
            step="${param.step}">
        </div>
        <input type="range"
          data-param="${name}"
          value="${value ?? param.default}"
          min="${param.min}"
          max="${param.max}"
          step="${param.step}">
      `;
    
    case 'select':
      return `
        <label>${param.label}</label>
        <select data-param="${name}">
          ${param.options.map(option => `
            <option value="${option}" ${(value ?? param.default) === option ? 'selected' : ''}>
              ${formatEffectName(option)}
            </option>
          `).join('')}
        </select>
      `;
    
    case 'color':
      return `
        <label>${param.label}</label>
        <input type="color"
          data-param="${name}"
          value="${value ?? param.default}">
      `;
    
    default:
      return '';
  }
}