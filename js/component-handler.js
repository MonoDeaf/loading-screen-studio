export function initializeComponentHandler(layerId, type) {
  const canvas = document.querySelector('.canvas');
  
  // Create component container
  const componentContainer = document.createElement('div');
  componentContainer.className = `component-container ${type}-component`;
  componentContainer.dataset.layerId = layerId;
  
  // Add component-specific content
  switch (type) {
    case 'nav':
      componentContainer.innerHTML = `
        <nav class="nav-content">
          <div class="nav-logo">Logo</div>
          <ul class="nav-links">
            <li><a href="#">Home</a></li>
            <li><a href="#">About</a></li>
            <li><a href="#">Services</a></li>
            <li><a href="#">Contact</a></li>
          </ul>
          <button class="nav-menu">
            <svg viewBox="0 0 24 24">
              <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" stroke-width="2"/>
            </svg>
          </button>
        </nav>
      `;
      break;

    case 'card':
      componentContainer.innerHTML = `
        <div class="card-content">
          <div class="card-image"></div>
          <div class="card-body">
            <h3>Card Title</h3>
            <p>This is a sample card description. Click to edit the content.</p>
            <button class="card-button">Learn More</button>
          </div>
        </div>
      `;
      break;

    case 'button':
      componentContainer.innerHTML = `
        <button class="button-content">
          <span>Click Me</span>
          <svg viewBox="0 0 24 24">
            <path d="M5 12h14m-7-7l7 7-7 7" stroke="currentColor" stroke-width="2" fill="none"/>
          </svg>
        </button>
      `;
      break;

    case 'description-dot':
      componentContainer.innerHTML = `
        <div class="hover-card">
          <div class="icon">
            <svg class="svg-icon" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M11 11V5H13V11H19V13H13V19H11V13H5V11H11Z"></path>
            </svg>
          </div>
          <p class="text">
            Add a powerful description here!
          </p>
        </div>
      `;
      break;
  }

  // Position in center of viewport
  const rect = canvas.getBoundingClientRect();
  const centerX = (rect.width - 200) / 2; 
  const centerY = (rect.height - 200) / 2; 
  
  componentContainer.style.left = `${centerX}px`;
  componentContainer.style.top = `${centerY}px`;

  // Add selection handles
  const handles = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
  handles.forEach(position => {
    const handle = document.createElement('div');
    handle.className = `selection-handle ${position}`;
    handle.style.display = 'none';
    componentContainer.appendChild(handle);
  });

  canvas.appendChild(componentContainer);

  // Initialize dragging functionality
  let isDragging = false;
  let startX, startY;
  let elementX, elementY;

  function handleMouseDown(e) {
    if (e.target.closest('.selection-handle')) {
      return;
    }

    e.preventDefault();
    e.stopPropagation();

    isDragging = true;
    
    // Store initial mouse position
    startX = e.clientX;
    startY = e.clientY;
    
    // Store initial element position
    elementX = parseInt(componentContainer.style.left) || 0;
    elementY = parseInt(componentContainer.style.top) || 0;
    
    // Select component
    selectComponent(componentContainer);
    componentContainer.classList.add('dragging');
  }

  function handleMouseMove(e) {
    if (!isDragging) return;
    
    e.preventDefault();
    
    // Calculate distance moved
    const deltaX = e.clientX - startX;
    const deltaY = e.clientY - startY;
    
    // Update element position
    componentContainer.style.left = `${elementX + deltaX}px`;
    componentContainer.style.top = `${elementY + deltaY}px`;
    
    // Update properties panel
    import('./properties.js').then(module => {
      module.initializeProperties().updateProperties(componentContainer);
    });
  }

  function handleMouseUp() {
    if (!isDragging) return;
    
    isDragging = false;
    componentContainer.classList.remove('dragging');
  }

  function selectComponent(element) {
    // Deselect all other elements
    document.querySelectorAll('.component-container, .image-placeholder, .text-element').forEach(el => {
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
  }

  componentContainer.addEventListener('mousedown', handleMouseDown);
  document.addEventListener('mousemove', handleMouseMove);
  document.addEventListener('mouseup', handleMouseUp);

  // Make content editable
  const editableElements = componentContainer.querySelectorAll('h3, p, span, a');
  editableElements.forEach(element => {
    element.contentEditable = true;
  });

  return {
    componentContainer
  };
}