export function initializeHoverAnimation(layerId, type) {
  const canvas = document.querySelector('.canvas');
  
  // Create hover animation container with optimized styles
  const container = document.createElement('div');
  container.className = `hover-animation-container ${type}-animation`;
  container.dataset.layerId = layerId;
  container.dataset.type = type;
  container.style.cssText = `
    position: absolute;
    width: 200px;
    height: 200px;
    background: rgba(30, 30, 30, 0.5);
    border: 2px dashed #333;
    border-radius: 8px;
    cursor: pointer;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: center;
  `;

  // Add centered text with optimized performance
  const text = document.createElement('span');
  text.textContent = 'Hover effect';
  text.style.cssText = `
    color: #666;
    font-size: 14px;
  `;
  
  // Create cursor follower with optimized SVG
  const cursorFollower = document.createElement('div');
  cursorFollower.className = 'cursor-follower';
  cursorFollower.innerHTML = `
    <svg class="circle-arrow" viewBox="0 0 50 50">
      <circle class="circle" cx="25" cy="25" r="20"/>
      <path class="arrow" d="M25 15 L25 35 M32 28 L25 35 L18 28"/>
    </svg>
  `;

  // Store customizable properties
  container.hoverProps = {
    arrowSize: 40,
    arrowRotation: 225,
    arrowColor: '#f1f1f1',
    circleColor: 'rgba(0, 0, 0, 0.1)',
    strokeWidth: 2,
    animationSpeed: 0.6
  };

  const updateStyles = () => {
    const style = document.getElementById('hover-animation-styles') || document.createElement('style');
    style.id = 'hover-animation-styles';
    style.textContent = `
      .cursor-follower {
        position: absolute;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.3s ease, transform 0.3s ease-out;
        z-index: 1000;
      }

      .circle-arrow {
        width: ${container.hoverProps.arrowSize}px;
        height: ${container.hoverProps.arrowSize}px;
        transform: rotate(${container.hoverProps.arrowRotation}deg);
      }

      .circle {
        fill: ${container.hoverProps.circleColor};
        stroke: ${container.hoverProps.arrowColor};
        stroke-width: ${container.hoverProps.strokeWidth};
      }

      .arrow {
        fill: none;
        stroke: ${container.hoverProps.arrowColor};
        stroke-width: ${container.hoverProps.strokeWidth};
        stroke-linecap: round;
        stroke-linejoin: round;
        stroke-dasharray: 40;
        stroke-dashoffset: 40;
      }

      .animate-arrow {
        animation: slideArrow ${container.hoverProps.animationSpeed}s cubic-bezier(0.4, 0, 0.2, 1) forwards;
      }

      @keyframes slideArrow {
        from { stroke-dashoffset: 40; }
        to { stroke-dashoffset: 0; }
      }
    `;
    if (!document.getElementById('hover-animation-styles')) {
      document.head.appendChild(style);
    }
  };

  // Initial style injection
  updateStyles();

  container.appendChild(text);
  container.appendChild(cursorFollower);

  // Position optimization
  const rect = canvas.getBoundingClientRect();
  const centerX = (rect.width - 200) / 2;
  const centerY = (rect.height - 200) / 2;
  
  container.style.left = `${centerX}px`;
  container.style.top = `${centerY}px`;

  // Efficient selection handles
  const handles = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
  const handleFragment = document.createDocumentFragment();
  handles.forEach(position => {
    const handle = document.createElement('div');
    handle.className = `selection-handle ${position}`;
    handle.style.display = 'none';
    handleFragment.appendChild(handle);
  });
  container.appendChild(handleFragment);

  canvas.appendChild(container);

  // Optimized hover effect variables
  let isHovering = false;
  let currentX = 0;
  let currentY = 0;
  let targetX = 0;
  let targetY = 0;
  let animationFrame = null;

  const lerp = (start, end, factor) => start + (end - start) * factor;

  const updateCursorPosition = (e) => {
    if (!isHovering) return;

    const rect = container.getBoundingClientRect();
    const offset = 20;

    targetX = e.clientX - rect.left - (cursorFollower.offsetWidth / 1) + offset;
    targetY = e.clientY - rect.top - (cursorFollower.offsetHeight / 1) + offset;

    const maxX = rect.width - cursorFollower.offsetWidth;
    const maxY = rect.height - cursorFollower.offsetHeight;

    targetX = Math.max(0, Math.min(targetX, maxX));
    targetY = Math.max(0, Math.min(targetY, maxY));
  };

  const animate = () => {
    if (isHovering) {
      currentX = lerp(currentX, targetX, 0.1);
      currentY = lerp(currentY, targetY, 0.1);

      cursorFollower.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      animationFrame = requestAnimationFrame(animate);
    }
  };

  // Optimized event listeners with debouncing
  let moveTimeout;
  container.addEventListener('mousemove', (e) => {
    if (moveTimeout) {
      cancelAnimationFrame(moveTimeout);
    }
    moveTimeout = requestAnimationFrame(() => updateCursorPosition(e));
  });

  container.addEventListener('mouseenter', () => {
    isHovering = true;
    cursorFollower.style.opacity = '1';
    const arrow = cursorFollower.querySelector('.arrow');
    arrow.classList.remove('animate-arrow');
    void arrow.offsetWidth;
    arrow.classList.add('animate-arrow');
    animate();
  });

  container.addEventListener('mouseleave', () => {
    isHovering = false;
    cursorFollower.style.opacity = '0';
    const arrow = cursorFollower.querySelector('.arrow');
    arrow.classList.remove('animate-arrow');
    if (animationFrame) {
      cancelAnimationFrame(animationFrame);
    }
  });

  // Efficient dragging functionality
  let isDragging = false;
  let startX, startY;
  let elementX, elementY;

  function selectContainer(element) {
    const selected = document.querySelectorAll('.hover-animation-container');
    selected.forEach(el => {
      el.classList.remove('selected');
      el.querySelectorAll('.selection-handle').forEach(handle => {
        handle.style.display = 'none';
      });
    });
    
    element.classList.add('selected');
    element.querySelectorAll('.selection-handle').forEach(handle => {
      handle.style.display = 'block';
    });

    // Lazy load properties module
    import('./properties.js').then(module => {
      module.initializeProperties().updateProperties(element);
    });
  }

  // Optimized drag handlers
  const dragHandlers = {
    handleMouseDown(e) {
      if (e.target.closest('.selection-handle')) return;

      e.preventDefault();
      e.stopPropagation();

      isDragging = true;
      selectContainer(container);
      
      startX = e.clientX;
      startY = e.clientY;
      
      elementX = parseInt(container.style.left) || 0;
      elementY = parseInt(container.style.top) || 0;
      
      container.classList.add('dragging');
    },

    handleMouseMove(e) {
      if (!isDragging) return;
      
      e.preventDefault();
      
      const deltaX = e.clientX - startX;
      const deltaY = e.clientY - startY;
      
      container.style.left = `${elementX + deltaX}px`;
      container.style.top = `${elementY + deltaY}px`;
    },

    handleMouseUp() {
      if (!isDragging) return;
      
      isDragging = false;
      container.classList.remove('dragging');
    }
  };

  container.addEventListener('mousedown', dragHandlers.handleMouseDown);
  document.addEventListener('mousemove', dragHandlers.handleMouseMove, { passive: true });
  document.addEventListener('mouseup', dragHandlers.handleMouseUp);

  // Add update method for live property updates
  container.updateHoverProps = (props) => {
    container.hoverProps = { ...container.hoverProps, ...props };
    updateStyles();
  };

  // Cleanup function
  return {
    container,
    cleanup: () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
      document.removeEventListener('mousemove', dragHandlers.handleMouseMove);
      document.removeEventListener('mouseup', dragHandlers.handleMouseUp);
      container.remove();
    }
  };
}