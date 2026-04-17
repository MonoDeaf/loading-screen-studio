export function initializeCanvas() {
  const canvasArea = document.querySelector('.canvas-area');
  const loadingScreenContainer = document.querySelector('.loading-screen-container');

  // Setup the monitor preview
  function setupMonitorPreview() {
    // Add empty content container if not present
    if (!loadingScreenContainer.querySelector('.loading-screen-content')) {
      loadingScreenContainer.innerHTML = `
        <div class="loading-screen-content">
          <!-- Loading screen components will be added here -->
        </div>
      `;
    }

    // Handle clicks on the loading screen container to deselect components
    loadingScreenContainer.addEventListener('click', (e) => {
      if (e.target === loadingScreenContainer || e.target.classList.contains('loading-screen-content')) {
        // Deselect all components
        document.querySelectorAll('.loading-component').forEach(comp => {
          comp.classList.remove('selected');
        });

        // Reset properties panel
        const componentOptions = document.querySelector('.component-specific-options');
        if (componentOptions) {
          componentOptions.innerHTML = '';
        }
      }
    });
  }

  // Handle window resize events
  function handleResize() {
    // Adjust monitor size based on window size
    const monitorContainer = document.querySelector('.monitor-container');
    if (monitorContainer) {
      // Keep aspect ratio but ensure it fits in the viewport
      const maxWidth = window.innerWidth - 600; // Account for sidebars
      const maxHeight = window.innerHeight - 100; // Account for header and margin

      // Set width based on available space
      const width = Math.min(maxWidth, 1200);
      monitorContainer.style.width = `${width}px`;
    }
  }

  window.addEventListener('resize', handleResize);

  // Call once to initialize
  setupMonitorPreview();
  handleResize();

  // Add methods to show/hide the loading screen
  return {
    showLoadingScreen() {
      loadingScreenContainer.style.display = 'flex';
      loadingScreenContainer.style.opacity = '1';
      loadingScreenContainer.style.transform = 'none';
    },

    hideLoadingScreen() {
      const endTransition = window.loadingScreenManager?.settings?.endTransition || 'fade-out';
      const duration = window.loadingScreenManager?.settings?.transitionDuration || 500;
      
      loadingScreenContainer.style.transition = `all ${duration}ms ease-in-out`;
      
      switch (endTransition) {
        case 'fade-out':
          loadingScreenContainer.style.opacity = '0';
          break;
        case 'slide-up':
          loadingScreenContainer.style.transform = 'translateY(-100%)';
          break;
        case 'slide-down':
          loadingScreenContainer.style.transform = 'translateY(100%)';
          break;
        case 'slide-left':
          loadingScreenContainer.style.transform = 'translateX(-100%)';
          break;
        case 'slide-right':
          loadingScreenContainer.style.transform = 'translateX(100%)';
          break;
      }
      
      // Hide after transition completes
      setTimeout(() => {
        loadingScreenContainer.style.display = 'none';
      }, duration);
    },

    simulateLoad() {
      // Show loading screen
      this.showLoadingScreen();

      // Get custom loading duration
      const loadingDuration = window.loadingScreenManager?.settings?.loadingDuration || 2000;

      // Find percentage text component if exists
      const percentageText = loadingScreenContainer.querySelector('.percentage-text');
      if (percentageText) {
        let percent = 0;
        const interval = setInterval(() => {
          percent += 1;
          percentageText.textContent = `${percent}%`;
          if (percent >= 100) {
            clearInterval(interval);
            // Hide loading screen when complete
            setTimeout(() => {
              this.hideLoadingScreen();
            }, 500);
          }
        }, 20);
      } else {
        // If no percentage component, just simulate load for the configured duration
        setTimeout(() => {
          this.hideLoadingScreen();
        }, loadingDuration);
      }
    }
  };
}