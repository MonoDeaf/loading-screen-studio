export function initializeExport() {
  const exportBtn = document.querySelector('.export-btn');
  const exportModal = document.querySelector('.export-modal-backdrop');
  const codePreview = document.querySelector('.code-preview');

  exportBtn.addEventListener('click', () => {
    exportModal.classList.add('active');
    generatePreview();
  });

  const replayBtn = document.querySelector('.replay-preview-btn');
  if (replayBtn) {
    replayBtn.addEventListener('click', generatePreview);
  }

  // Listen for loading screen updates
  window.addEventListener('loadingscreenupdate', () => {
    if (exportModal.classList.contains('active')) {
      generatePreview();
    }
  });

  const cancelBtn = exportModal.querySelector('.cancel-btn');
  cancelBtn.addEventListener('click', () => {
    exportModal.classList.remove('active');
  });

  exportModal.addEventListener('click', (e) => {
    if (e.target === exportModal) {
      exportModal.classList.remove('active');
    }
  });

  const exportControl = exportModal.querySelector('.export-control');
  exportControl.addEventListener('change', generatePreview);

  const primaryCopyBtn = exportModal.querySelector('.export-btn-primary');
  let currentExportCode = '';

  primaryCopyBtn.addEventListener('click', () => {
    if (currentExportCode) {
      navigator.clipboard.writeText(currentExportCode);
      const originalText = primaryCopyBtn.textContent;
      primaryCopyBtn.textContent = 'Copied!';
      primaryCopyBtn.style.backgroundColor = '#b8b8f0';
      setTimeout(() => {
        primaryCopyBtn.textContent = originalText;
        primaryCopyBtn.style.backgroundColor = '';
      }, 2000);
    }
  });

  // Add duration configuration handlers
  const autoHideRadio = document.getElementById('hiding-auto');
  const timedHideRadio = document.getElementById('hiding-timed');
  const minDisplayTimeWrapper = document.querySelector('.min-display-time-wrapper');
  const fixedDisplayTimeWrapper = document.querySelector('.fixed-display-time-wrapper');
  
  // Configure toggling between automatic and timed hiding
  if (autoHideRadio && timedHideRadio) {
    autoHideRadio.addEventListener('change', () => {
      if (autoHideRadio.checked) {
        minDisplayTimeWrapper.style.display = 'flex';
        fixedDisplayTimeWrapper.style.display = 'none';
        generatePreview();
      }
    });
    
    timedHideRadio.addEventListener('change', () => {
      if (timedHideRadio.checked) {
        minDisplayTimeWrapper.style.display = 'none';
        fixedDisplayTimeWrapper.style.display = 'flex';
        generatePreview();
      }
    });
  }

  // Add change listeners for duration inputs
  const minDisplayTimeInput = document.querySelector('input[name="min-display-time"]');
  const fixedDisplayTimeInput = document.querySelector('input[name="fixed-display-time"]');
  
  if (minDisplayTimeInput) {
    minDisplayTimeInput.addEventListener('change', generatePreview);
  }
  
  if (fixedDisplayTimeInput) {
    fixedDisplayTimeInput.addEventListener('change', generatePreview);
  }

  // Section change transition handler
  const sectionTransitionCheckbox = document.getElementById('section-transition-enabled');
  if (sectionTransitionCheckbox) {
    sectionTransitionCheckbox.addEventListener('change', generatePreview);
  }

  const skipInitialLoadCheckbox = document.getElementById('skip-initial-load');
  if (skipInitialLoadCheckbox) {
    skipInitialLoadCheckbox.addEventListener('change', generatePreview);
  }

  // Minify checkbox handler
  const minifyCheckbox = document.getElementById('minify-code-enabled');
  if (minifyCheckbox) {
    minifyCheckbox.addEventListener('change', generatePreview);
  }

  // Add trigger select change listener
  const triggerSelect = document.querySelector('select[name="loading-trigger"]');
  if (triggerSelect) {
    triggerSelect.addEventListener('change', generatePreview);
  }

  // Export options handlers
  const exportOptions = document.querySelectorAll('.export-option');
  exportOptions.forEach((option) => {
    option.addEventListener('click', () => {
      exportOptions.forEach((o) => o.classList.remove('active'));
      option.classList.add('active');
      generatePreview();
    });
  });

  function generatePreview() {
    let code = '';

    try {
      // Get loading screen components and settings
      const components = window.loadingScreenManager?.components || [];
      const settings = window.loadingScreenManager?.settings || {};
      const shouldMinify = document.getElementById('minify-code-enabled')?.checked || false;
      const skipInitialLoad = document.getElementById('skip-initial-load')?.checked || false;

      // Generate code snippet (always use this now)
      code = generateCompleteCodeSnippet(components, settings, shouldMinify, skipInitialLoad);
      currentExportCode = code;

      // Update code preview
      const codeScroll = document.createElement('div');
      codeScroll.className = 'code-scroll';
      codeScroll.innerHTML = `<pre><code>${escapeHtml(code)}</code></pre>`;

      // Update Live Preview Iframe
      updateLivePreview(components, settings, skipInitialLoad);

      const copyBtn = document.createElement('button');
      copyBtn.className = 'copy-btn';
      copyBtn.textContent = 'Copy';

      copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(code);
        copyBtn.textContent = 'Copied!';
        setTimeout(() => {
          copyBtn.textContent = 'Copy';
        }, 2000);
      });

      codePreview.innerHTML = '';
      codePreview.appendChild(codeScroll);
      codePreview.appendChild(copyBtn);
    } catch (error) {
      console.error('Error generating preview:', error);
      codePreview.innerHTML = `<div class="code-scroll"><pre><code>Error generating code preview: ${error.message}</code></pre></div>`;
    }
  }

  function generateHtmlSnippet(components, settings, skipInitialLoad = false) {
    let componentsHtml = '';

    // Add logo HTML if enabled
    const activeLogoSrc = settings.logoUrl || settings.logoSrc;
    if (settings.showLogo && activeLogoSrc) {
      componentsHtml += `
      <div class="logo-container">
        <img src="${activeLogoSrc}" alt="Logo">
      </div>`;
    }
    
    // Generate HTML for each component
    components.forEach(component => {
      switch (component.type) {
        case 'circle-spinner':
          componentsHtml += `
      <div class="circle-spinner"></div>`;
          break;
          
        case 'dots-spinner':
          componentsHtml += `
      <div class="dots-spinner">
        <div class="dot"></div>
        <div class="dot"></div>
        <div class="dot"></div>
      </div>`;
          break;
          
        case 'blocks-spinner':
          const gridSize = component.properties['grid-size'] || 3;
          const totalBlocks = gridSize * gridSize;
          
          componentsHtml += `
      <div class="blocks-spinner">`;
          
          for (let i = 0; i < totalBlocks; i++) {
            componentsHtml += `
        <div class="block"></div>`;
          }
          
          componentsHtml += `
      </div>`;
          break;
          
        case 'linear-progress':
          componentsHtml += `
      <div class="linear-progress">
        <div class="bar"></div>
      </div>`;
          break;
          
        case 'circular-progress':
          componentsHtml += `
      <div class="circular-progress">
        <svg viewBox="0 0 100 100">
          <circle class="background" cx="50" cy="50" r="40" />
          <circle class="progress" cx="50" cy="50" r="40" />
        </svg>
      </div>`;
          break;
          
        case 'loading-text':
          componentsHtml += `
      <div class="loading-text">${component.properties['text-content'] || 'Loading'}</div>`;
          break;
          
        case 'percentage-text':
          componentsHtml += `
      <div class="percentage-text" data-show-percent="${component.properties['show-percent'] || 'true'}">0%</div>`;
          break;
        case 'rainbow-progress':
          componentsHtml += `
      <div class="rainbow-progress">
        <div class="bar"></div>
      </div>`;
          break;
        case 'fullscreen-progress':
          const direction = component.properties['direction'] || 'horizontal';
          componentsHtml += `
      <div class="fullscreen-progress${direction === 'vertical' ? ' vertical' : ''}">
        <div class="bar"></div>
      </div>`;
          break;
        case 'liquid-wave':
          componentsHtml += `
      <div class="liquid-wave">
        <div class="wave-container">
          <div class="wave"></div>
        </div>
      </div>`;
          break;
        case 'tile-mosaic':
          let tiles = '';
          for (let i = 0; i < 100; i++) tiles += '<div class="tile"></div>';
          componentsHtml += `
      <div class="tile-mosaic">${tiles}</div>`;
          break;
        case 'scanning-laser':
          componentsHtml += `
      <div class="scanning-laser">
        <div class="laser-line"></div>
      </div>`;
          break;
        case 'activity-indicator':
          const totalItems = component.properties['spinner-items'] || 12;
          let spinnerItems = '';
          
          for (let i = 0; i < totalItems; i++) {
            spinnerItems += `
        <div class="spinner-item"></div>`;
          }
          
          componentsHtml += `
      <div class="activity-indicator">
        <div class="spinner">${spinnerItems}
        </div>
      </div>`;
          break;

        case 'pulse-rings':
          componentsHtml += `
      <div class="pulse-rings">
        <div class="ring"></div>
        <div class="ring"></div>
        <div class="ring"></div>
      </div>`;
          break;

        case 'wave-bars':
          componentsHtml += `
      <div class="wave-bars">
        <div class="bar"></div>
        <div class="bar"></div>
        <div class="bar"></div>
        <div class="bar"></div>
        <div class="bar"></div>
      </div>`;
          break;
        case 'pill-reveal':
          const pProps = component.properties;
          const overlayBg = pProps['overlay-bg'] || '#111111';
          const pillWidth = pProps['pill-width'] !== undefined ? pProps['pill-width'] : 18;
          const pillHeight = pProps['pill-height'] !== undefined ? pProps['pill-height'] : 4;
          const pillRadius = pProps['pill-radius'] !== undefined ? pProps['pill-radius'] : 1;
          const pillFillColor = pProps['pill-fill-color'] || '#111111';
          const revealToFill = pProps['reveal-to-fill'] !== false ? 1 : 0;
          const expandedPadding = pProps['expanded-padding'] !== undefined ? pProps['expanded-padding'] : 0.5;
          const expandedRadius = pProps['expanded-radius'] !== undefined ? pProps['expanded-radius'] : 1.5;
          const showPillFill = pProps['show-pill-fill'] !== false ? 1 : 0;
          const showPillText = pProps['show-pill-text'] !== false ? 1 : 0;
          const pillTextContent = pProps['pill-text-content'] || 'BLCK CLD COLLECTIVE';
          const pillTextColor = pProps['pill-text-color'] || '#333333';
          const pillBorder = pProps['pill-border'] || '1px solid #333';
          const disableOnMobile = pProps['disable-on-mobile'] !== false ? 1 : 0;
          const revealDelay = pProps['reveal-delay'] !== undefined ? pProps['reveal-delay'] : 3;
          const revealDuration = pProps['reveal-duration'] !== undefined ? pProps['reveal-duration'] : 2;
          
          componentsHtml += `
      <div class="overlay-container" id="pill-overlay" style="
          --overlay-bg: ${overlayBg};
          --pill-width: ${pillWidth}rem;
          --pill-height: ${pillHeight}rem;
          --pill-radius: ${pillRadius}rem;
          --pill-fill-color: ${pillFillColor};
          --reveal-to-fill: ${revealToFill};
          --expanded-padding: ${expandedPadding}rem;
          --expanded-radius: ${expandedRadius}rem;
          --show-pill-fill: ${showPillFill};
          --show-pill-text: ${showPillText};
          --pill-text-content: '${pillTextContent}';
          --pill-text-color: ${pillTextColor};
          --pill-border: ${pillBorder};
          --disable-on-mobile: ${disableOnMobile};
          --reveal-delay: ${revealDelay}s;
          --reveal-duration: ${revealDuration}s;
      ">
        <div id="pill-hole">
            <div class="pill-fill"></div>
            <div class="pill-text"></div>
        </div>
      </div>`;
          break;

        case 'custom-image':
          const positionClass = component.properties['image-position'] || 'center';
          const activeImageSrc = component.properties['image-url'] || component.properties['image-src'] || '';
          
          if (activeImageSrc) {
            componentsHtml += `
        <div class="custom-image-container position-${positionClass}">
          <img src="${activeImageSrc}" class="custom-image${component.properties['image-animation'] && component.properties['image-animation'] !== 'none' ? ' effect-' + component.properties['image-animation'] : ''}" alt="">
        </div>`;
          }
          break;
      }
    });

    return `<div id="loading-screen" class="loading-screen${skipInitialLoad ? ' hidden' : ''}"${skipInitialLoad ? ' style="display: none;"' : ''}>
  <div class="loading-screen-content">${componentsHtml}
  </div>
</div>`;
  }

  function generateCssSnippet(components, settings) {
    const { backgroundColor, backdropFilter, filterIntensity, transitionDuration } = settings;
    const hasPillReveal = components.some(c => c.type === 'pill-reveal');

    let css = `.loading-screen {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  background-color: ${hasPillReveal ? 'transparent' : (backgroundColor || 'rgba(0, 0, 0, 0.7)')};
  ${backdropFilter !== 'none' && backdropFilter !== 'mix-blend-difference' ? `backdrop-filter: ${backdropFilter}(${filterIntensity}px);` : ''}
  ${backdropFilter === 'mix-blend-difference' ? 'mix-blend-mode: difference;' : ''}
  ${hasPillReveal ? '' : `transition: opacity ${transitionDuration || 500}ms ease-in-out, transform ${transitionDuration || 500}ms ease-in-out;`}
}

.loading-screen.hidden {
  opacity: 0 !important;
  pointer-events: none;
  visibility: hidden;
  display: none !important;
}

.loading-screen-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  width: 100%;
  height: 100%;
  position: relative;
  transition: inherit;
  transform: translateY(0);
  overflow: hidden;
  z-index: 1;
}
`;

    // Add component-specific CSS
    components.forEach((component) => {
      switch (component.type) {
        case 'circle-spinner':
          css += `
.circle-spinner {
  width: ${component.properties['spinner-size'] || '48'}px;
  height: ${component.properties['spinner-size'] || '48'}px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: ${component.properties['spinner-color'] || '#ffffff'};
  animation: spin ${1 / (component.properties['spinner-speed'] || 1)}s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}`;
          break;

        case 'dots-spinner':
          css += `
.dots-spinner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.dots-spinner .dot {
  width: ${component.properties['dot-size'] || '12'}px;
  height: ${component.properties['dot-size'] || '12'}px;
  background-color: ${component.properties['dot-color'] || '#ffffff'};
  border-radius: 50%;
  animation: dots-pulse ${component.properties['animation-speed'] || '1.4'}s infinite ease-in-out;
}

.dots-spinner .dot:nth-child(1) { animation-delay: 0s; }
.dots-spinner .dot:nth-child(2) { animation-delay: 0.2s; }
.dots-spinner .dot:nth-child(3) { animation-delay: 0.4s; }

@keyframes dots-pulse {
  0%, 80%, 100% { transform: scale(0); opacity: 0.5; }
  40% { transform: scale(1); opacity: 1; }
}`;
          break;

        case 'blocks-spinner':
          const gridSize = component.properties['grid-size'] || 3;
          css += `
.blocks-spinner {
  display: grid;
  grid-template-columns: repeat(${gridSize}, 1fr);
  gap: ${component.properties['grid-gap'] || '4'}px;
}

.blocks-spinner .block {
  width: ${component.properties['block-size'] || '12'}px;
  height: ${component.properties['block-size'] || '12'}px;
  background-color: ${component.properties['block-color'] || '#ffffff'};
  animation: blocks-pulse ${component.properties['animation-speed'] || '1.8'}s infinite ease-in-out;
}

${Array.from({ length: gridSize * gridSize }, (_, i) => 
  `.blocks-spinner .block:nth-child(${i+1}) { animation-delay: ${(i * 0.1).toFixed(1)}s; }`
).join('\n')}

@keyframes blocks-pulse {
  0%, 70%, 100% { transform: scale(1); opacity: 0.6; }
  35% { transform: scale(1.2); opacity: 1; }
}`;
          break;

        case 'linear-progress':
          css += `
.linear-progress {
  width: ${component.properties['progress-width'] || '240'}px;
  height: ${component.properties['progress-height'] || '4'}px;
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: ${Math.ceil(parseInt(component.properties['progress-height'] || 4) / 2)}px;
  overflow: hidden;
  position: relative;
}

.linear-progress .bar {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  width: 0%;
  background-color: ${component.properties['bar-color'] || '#ffffff'};
  transition: width 0.2s linear;
}`;
          break;

        case 'circular-progress':
          css += `
.circular-progress {
  width: 64px;
  height: 64px;
  position: relative;
}

.circular-progress svg {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.circular-progress circle {
  fill: none;
  stroke-width: 4;
  stroke-linecap: round;
}

.circular-progress .background {
  stroke: rgba(255, 255, 255, 0.2);
}

.circular-progress .progress {
  stroke: #ffffff;
  stroke-dasharray: 251.2;
  stroke-dashoffset: 251.2;
  transition: stroke-dashoffset 0.2s linear;
}`;
          break;

        case 'loading-text':
          const textPosition = component.properties['text-position'] || 'center';
          let textPositionCss = '';
          
          switch(textPosition) {
            case 'top': 
              textPositionCss = 'position: absolute; top: 5%; left: 50%; transform: translateX(-50%);';
              break;
            case 'bottom': 
              textPositionCss = 'position: absolute; bottom: 5%; left: 50%; transform: translateX(-50%);';
              break;
            case 'top-left': 
              textPositionCss = 'position: absolute; top: 5%; left: 5%;';
              break;
            case 'top-right': 
              textPositionCss = 'position: absolute; top: 5%; right: 5%;';
              break;
            case 'bottom-left': 
              textPositionCss = 'position: absolute; bottom: 5%; left: 5%;';
              break;
            case 'bottom-right': 
              textPositionCss = 'position: absolute; bottom: 5%; right: 5%;';
              break;
            default: // center
              textPositionCss = ''; // will use the parent's flex centering
          }
          
          css += `
.loading-text {
  color: ${component.properties['text-color'] || '#ffffff'};
  font-size: ${component.properties['font-size'] || '20'}px;
  font-family: ${component.properties['font-family'] || 'Arial, sans-serif'};
  font-weight: 500;
  letter-spacing: 2px;
  position: relative;
  text-transform: ${component.properties['text-transform'] || 'none'};
  ${textPositionCss}
}

.loading-text:after {
  content: "...";
  position: absolute;
  animation: loading-dots 1.5s infinite;
  opacity: 0;
}

@keyframes loading-dots {
  0% { content: "."; opacity: 0; }
  25% { content: "."; opacity: 1; }
  50% { content: ".."; opacity: 1; }
  75% { content: "..."; opacity: 1; }
  100% { content: "..."; opacity: 0; }
}`;
          break;

        case 'percentage-text':
          const percentPosition = component.properties['text-position'] || 'center';
          let percentPositionCss = '';
          
          switch(percentPosition) {
            case 'top': 
              percentPositionCss = 'position: absolute; top: 5%; left: 50%; transform: translateX(-50%);';
              break;
            case 'bottom': 
              percentPositionCss = 'position: absolute; bottom: 5%; left: 50%; transform: translateX(-50%);';
              break;
            case 'top-left': 
              percentPositionCss = 'position: absolute; top: 5%; left: 5%;';
              break;
            case 'top-right': 
              percentPositionCss = 'position: absolute; top: 5%; right: 5%;';
              break;
            case 'bottom-left': 
              percentPositionCss = 'position: absolute; bottom: 5%; left: 5%;';
              break;
            case 'bottom-right': 
              percentPositionCss = 'position: absolute; bottom: 5%; right: 5%;';
              break;
            default: // center
              percentPositionCss = ''; // will use the parent's flex centering
          }
          
          css += `
.percentage-text {
  color: ${component.properties['text-color'] || '#ffffff'};
  font-size: ${component.properties['font-size'] || '32'}px;
  font-family: ${component.properties['font-family'] || 'Arial, sans-serif'};
  font-weight: 700;
  ${percentPositionCss}
  overflow: hidden;
}`;
          break;
        case 'rainbow-progress':
          const colorScheme = component.properties['color-scheme'] || 'rainbow';
          let gradientColors;
          
          switch(colorScheme) {
            case 'rainbow':
              gradientColors = '#ff0000, #ff9900, #ffff00, #33cc33, #3399ff, #cc33ff';
              break;
            case 'sunset':
              gradientColors = '#ff7e5f, #feb47b, #ffcda5, #ffd4a5';
              break;
            case 'ocean':
              gradientColors = '#4facfe, #00f2fe, #1dd6d4, #2fccc0';
              break;
            case 'neon':
              gradientColors = '#f83cff, #c053ff, #862dff, #5e29ff';
              break;
            default:
              gradientColors = '#ff0000, #ff9900, #ffff00, #33cc33, #3399ff, #cc33ff';
          }
          
          css += `
.rainbow-progress {
  width: ${component.properties['progress-width'] || '240'}px;
  height: ${component.properties['progress-height'] || '8'}px;
  background-color: ${component.properties['bg-color'] || 'rgba(255, 255, 255, 0.2)'};
  border-radius: ${Math.ceil(parseInt(component.properties['progress-height'] || 8) / 2)}px;
  overflow: hidden;
  position: relative;
}

.rainbow-progress .bar {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  width: 0%;
  background: linear-gradient(90deg, ${gradientColors});
  background-size: 600% 100%;
  animation: rainbow-move ${component.properties['animation-speed'] || '3'}s linear infinite;
  transition: width 0.2s linear;
}

@keyframes rainbow-move {
  0% { background-position: 0% 50%; }
  100% { background-position: 100% 50%; }
}`;
          break;
        case 'fullscreen-progress':
          const direction = component.properties['direction'] || 'horizontal';
          const useGradient = component.properties['use-gradient'] || false;
          
          let barStyle = '';
          if (useGradient) {
            const startColor = component.properties['gradient-start'] || '#4facfe';
            const endColor = component.properties['gradient-end'] || '#00f2fe';
            barStyle = `background: linear-gradient(to right, ${startColor}, ${endColor});`;
          } else {
            const barColor = component.properties['bar-color'] || '#ffffff';
            const barOpacity = component.properties['bar-opacity'] || 0.3;
            barStyle = `background-color: rgba(${hexToRgb(barColor)}, ${barOpacity});`;
          }
          
          css += `
.fullscreen-progress {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  pointer-events: none;
  z-index: 5;
}

.fullscreen-progress .bar {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  width: 0%;
  ${barStyle}
  transition: width 0.2s linear, height 0.2s linear;
}

.fullscreen-progress.vertical .bar {
  width: 100%;
  height: 0%;
}`;
          break;
        case 'liquid-wave':
          css += `
.liquid-wave {
  width: ${component.properties['progress-width'] || '240'}px;
  height: ${component.properties['progress-height'] || '30'}px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 15px;
  position: relative;
  overflow: hidden;
}
.liquid-wave .wave-container {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  width: 0%;
  background-color: ${component.properties['bar-color'] || '#ffffff'};
}
.liquid-wave .wave {
  position: absolute;
  top: -10px;
  right: -20px;
  width: 40px;
  height: 50px;
  background: ${component.properties['bar-color'] || '#ffffff'};
  border-radius: 40%;
  animation: wave-rotate 2s infinite linear;
}
@keyframes wave-rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}`;
          break;
        case 'tile-mosaic':
          css += `
.tile-mosaic {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  grid-template-rows: repeat(10, 1fr);
  pointer-events: none;
  z-index: 0;
}
.tile-mosaic .tile {
  background-color: ${component.properties['tile-color'] || 'rgba(255, 255, 255, 0.2)'};
  opacity: 0;
  transition: opacity 0.3s ease;
}
.tile-mosaic .tile.active {
  opacity: 1;
}`;
          break;
        case 'scanning-laser':
          css += `
.scanning-laser {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 5;
}
.scanning-laser .laser-line {
  position: absolute;
  left: 0;
  width: 100%;
  height: 2px;
  background: ${component.properties['laser-color'] || '#ffffff'};
  box-shadow: 0 0 15px ${component.properties['laser-color'] || '#ffffff'};
  top: 0%;
}`;
          break;
        case 'activity-indicator':
          const totalItems = component.properties['spinner-items'] || 12;
          const degreePerItem = 360 / totalItems;
          
          css += `
.activity-indicator {
  width: ${component.properties['indicator-size'] || '48'}px;
  height: ${component.properties['indicator-size'] || '48'}px;
  position: relative;
}

.activity-indicator .spinner {
  width: 100%;
  height: 100%;
  position: absolute;
  left: 0;
  top: 0;
}

.activity-indicator .spinner-item {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 10%;
  height: 25%;
  margin-left: -5%;
  margin-top: -12.5%;
  background-color: ${component.properties['indicator-color'] || '#ffffff'};
  border-radius: 50px;
  animation: activity-spinner ${component.properties['animation-speed'] || '1.2'}s linear infinite;
  transform-origin: center -100%;
}

${Array.from({ length: totalItems }, (_, i) => 
  `.activity-indicator .spinner-item:nth-child(${i+1}) { transform: rotate(${i * degreePerItem}deg); animation-delay: -${(totalItems - i) * (1.2 / totalItems).toFixed(1)}s; }`
).join('\n')}

@keyframes activity-spinner {
  0% { opacity: 1; }
  100% { opacity: 0.2; }
}`;
          break;

        case 'pulse-rings':
          css += `
.pulse-rings {
  width: 80px;
  height: 80px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pulse-rings .ring {
  position: absolute;
  border: 4px solid ${component.properties['ring-color'] || '#ffffff'};
  border-radius: 50%;
  animation: pulse-ring 2s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
}

.pulse-rings .ring:nth-child(1) { animation-delay: 0s; }
.pulse-rings .ring:nth-child(2) { animation-delay: -0.5s; }
.pulse-rings .ring:nth-child(3) { animation-delay: -1s; }

@keyframes pulse-ring {
  0% { transform: scale(0.1); opacity: 1; }
  70%, 100% { transform: scale(1); opacity: 0; }
}`;
          break;

        case 'wave-bars':
          css += `
.wave-bars {
  display: flex;
  align-items: flex-end;
  gap: 4px;
  height: 40px;
}

.wave-bars .bar {
  width: 6px;
  height: 100%;
  background-color: ${component.properties['bar-color'] || '#ffffff'};
  animation: wave-bar 1.2s ease-in-out infinite;
}

.wave-bars .bar:nth-child(1) { animation-delay: 0s; }
.wave-bars .bar:nth-child(2) { animation-delay: 0.1s; }
.wave-bars .bar:nth-child(3) { animation-delay: 0.2s; }
.wave-bars .bar:nth-child(4) { animation-delay: 0.3s; }
.wave-bars .bar:nth-child(5) { animation-delay: 0.4s; }

@keyframes wave-bar {
  0%, 100% { transform: scaleY(0.3); }
  50% { transform: scaleY(1); }
}`;
          break;
        case 'pill-reveal':
          const pFontFamily = component.properties['font-family'] || '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
          const pFontSize = component.properties['font-size'] !== undefined ? component.properties['font-size'] : 14;

          css += `
.overlay-container {
  /* Configuration Variables - 1=true, 0=false*/
  --overlay-bg: #111;
  --pill-width: 18rem;
  --pill-height: 4rem;
  --pill-radius: 1rem;
  --pill-fill-color: #111;
  --reveal-to-fill: 1; 
  --expanded-padding: 0.5rem;
  --expanded-radius: 1.5rem;
  --show-pill-fill: 1;
  --show-pill-text: 1;
  --pill-text-content: "BLCK CLD COLLECTIVE";
  --pill-text-color: #333;
  --pill-border: 1px solid #333;
  --disable-on-mobile: 1;
  --reveal-delay: 3s;
  --reveal-duration: 2s;

  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 9999;
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  overflow: hidden;
  margin: 0;
  padding: 0;
}

#pill-hole {
  position: relative;
  width: var(--pill-width);
  height: var(--pill-height);
  border-radius: var(--pill-radius);
  box-shadow: 0 0 0 200vmax var(--overlay-bg);
  border: var(--pill-border);
  background: transparent;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  will-change: width, height, border-radius, transform;
  transition: 
    width var(--reveal-duration) cubic-bezier(0.8, 0, 0.2, 1),
    height var(--reveal-duration) cubic-bezier(0.8, 0, 0.2, 1),
    border-radius var(--reveal-duration) cubic-bezier(0.8, 0, 0.2, 1),
    transform var(--reveal-duration) cubic-bezier(0.8, 0, 0.2, 1),
    border-color var(--reveal-duration) ease;
}

.pill-fill {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  width: 0%;
  background-color: var(--pill-fill-color);
  animation: pill-loading var(--reveal-delay) ease-in-out forwards;
  opacity: var(--show-pill-fill);
  z-index: 1;
}

.pill-text {
  position: relative;
  z-index: 2;
  font-family: ${pFontFamily};
  font-size: ${pFontSize}px;
  color: var(--pill-text-color);
  opacity: var(--show-pill-text);
  transition: opacity 0.3s ease;
  pointer-events: none;
  white-space: nowrap;
}

.pill-text::after {
  content: var(--pill-text-content);
}

@keyframes pill-loading {
  from { width: 0%; }
  to { width: 100%; }
}

.overlay-container.is-expanded #pill-hole {
  transform: scale(60);
}

.overlay-container.is-constrained-mode.is-expanded #pill-hole {
  transform: scale(1);
  width: calc(100% - (var(--expanded-padding) * 2));
  height: calc(100% - (var(--expanded-padding) * 2));
  border-radius: var(--expanded-radius);
}

.overlay-container.is-expanded .pill-fill,
.overlay-container.is-expanded .pill-text {
  opacity: 0;
  transition: opacity 0.3s ease;
}

.overlay-container.is-expanded #pill-hole {
  border-color: transparent;
}

.overlay-container.is-hidden {
  display: none;
}`;
          break;

        case 'custom-image':
          if (component.properties['image-src']) {
            const position = component.properties['image-position'] || 'center';
            const opacity = component.properties['image-opacity'] || 1;
            const borderRadius = component.properties['image-border-radius'] || 0;
            const animation = component.properties['image-animation'] || 'none';
            const shadow = component.properties['image-shadow'] || 'none';
            const imageSize = component.properties['image-size'] || 200;
            
            css += `
.custom-image-container {
  display: flex;
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  overflow: hidden;
  padding: 20px;
  box-sizing: border-box;
`;

            // Position classes
            switch (position) {
              case 'center':
                css += `  align-items: center;
  justify-content: center;
`;
                break;
              case 'top':
                css += `  align-items: flex-start;
  justify-content: center;
  padding-top: 40px;
`;
                break;
              case 'bottom':
                css += `  align-items: flex-end;
  justify-content: center;
  padding-bottom: 40px;
`;
                break;
              case 'left':
                css += `  align-items: center;
  justify-content: flex-start;
  padding-left: 40px;
`;
                break;
              case 'right':
                css += `  align-items: center;
  justify-content: flex-end;
  padding-right: 40px;
`;
                break;
              case 'top-left':
                css += `  align-items: flex-start;
  justify-content: flex-start;
  padding-top: 40px;
  padding-left: 40px;
`;
                break;
              case 'top-right':
                css += `  align-items: flex-start;
  justify-content: flex-end;
  padding-top: 40px;
  padding-right: 40px;
`;
                break;
              case 'bottom-left':
                css += `  align-items: flex-end;
  justify-content: flex-start;
  padding-bottom: 40px;
  padding-left: 40px;
`;
                break;
              case 'bottom-right':
                css += `  align-items: flex-end;
  justify-content: flex-end;
  padding-bottom: 40px;
  padding-right: 40px;
`;
                break;
              case 'fullscreen':
                css += `  position: absolute !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  width: 100% !important;
  height: 100% !important;
  max-width: none !important;
  max-height: none !important;
  z-index: 1;
  margin: 0 !important;
  padding: 0 !important;
`;
                break;
            }
            
            css += `}

.custom-image {
  max-width: ${position === 'fullscreen' ? '100%' : `${imageSize}px`};
  max-height: ${position === 'fullscreen' ? '100%' : `${imageSize}px`};
  object-fit: ${position === 'fullscreen' ? 'cover' : 'contain'};
  opacity: ${opacity};
  border-radius: ${borderRadius}px;
`;

            // Add shadow styling
            switch (shadow) {
              case 'light':
                css += `  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
`;
                break;
              case 'medium':
                css += `  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
`;
                break;
              case 'strong':
                css += `  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.3);
`;
                break;
            }

            // Add image fullscreen styles
            if (position === 'fullscreen') {
              css += `
.custom-image {
  width: 100% !important;
  height: 100% !important;
  object-fit: cover !important;
  max-width: none !important;
  max-height: none !important;
}`;
            }

            css += `}`;

            // Add animation if selected
            if (animation !== 'none') {
              css += `

.custom-image.effect-${animation} {
  animation: image-${animation} ${animation === 'rotate' ? '5s' : '3s'} infinite ${animation === 'rotate' ? 'linear' : 'ease-in-out'};
}`;

              // Add keyframes for the selected animation
              switch (animation) {
                case 'pulse':
                  css += `

@keyframes image-pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}`;
                  break;
                case 'fade':
                  css += `

@keyframes image-fade {
  0%, 100% { opacity: ${opacity}; }
  50% { opacity: ${Math.max(0.2, opacity - 0.3)}; }
}`;
                  break;
                case 'zoom':
                  css += `

@keyframes image-zoom {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}`;
                  break;
                case 'rotate':
                  css += `

@keyframes image-rotate {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}`;
                  break;
              }
            }
          }
          break;
      }
    });

    return css;
  }

  // Helper function to convert hex to rgb
  function hexToRgb(hex) {
    hex = hex.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return `${r}, ${g}, ${b}`;
  }

  function generateJsSnippet(components, settings, skipInitialLoad = false) {
    const hasPillReveal = components.some(c => c.type === 'pill-reveal');
    const triggerType = document.querySelector('select[name="loading-trigger"]')?.value || 'pageload';
    const hidingMethod = document.querySelector('input[name="hiding-method"]:checked')?.value || 'auto';
    const autoHide = hidingMethod === 'auto';
    const minDisplayTime = document.querySelector('input[name="min-display-time"]')?.value || 1500;
    const fixedDisplayTime = document.querySelector('input[name="fixed-display-time"]')?.value || 3000;
    const { endTransition, transitionDuration, pixelSize, blindsCount, pixelateMethod } = settings;
    
    // Check if percentage component uses real progress
    const percentageComponent = components.find(c => c.type === 'percentage-text');
    const useRealProgress = percentageComponent?.properties['use-real-progress'] || false;
    const sectionTransition = document.getElementById('section-transition-enabled')?.checked || false;

    let js = `(function() {
  const HAS_PILL_REVEAL = ${hasPillReveal ? 'true' : 'false'};
  const loadingScreen = document.getElementById('loading-screen');
  if (!loadingScreen) return;
  
  let startTime = Date.now();
  let loaded = false;
  let hideTimeoutId;
  let isBlindsApplied = false;

  ${!skipInitialLoad ? `
  loadingScreen.style.opacity = '1';
  loadingScreen.style.transform = 'none';
  loadingScreen.classList.remove('hidden');

  const progressComponents = loadingScreen.querySelectorAll('.percentage-text, .linear-progress, .circular-progress, .rainbow-progress, .fullscreen-progress, .liquid-wave, .tile-mosaic, .scanning-laser');
  
  if (progressComponents.length > 0) {
    updateLoadingPercentage(0);
    ${useRealProgress ? 'trackRealProgress();' : 'simulateProgress();'}
  }
  ` : ''}

  ${autoHide && !skipInitialLoad ? `
  function handleLoad() {
    if (loaded) return;
    loaded = true;
    
    const elapsedTime = Date.now() - startTime;
    const remainingTime = Math.max(0, ${minDisplayTime} - elapsedTime);
    
    if (hideTimeoutId) clearTimeout(hideTimeoutId);
    
    hideTimeoutId = setTimeout(hideLoadingScreen, remainingTime);
  }

  // Monitor body classes for readiness (.is-ready)
  const bodyObserver = new MutationObserver(function(mutations) {
    if (document.body.classList.contains('is-ready')) {
      handleLoad();
      bodyObserver.disconnect();
    }
  });

  bodyObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  
  // Initial checks
  if (document.body.classList.contains('is-ready')) {
    handleLoad();
  }

  window.addEventListener('load', function() {
    // Fallback if the platform doesn't use the expected classes
    setTimeout(handleLoad, 5000); 
  });` : 
  
  `hideTimeoutId = setTimeout(function() {
    hideLoadingScreen();
  }, ${fixedDisplayTime});`}

  let pillRevealed = false;
  function revealPill() {
    if (pillRevealed) return;
    pillRevealed = true;
    const pillOverlay = document.getElementById('pill-overlay');
    if (!pillOverlay) {
      loadingScreen.classList.add('hidden');
      return;
    }
    const style = getComputedStyle(pillOverlay);
    const isConstrained = parseInt(style.getPropertyValue('--reveal-to-fill')) === 1;
    const duration = parseFloat(style.getPropertyValue('--reveal-duration')) * 1000;
    if (isConstrained) pillOverlay.classList.add('is-constrained-mode');
    pillOverlay.classList.add('is-expanded');
    setTimeout(function() {
      if (!isConstrained) pillOverlay.classList.add('is-hidden');
      loadingScreen.classList.add('hidden');
    }, duration);
  }

  function hideLoadingScreen() {
    if (!loadingScreen) return;
    
    if (HAS_PILL_REVEAL) {
      revealPill();
      return;
    }
    
    const transitionType = "${endTransition || 'fade-out'}";
    const duration = Math.max(10, parseInt("${transitionDuration || 500}"));
    
    if (transitionType.startsWith('blinds-')) {
      const sliceCount = parseInt("${blindsCount || 12}");
      let slices = Array.from(loadingScreen.querySelectorAll('.loading-slice'));
      const bgColor = "${settings.backgroundColor || 'rgba(0,0,0,0.7)'}";
      const content = loadingScreen.querySelector('.loading-screen-content');
      const isHorizontal = transitionType === 'blinds-left' || transitionType === 'blinds-right';
      
      if (content) {
        content.style.transition = "transform " + duration + "ms cubic-bezier(0.7,0,0.3,1), opacity " + (duration/2) + "ms ease-in-out";
      }

      if (slices.length === 0) {
        for (let i = 0; i < sliceCount; i++) {
          const slice = document.createElement('div');
          slice.className = 'loading-slice';
          let sCss = "position:absolute; background:" + bgColor + "; z-index:10000; transition:transform " + duration + "ms cubic-bezier(0.7,0,0.3,1) " + (i * 50) + "ms; pointer-events:none; transform:translate(0,0);";
          if (isHorizontal) {
            sCss += "top:" + (i * (100/sliceCount)) + "%; left:0; width:100.5%; height:" + (100/sliceCount) + "%; transform-origin:" + (transitionType === 'blinds-left' ? 'left' : 'right') + ";";
          } else {
            sCss += "top:0; left:" + (i * (100/sliceCount)) + "%; width:" + (100/sliceCount) + "%; height:100.5%; transform-origin:" + (transitionType === 'blinds-up' ? 'top' : 'bottom') + ";";
          }
          slice.style.cssText = sCss;
          loadingScreen.appendChild(slice);
          slices.push(slice);
        }
      }
      
      loadingScreen.style.backgroundColor = 'transparent';
      loadingScreen.style.backdropFilter = 'none';
      loadingScreen.style.overflow = 'hidden';
      
      setTimeout(function() {
        requestAnimationFrame(function() {
          slices.forEach(function(s) { 
            if (transitionType === 'blinds-up') s.style.transform = 'translateY(-100%)';
            else if (transitionType === 'blinds-down') s.style.transform = 'translateY(100%)';
            else if (transitionType === 'blinds-left') s.style.transform = 'translateX(-100%)';
            else if (transitionType === 'blinds-right') s.style.transform = 'translateX(100%)';
          });
          if (content) {
            content.style.transform = isHorizontal ? 'translateX(-50px)' : 'translateY(-50px)';
            content.style.opacity = '0';
          }
        });
      }, 50);
      
      setTimeout(function() {
        loadingScreen.classList.add('hidden');
        slices.forEach(s => s.remove());
      }, duration + (sliceCount * 50) + 100);
      return;
    }

    if (transitionType === 'doors-h' || transitionType === 'doors-v') {
      const isHorizontal = transitionType === 'doors-h';
      const bgColor = "${settings.backgroundColor || 'rgba(0,0,0,0.7)'}";
      const content = loadingScreen.querySelector('.loading-screen-content');
      
      loadingScreen.querySelectorAll('.loading-door').forEach(d => d.remove());
      
      const d1 = document.createElement('div');
      const d2 = document.createElement('div');
      d1.className = 'loading-door';
      d2.className = 'loading-door';
      
      const cStyle = "position:absolute; background:" + bgColor + "; z-index:10000; transition:transform " + duration + "ms cubic-bezier(0.7,0,0.3,1); pointer-events:none;";
      
      if (isHorizontal) {
        d1.style.cssText = cStyle + "top:0; left:0; width:50.5%; height:100%;";
        d2.style.cssText = cStyle + "top:0; right:0; width:50.5%; height:100%;";
      } else {
        d1.style.cssText = cStyle + "top:0; left:0; width:100%; height:50.5%;";
        d2.style.cssText = cStyle + "bottom:0; left:0; width:100%; height:50.5%;";
      }
      
      loadingScreen.appendChild(d1);
      loadingScreen.appendChild(d2);
      loadingScreen.style.backgroundColor = 'transparent';
      loadingScreen.style.backdropFilter = 'none';
      
      if (content) {
        content.style.transition = "opacity " + (duration/2) + "ms ease-in-out";
        content.style.opacity = '0';
      }
      
      setTimeout(function() {
        requestAnimationFrame(function() {
          if (isHorizontal) {
            d1.style.transform = 'translateX(-100%)';
            d2.style.transform = 'translateX(100%)';
          } else {
            d1.style.transform = 'translateY(-100%)';
            d2.style.transform = 'translateY(100%)';
          }
        });
      }, 50);
      
      setTimeout(function() {
        loadingScreen.classList.add('hidden');
        d1.remove(); d2.remove();
      }, duration + 100);
      return;
    }

    if (transitionType === 'pixelate') {
      const pixelSize = parseInt("${pixelSize || 40}");
      const pixelateMethod = "${pixelateMethod || 'fade'}";
      const bgColor = "${settings.backgroundColor || 'rgba(0,0,0,0.7)'}";
      const content = loadingScreen.querySelector('.loading-screen-content');
      const rect = loadingScreen.getBoundingClientRect();
      const cols = Math.ceil(rect.width / pixelSize);
      const rows = Math.ceil(rect.height / pixelSize);
      
      loadingScreen.style.transition = 'none';
      let pixels = Array.from(loadingScreen.querySelectorAll('.loading-pixel'));

      if (pixels.length === 0) {
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const pixel = document.createElement('div');
            pixel.className = 'loading-pixel';
            pixel.style.cssText = "position:absolute; top:" + (r * pixelSize) + "px; left:" + (c * pixelSize) + "px; width:" + pixelSize + "px; height:" + pixelSize + "px; background:" + bgColor + "; z-index:10000; " + (pixelateMethod === 'fade' ? "transition:opacity " + (duration/2) + "ms ease-in-out;" : "transition:none !important;") + " pointer-events:none; opacity:1;";
            loadingScreen.appendChild(pixel);
            pixels.push(pixel);
          }
        }
      }

      loadingScreen.style.backgroundColor = 'transparent';
      loadingScreen.style.backdropFilter = 'none';
      if (content) {
        content.style.transition = pixelateMethod === 'fade' ? "opacity " + (duration/2) + "ms ease-in-out" : "none";
        content.style.opacity = '0';
      }

      for (let i = pixels.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const temp = pixels[i]; pixels[i] = pixels[j]; pixels[j] = temp;
      }

      requestAnimationFrame(function() {
        pixels.forEach(function(p, i) {
          setTimeout(function() {
            if (pixelateMethod === 'fade') {
              p.style.opacity = '0';
            } else {
              p.style.visibility = 'hidden';
              p.style.opacity = '0';
            }
          }, (i / pixels.length) * duration);
        });
      });

      setTimeout(function() {
        loadingScreen.classList.add('hidden');
        pixels.forEach(p => p.remove());
      }, duration + 300);
      return;
    }

    loadingScreen.style.transition = "opacity " + duration + "ms ease-in-out, transform " + duration + "ms ease-in-out";
    
    switch(transitionType) {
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
    
    setTimeout(function() {
      loadingScreen.classList.add('hidden');
    }, duration);
  }

  function showLoadingScreen() {
    if (!loadingScreen) return;
    
    const transitionType = "${endTransition || 'fade-out'}";
    const duration = Math.max(10, parseInt("${transitionDuration || 500}"));
    
    loadingScreen.classList.remove('hidden');
    loadingScreen.style.display = 'flex';
    loadingScreen.style.opacity = '1';
    
    if (transitionType.startsWith('blinds-')) {
      const sliceCount = parseInt("${blindsCount || 12}");
      const bgColor = "${settings.backgroundColor || 'rgba(0,0,0,0.7)'}";
      const content = loadingScreen.querySelector('.loading-screen-content');
      const isHorizontal = transitionType === 'blinds-left' || transitionType === 'blinds-right';
      
      loadingScreen.querySelectorAll('.loading-slice, .loading-pixel').forEach(s => s.remove());

      const slices = [];
      for (let i = 0; i < sliceCount; i++) {
        const slice = document.createElement('div');
        slice.className = 'loading-slice';
        let sCss = "position:absolute; background:" + bgColor + "; z-index:10000; transition:transform " + duration + "ms cubic-bezier(0.7,0,0.3,1) " + (i * 50) + "ms; pointer-events:none;";
        
        if (isHorizontal) {
          sCss += "top:" + (i * (100/sliceCount)) + "%; left:0; width:100.5%; height:" + (100/sliceCount) + "%; transform-origin:" + (transitionType === 'blinds-left' ? 'left' : 'right') + ";";
          sCss += "transform: translateX(" + (transitionType === 'blinds-left' ? '-100%' : '100%') + ");";
        } else {
          sCss += "top:0; left:" + (i * (100/sliceCount)) + "%; width:" + (100/sliceCount) + "%; height:100.5%; transform-origin:" + (transitionType === 'blinds-up' ? 'top' : 'bottom') + ";";
          sCss += "transform: translateY(" + (transitionType === 'blinds-up' ? '-100%' : '100%') + ");";
        }
        
        slice.style.cssText = sCss;
        loadingScreen.appendChild(slice);
        slices.push(slice);
      }
      
      loadingScreen.style.backgroundColor = 'transparent';
      loadingScreen.style.backdropFilter = 'none';
      
      if (content) {
        content.style.opacity = '0';
        content.style.transform = isHorizontal ? 'translateX(-50px)' : 'translateY(-50px)';
        content.style.transition = "transform " + duration + "ms cubic-bezier(0.7,0,0.3,1), opacity " + (duration/2) + "ms ease-in-out";
      }

      setTimeout(function() {
        requestAnimationFrame(function() {
          slices.forEach(function(s) { s.style.transform = isHorizontal ? 'translateX(0)' : 'translateY(0)'; });
          if (content) {
            content.style.opacity = '1';
            content.style.transform = isHorizontal ? 'translateX(0)' : 'translateY(0)';
          }
        });
      }, 50);
      return;
    }

    if (transitionType === 'doors-h' || transitionType === 'doors-v') {
      const isHorizontal = transitionType === 'doors-h';
      const bgColor = "${settings.backgroundColor || 'rgba(0,0,0,0.7)'}";
      const content = loadingScreen.querySelector('.loading-screen-content');
      
      loadingScreen.querySelectorAll('.loading-door').forEach(d => d.remove());
      
      const d1 = document.createElement('div');
      const d2 = document.createElement('div');
      d1.className = 'loading-door';
      d2.className = 'loading-door';
      
      const cStyle = "position:absolute; background:" + bgColor + "; z-index:10000; transition:transform " + duration + "ms cubic-bezier(0.7,0,0.3,1); pointer-events:none;";
      
      if (isHorizontal) {
        d1.style.cssText = cStyle + "top:0; left:0; width:50.5%; height:100%; transform:translateX(-100%);";
        d2.style.cssText = cStyle + "top:0; right:0; width:50.5%; height:100%; transform:translateX(100%);";
      } else {
        d1.style.cssText = cStyle + "top:0; left:0; width:100%; height:50.5%; transform:translateY(-100%);";
        d2.style.cssText = cStyle + "bottom:0; left:0; width:100%; height:50.5%; transform:translateY(100%);";
      }
      
      loadingScreen.appendChild(d1);
      loadingScreen.appendChild(d2);
      loadingScreen.style.backgroundColor = 'transparent';
      loadingScreen.style.backdropFilter = 'none';
      
      if (content) {
        content.style.opacity = '0';
        content.style.transition = "opacity " + (duration/2) + "ms ease-in-out";
      }

      setTimeout(function() {
        requestAnimationFrame(function() {
          d1.style.transform = isHorizontal ? 'translateX(0)' : 'translateY(0)';
          d2.style.transform = isHorizontal ? 'translateX(0)' : 'translateY(0)';
          if (content) content.style.opacity = '1';
        });
      }, 50);
      return;
    }

    if (transitionType === 'pixelate') {
      const pixelSize = parseInt("${pixelSize || 40}");
      const pixelateMethod = "${pixelateMethod || 'fade'}";
      const bgColor = "${settings.backgroundColor || 'rgba(0,0,0,0.7)'}";
      const content = loadingScreen.querySelector('.loading-screen-content');
      const rect = loadingScreen.getBoundingClientRect();
      const cols = Math.ceil(rect.width / pixelSize);
      const rows = Math.ceil(rect.height / pixelSize);
      
      loadingScreen.style.transition = 'none';
      loadingScreen.querySelectorAll('.loading-slice, .loading-pixel').forEach(s => s.remove());

      const pixels = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const pixel = document.createElement('div');
          pixel.className = 'loading-pixel';
          pixel.style.cssText = "position:absolute; top:" + (r * pixelSize) + "px; left:" + (c * pixelSize) + "px; width:" + pixelSize + "px; height:" + pixelSize + "px; background:" + bgColor + "; z-index:10000; " + (pixelateMethod === 'fade' ? "transition:opacity " + (duration/2) + "ms ease-in-out;" : "transition:none !important;") + " pointer-events:none; opacity:0;";
          loadingScreen.appendChild(pixel);
          pixels.push(pixel);
        }
      }

      loadingScreen.style.backgroundColor = 'transparent';
      loadingScreen.style.backdropFilter = 'none';

      if (content) {
        content.style.opacity = '0';
        content.style.transition = pixelateMethod === 'fade' ? "opacity " + (duration/2) + "ms ease-in-out" : "none";
      }

      for (let i = pixels.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const temp = pixels[i]; pixels[i] = pixels[j]; pixels[j] = temp;
      }

      setTimeout(function() {
        requestAnimationFrame(function() {
          pixels.forEach(function(p, i) {
            setTimeout(function() {
              p.style.opacity = '1';
            }, (i / pixels.length) * duration);
          });
          if (content) content.style.opacity = '1';
        });
      }, 50);
      return;
    }

    // Reset styles for normal transitions before animation
    loadingScreen.style.transition = 'none';
    
    switch(transitionType) {
      case 'fade-out': loadingScreen.style.opacity = '0'; break;
      case 'slide-up': loadingScreen.style.transform = 'translateY(-100%)'; break;
      case 'slide-down': loadingScreen.style.transform = 'translateY(100%)'; break;
      case 'slide-left': loadingScreen.style.transform = 'translateX(-100%)'; break;
      case 'slide-right': loadingScreen.style.transform = 'translateX(100%)'; break;
      case 'shrink': loadingScreen.style.transform = 'scale(0)'; break;
    }

    setTimeout(function() {
      loadingScreen.style.transition = "opacity " + duration + "ms ease-in-out, transform " + duration + "ms ease-in-out";
      loadingScreen.style.opacity = '1';
      loadingScreen.style.transform = 'none';
    }, 50);
  }

  window.hideLoadingScreen = hideLoadingScreen;
  window.showLoadingScreen = showLoadingScreen;

  ${hasPillReveal ? `
  (function() {
    const pillOverlay = document.getElementById('pill-overlay');
    if (!pillOverlay) return;
    const style = getComputedStyle(pillOverlay);
    const disableOnMobile = parseInt(style.getPropertyValue('--disable-on-mobile')) === 1;
    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    if (disableOnMobile && isMobile) {
      pillOverlay.style.display = 'none';
    } else {
      if (hideTimeoutId) clearTimeout(hideTimeoutId);
      const delay = parseFloat(style.getPropertyValue('--reveal-delay')) * 1000;
      setTimeout(revealPill, delay);
    }
  })();` : ''}

  ${sectionTransition ? `
  // Section change transition handling
  document.addEventListener('click', function(e) {
    const anchor = e.target.closest('a');
    if (anchor && anchor.getAttribute('href') && anchor.getAttribute('href').startsWith('#')) {
      const targetHash = anchor.getAttribute('href');
      const currentHash = window.location.hash || '#';
      if (targetHash === currentHash) return;
      
      e.preventDefault();
      showLoadingScreen();
      
      const duration = Math.max(10, parseInt("${transitionDuration || 500}"));
      const blindsCount = parseInt("${settings.blindsCount || 12}");
      const transitionType = "${endTransition || 'fade-out'}";
      const totalWait = (transitionType === 'blinds-up') ? (duration + (blindsCount * 50)) : duration;

      setTimeout(function() {
        window.location.hash = targetHash;
        // Wait for page to properly change before playing transition to show new section
        setTimeout(function() {
          hideLoadingScreen();
        }, 500);
      }, totalWait + 50);
    }
  });` : ''}

  function updateLoadingPercentage(percent) {
    const pText = loadingScreen.querySelector('.percentage-text');
    if (pText) {
      const showPercent = ${components.find(c => c.type === 'percentage-text')?.properties['show-percent'] !== false};
      pText.textContent = percent + (showPercent ? '%' : '');
    }
    
    const liquidBar = loadingScreen.querySelector('.liquid-wave .wave-container');
    if (liquidBar) liquidBar.style.width = percent + '%';
    
    const laser = loadingScreen.querySelector('.scanning-laser .laser-line');
    if (laser) laser.style.top = percent + '%';
    
    const linearBar = loadingScreen.querySelector('.linear-progress .bar');
    if (linearBar) linearBar.style.width = percent + '%';

    const rainbowBar = loadingScreen.querySelector('.rainbow-progress .bar');
    if (rainbowBar) rainbowBar.style.width = percent + '%';

    const circularProgress = loadingScreen.querySelector('.circular-progress .progress');
    if (circularProgress) {
      const radius = 40;
      const circumference = 2 * Math.PI * radius;
      const offset = circumference - (percent / 100) * circumference;
      circularProgress.style.strokeDasharray = circumference + ' ' + circumference;
      circularProgress.style.strokeDashoffset = offset;
    }

    const fullscreenBars = loadingScreen.querySelectorAll('.fullscreen-progress .bar');
    fullscreenBars.forEach(bar => {
      if (bar.parentElement.classList.contains('vertical')) {
        bar.style.height = percent + '%';
      } else {
        bar.style.width = percent + '%';
      }
    });
    
    const mosaic = loadingScreen.querySelector('.tile-mosaic');
    if (mosaic) {
      const tiles = mosaic.querySelectorAll('.tile');
      const activeCount = Math.floor((percent / 100) * tiles.length);
      tiles.forEach((tile, i) => {
        if (i < activeCount) tile.classList.add('active');
        else tile.classList.remove('active');
      });
    }
  }

  ${useRealProgress ? `
  function trackRealProgress() {
    let progress = 0;
    let resourcesTotal = 0;
    let resourcesLoaded = 0;
    
    function updateProgress() {
      if (document.readyState === 'loading') {
        progress = Math.min(progress + 1, 25);
      } else if (document.readyState === 'interactive') {
        progress = Math.min(progress + 5, 75);
      } else if (document.readyState === 'complete') {
        progress = 100;
      }
      
      // Track image loading
      const images = document.querySelectorAll('img');
      const totalImages = images.length;
      let loadedImages = 0;
      
      images.forEach(img => {
        if (img.complete) loadedImages++;
      });
      
      if (totalImages > 0) {
        const imageProgress = (loadedImages / totalImages) * 30;
        progress = Math.max(progress, Math.min(progress + imageProgress, 90));
      }
      
      updateLoadingPercentage(Math.round(progress));
      
      if (progress >= 100) {
        updateLoadingPercentage(100);
        if (!loaded && ${autoHide}) {
          setTimeout(() => {
            if (!loaded) {
              loaded = true;
              hideLoadingScreen();
            }
          }, 500);
        }
        return;
      }
      
      requestAnimationFrame(updateProgress);
    }
    
    updateProgress();
    
    // Track additional loading events
    window.addEventListener('DOMContentLoaded', () => {
      progress = Math.max(progress, 60);
    });
    
    window.addEventListener('load', () => {
      progress = 100;
    });
    
    // Track resource loading
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.entryType === 'resource') {
          resourcesTotal++;
          if (entry.responseEnd > 0) {
            resourcesLoaded++;
            const resourceProgress = Math.min((resourcesLoaded / resourcesTotal) * 40, 40);
            progress = Math.max(progress, 25 + resourceProgress);
          }
        }
      }
    });
    
    if (window.PerformanceObserver) {
      observer.observe({ entryTypes: ['resource'] });
    }
  }` : `
  function simulateProgress() {
    let progress = 0;
    const interval = Math.floor(${autoHide ? minDisplayTime : fixedDisplayTime} / 100);
    
    const progressTimer = setInterval(function() {
      progress += 1;
      updateLoadingPercentage(progress);
      
      if (progress >= 100) {
        clearInterval(progressTimer);
        setTimeout(() => {
          if (!loaded) {
            loaded = true;
            ${autoHide ? 'hideLoadingScreen();' : ''}
          }
        }, 500);
      }
    }, interval);
  }
  `};
})();`;

    return js;
  }

  function generateCompleteCodeSnippet(components, settings, shouldMinify = false, skipInitialLoad = false) {
    let htmlCode = generateHtmlSnippet(components, settings, skipInitialLoad);
    let cssCode = generateCssSnippet(components, settings);
    let jsCode = generateJsSnippet(components, settings, skipInitialLoad);

    if (shouldMinify) {
      // Simple minification logic
      htmlCode = htmlCode.replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').trim();
      cssCode = cssCode.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*([{}|:;,])\s*/g, '$1').replace(/\s\s+/g, ' ').trim();
      jsCode = jsCode.replace(/\/\/\s.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*([=+\-*/%&|^!<>?:;,{}()\[\]])\s*/g, '$1').replace(/\s\s+/g, ' ').trim();
    }

    if (shouldMinify) {
      return `${htmlCode}<style>${cssCode}</style><script>${jsCode}</script><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@400;500;700&family=Inter:wght@400;500;700&family=Manrope:wght@400;500;700&family=Montserrat:wght@400;500;700&family=Nunito:wght@400;500;700&family=Open+Sans:wght@400;500;700&family=Poppins:wght@400;500;700&family=Raleway:wght@400;500;700&family=Roboto:wght@400;500;700&family=Source+Sans+Pro:wght@400;600;700&display=swap" rel="stylesheet">`;
    }

    return `${htmlCode}

<style>
${cssCode}
</style>

<script>
${jsCode}
</script>

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@400;500;700&family=Inter:wght@400;500;700&family=Manrope:wght@400;500;700&family=Montserrat:wght@400;500;700&family=Nunito:wght@400;500;700&family=Open+Sans:wght@400;500;700&family=Poppins:wght@400;500;700&family=Raleway:wght@400;500;700&family=Roboto:wght@400;500;700&family=Source+Sans+Pro:wght@400;600;700&display=swap" rel="stylesheet"`;
  }

  function updateLivePreview(components, settings, skipInitialLoad) {
    const iframe = document.getElementById('export-live-preview-iframe');
    if (!iframe) return;

    const html = generateHtmlSnippet(components, settings, skipInitialLoad);
    const css = generateCssSnippet(components, settings);
    const js = generateJsSnippet(components, settings, skipInitialLoad);
    const websiteUrl = document.getElementById('website-url')?.value || 'https://example.com';

    const doc = iframe.contentDocument || iframe.contentWindow.document;
    
    // Construct full HTML for iframe
    const fullContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@400;500;700&family=Inter:wght@400;500;700&family=Manrope:wght@400;500;700&family=Montserrat:wght@400;500;700&family=Nunito:wght@400;500;700&family=Open+Sans:wght@400;500;700&family=Poppins:wght@400;500;700&family=Raleway:wght@400;500;700&family=Roboto:wght@400;500;700&family=Source+Sans+Pro:wght@400;600;700&display=swap" rel="stylesheet">
        <style>
          body, html { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: #000; }
          .website-bg { position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: none; z-index: 0; pointer-events: none; }
          ${css}
          /* Custom styles to ensure it fills the iframe viewport nicely */
          .loading-screen { position: absolute !important; }
        </style>
      </head>
      <body>
        <iframe class="website-bg" src="${websiteUrl}"></iframe>
        ${html}
        <script>${js}</script>
      </body>
      </html>
    `;

    doc.open();
    doc.write(fullContent);
    doc.close();
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}