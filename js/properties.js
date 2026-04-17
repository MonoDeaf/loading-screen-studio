export function initializeProperties() {
  // Initialize sidebar properties panel
  const propertiesPanel = document.querySelector('.properties-panel .panel-content');

  // Initialize properties panel for loading screen settings
  function initLoadingScreenProperties() {
    // Set up background color & opacity
    const bgColorInput = propertiesPanel.querySelector('[data-prop="bg-color"]');
    const bgOpacityInput = propertiesPanel.querySelector('[data-prop="bg-opacity"]');
    
    if (bgColorInput && bgOpacityInput) {
      bgOpacityInput.addEventListener('input', (e) => {
        const progress = (parseFloat(e.target.value) / 1) * 100;
        e.target.style.setProperty('--range-progress', `${progress}%`);
      });
      
      // Trigger once to initialize
      const event = new Event('input');
      bgOpacityInput.dispatchEvent(event);
    }
    
    // Set up filter intensity slider
    const filterIntensityInput = propertiesPanel.querySelector('[data-prop="filter-intensity"]');
    if (filterIntensityInput) {
      filterIntensityInput.addEventListener('input', (e) => {
        const min = parseFloat(e.target.min) || 0;
        const max = parseFloat(e.target.max) || 100;
        const val = parseFloat(e.target.value) || 0;
        const progress = ((val - min) / (max - min)) * 100;
        e.target.style.setProperty('--range-progress', `${progress}%`);
      });
      
      // Trigger once to initialize
      const event = new Event('input');
      filterIntensityInput.dispatchEvent(event);
    }
    
    // Set up logo upload option
    const showLogoCheckbox = document.getElementById('show-logo');
    const logoUpload = document.querySelector('.logo-upload');
    
    if (showLogoCheckbox && logoUpload) {
      showLogoCheckbox.addEventListener('change', () => {
        logoUpload.style.display = showLogoCheckbox.checked ? 'block' : 'none';
      });
    }
  }
  
  function initRangeInputs() {
    // Initialize all range inputs in properties panel
    const rangeInputs = propertiesPanel.querySelectorAll('input[type="range"]');
    rangeInputs.forEach(input => {
      input.addEventListener('input', (e) => {
        const min = parseFloat(e.target.min) || 0;
        const max = parseFloat(e.target.max) || 100;
        const val = parseFloat(e.target.value) || 0;
        const progress = ((val - min) / (max - min)) * 100;
        e.target.style.setProperty('--range-progress', `${progress}%`);
      });
      
      // Trigger once to initialize
      const event = new Event('input');
      input.dispatchEvent(event);
    });
  }
  
  // Initialize properties for backdrop filter
  const backdropFilterSelect = propertiesPanel.querySelector('[data-prop="backdrop-filter"]');
  const filterIntensityContainer = propertiesPanel.querySelector('[data-prop="filter-intensity"]').parentNode;
  
  if (backdropFilterSelect && filterIntensityContainer) {
    backdropFilterSelect.addEventListener('change', () => {
      filterIntensityContainer.style.display = 
        backdropFilterSelect.value === 'none' ? 'none' : 'block';
    });
    
    // Trigger once to initialize
    const event = new Event('change');
    backdropFilterSelect.dispatchEvent(event);
  }
  
  // Call initialization
  initLoadingScreenProperties();
  initRangeInputs();

  return {
    updateComponentProperties(component) {
      if (!component) return;
      
      const componentType = component.dataset.type;
      const componentOptions = document.querySelector('.component-specific-options');
      
      // Update component-specific options
      switch (componentType) {
        case 'circle-spinner':
          componentOptions.innerHTML = `
            <div class="property">
              <label>Spinner Size</label>
              <input type="range" data-prop="spinner-size" min="20" max="100" value="${component.style.width ? parseInt(component.style.width) : 48}">
            </div>
            <div class="property">
              <label>Spinner Color</label>
              <input type="color" data-prop="spinner-color" value="${component.style.borderTopColor || '#ffffff'}">
            </div>
            <div class="property">
              <label>Spinner Speed</label>
              <input type="range" data-prop="spinner-speed" min="0.5" max="3" step="0.1" value="${component.style.animationDuration ? 1/parseFloat(component.style.animationDuration) : 1}">
            </div>
          `;
          break;
          
        // Add other component types here...
      }
      
      // Re-initialize range inputs
      initRangeInputs();
    }
  };
}