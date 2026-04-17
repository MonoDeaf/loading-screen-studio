export class ExportManager {
  constructor() {
    this.layers = new Map();
    this.nextLayerId = 0;
    
    // Add observer initialization 
    this.initializeObserver();
  }

  initializeObserver() {
    // Create MutationObserver to watch for changes
    this.observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        // Handle both node and characterData mutations
        if (mutation.type === 'characterData') {
          // For text content changes
          const element = mutation.target.parentElement?.closest('[data-layer-id]');
          if (element) {
            const layerId = element.dataset.layerId;
            // Update text content
            this.updateLayerContent(layerId, mutation.target.textContent);
          }
        } else {
          // For other changes like attributes
          const element = mutation.target.closest('[data-layer-id]');
          if (element) {
            const layerId = element.dataset.layerId;
            
            if (mutation.target.classList?.contains('text-content')) {
              // Update text content
              this.updateLayerContent(layerId, mutation.target.textContent);
            }
            
            // Update position/dimensions
            const rect = element.getBoundingClientRect();
            this.updateLayerProperties(layerId, {
              x: parseInt(element.style.left),
              y: parseInt(element.style.top),
              width: rect.width,
              height: rect.height
            });
          }
        }
      });
      
      // Trigger export preview update
      this.notifyChange();
    });

    // Observe canvas area for changes
    const canvas = document.querySelector('.canvas');
    if (canvas) {
      this.observer.observe(canvas, {
        childList: true,
        subtree: true,
        characterData: true,
        characterDataOldValue: true,
        attributes: true,
        attributeFilter: ['style', 'class']
      });
    }
  }

  addLayer(type, properties = {}) {
    const layerId = this.nextLayerId++;
    
    this.layers.set(layerId, {
      type,
      properties: { ...properties },
      content: null,
      effects: []
    });

    return layerId;
  }

  updateLayerContent(layerId, content) {
    const layer = this.layers.get(layerId);
    if (layer) {
      layer.content = content;
      this.notifyChange();
    }
  }

  updateLayerProperties(layerId, properties) {
    const layer = this.layers.get(layerId);
    if (layer) {
      layer.properties = { ...layer.properties, ...properties };
      this.notifyChange();
    }
  }

  notifyChange() {
    // Dispatch custom event when layers change
    window.dispatchEvent(new CustomEvent('layersupdate'));
  }

  generateEmbed() {
    const css = this.generateLayerStyles();
    const html = this.generateLayerMarkup();
    
    return {
      html: `<div class="animation-container">\n${html}\n</div>`,
      css: `.animation-container {\n  position: relative;\n  width: 100%;\n  height: 100vh;\n  background: #090909;\n  overflow: hidden;\n}\n\n${css}`,
      combined: `<div class="animation-container" style="position:relative; width:100%; height:100vh; background:#090909; overflow:hidden;">\n${html}\n</div>`
    };
  }

  generateStandaloneCode() {
    let html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Exported Animation</title>
  <style>
    .animation-container {
      position: relative;
      width: 100%;
      height: 100vh;
      background: #090909;
      overflow: hidden;
    }
    
    ${this.generateLayerStyles()}
  </style>
</head>
<body>
  <div class="animation-container">
    ${this.generateLayerMarkup()}
  </div>

  <script>
    ${this.generateLayerScripts()}
  </script>
</body>
</html>`;

    return {
      html,
      preview: `
        <div class="animation-container">
          ${this.generateLayerMarkup()}
        </div>
      `
    };
  }

  generateLayerStyles() {
    let css = '';
    
    this.layers.forEach((layer, id) => {
      const uniqueId = `layer-${id}`;
      
      switch (layer.type) {
        case 'text':
          css += `
            #${uniqueId} {
              position: absolute;
              left: ${layer.properties.x || 0}px;
              top: ${layer.properties.y || 0}px;
              font-family: ${layer.properties.fontFamily || 'Arial, sans-serif'};
              font-size: ${layer.properties.fontSize || 16}px;
              color: ${layer.properties.color || '#000'};
              transform-origin: center;
              ${this.generateEffectStyles(layer.effects)}
            }`;
          break;
          
        case 'image':
          css += `
            #${uniqueId} {
              position: absolute;
              left: ${layer.properties.x || 0}px;
              top: ${layer.properties.y || 0}px;
              width: ${layer.properties.width || 200}px;
              height: ${layer.properties.height || 200}px;
              transform-origin: center;
              ${this.generateEffectStyles(layer.effects)}
            }
            
            #${uniqueId} img {
              width: 100%;
              height: 100%;
              object-fit: contain;
            }`;
          break;
      }
    });
    
    return css;
  }

  generateLayerMarkup() {
    let html = '';
    
    this.layers.forEach((layer, id) => {
      const uniqueId = `layer-${id}`;
      
      switch (layer.type) {
        case 'text':
          html += `
            <div id="${uniqueId}" class="animated-text">
              ${layer.content || 'Text'}
            </div>`;
          break;
          
        case 'image':
          html += `
            <div id="${uniqueId}" class="animated-image">
              <img src="${layer.content || ''}" alt="" />
            </div>`;
          break;
      }
    });
    
    return html;
  }

  generateLayerScripts() {
    let js = `
      document.addEventListener('DOMContentLoaded', () => {
        ${Array.from(this.layers.entries()).map(([id, layer]) => {
          return `
            const layer${id} = document.getElementById('layer-${id}');
            ${this.generateEffectScripts(layer.effects, id)}
          `;
        }).join('\n')}
      });
    `;
    
    return js;
  }

  generateEffectStyles(effects = []) {
    return effects.map(effect => {
      switch (effect.type) {
        case 'fade':
          return 'opacity: 0; transition: opacity 0.3s ease;';
        case 'scale':
          return 'transform: scale(0); transition: transform 0.3s ease;';
        default:
          return '';
      }
    }).join('\n');
  }

  generateEffectScripts(effects = [], layerId) {
    return effects.map(effect => {
      switch (effect.type) {
        case 'fade':
          return `layer${layerId}.style.opacity = 1;`;
        case 'scale':
          return `layer${layerId}.style.transform = 'scale(1)';`;
        default:
          return '';
      }
    }).join('\n');
  }
}

window.loadingScreenManager = {
  components: [],
  settings: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    backdropFilter: 'none',
    filterIntensity: 5,
    transitionDuration: 500,
    showLogo: false,
    logoSrc: null,
    endTransition: 'fade-out',
  }
};