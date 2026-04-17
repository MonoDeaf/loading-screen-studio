document.addEventListener('DOMContentLoaded', () => {
  // Tool selection
  const tools = document.querySelectorAll('.tool');
  tools.forEach(tool => {
    tool.addEventListener('click', () => {
      tools.forEach(t => t.classList.remove('active'));
      tool.classList.add('active');
    });
  });

  // Layer selection
  const layers = document.querySelectorAll('.layer-list li');
  layers.forEach(layer => {
    layer.addEventListener('click', (e) => {
      if (!e.target.closest('.delete-btn')) {
        layers.forEach(l => l.classList.remove('active'));
        layer.classList.add('active');
      }
    });
  });

  // Range input updates
  const rangeInputs = document.querySelectorAll('input[type="range"]');
  rangeInputs.forEach(input => {
    input.addEventListener('input', (e) => {
      // Update UI based on range input changes
      console.log(`${e.target.previousElementSibling.textContent}: ${e.target.value}`);
    });
  });

  // Number input updates
  const numberInputs = document.querySelectorAll('input[type="number"]');
  numberInputs.forEach(input => {
    input.addEventListener('change', (e) => {
      // Update UI based on number input changes
      console.log(`Value changed to: ${e.target.value}`);
    });
  });

  // Layer creation functionality
  const addLayerBtn = document.querySelector('.add-layer-btn');
  const modalBackdrop = document.querySelector('.modal-backdrop');
  const layerList = document.querySelector('.layer-list');

  addLayerBtn.addEventListener('click', () => {
    modalBackdrop.classList.add('active');
  });

  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) {
      modalBackdrop.classList.remove('active');
    }
  });

  // Modified layer creation functionality
  const layerOptions = document.querySelectorAll('.layer-option');
  layerOptions.forEach(option => {
    option.addEventListener('click', () => {
      const newLayer = document.createElement('li');
      newLayer.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 16 16">
          <rect x="3" y="3" width="10" height="10" fill="#f1f1f1"/>
        </svg>
        <span>Image</span>
        <button class="delete-btn">
          <svg width="16" height="16" viewBox="0 0 16 16">
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2"/>
          </svg>
        </button>
      `;
      
      layerList.appendChild(newLayer);
      modalBackdrop.classList.remove('active');

      // Modified image placeholder creation and positioning
      const canvasArea = document.querySelector('.canvas-area');
      const canvas = document.querySelector('.canvas');
      const placeholderID = `image-${Date.now()}`;
      const placeholder = document.createElement('div');
      placeholder.className = 'image-placeholder';
      placeholder.id = placeholderID;
      
      // Add data attribute to link placeholder with layer
      placeholder.dataset.layerId = placeholderID;
      newLayer.dataset.layerId = placeholderID;
      
      // Calculate center position relative to the scrolled canvas area
      const canvasRect = canvas.getBoundingClientRect();
      const scrollLeft = canvasArea.scrollLeft;
      const scrollTop = canvasArea.scrollTop;
      const viewportWidth = canvasArea.clientWidth;
      const viewportHeight = canvasArea.clientHeight;
      
      const centerX = scrollLeft + (viewportWidth - 200) / 2; // 200 is initial placeholder width
      const centerY = scrollTop + (viewportHeight - 200) / 2; // 200 is initial placeholder height
      
      placeholder.style.left = `${centerX}px`;
      placeholder.style.top = `${centerY}px`;
      
      placeholder.innerHTML = `
        <div class="upload-content">
          <svg width="32" height="32" viewBox="0 0 32 32">
            <path d="M16 8v16M8 16h16" stroke="#f1f1f1" stroke-width="2"/>
          </svg>
          <span>Click to upload image</span>
          <input type="file" accept="image/*,.svg" style="display: none">
        </div>
      `;
      canvas.appendChild(placeholder);

      // Add selection handles
      const handles = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
      handles.forEach(position => {
        const handle = document.createElement('div');
        handle.className = `selection-handle ${position}`;
        handle.style.display = 'none';
        placeholder.appendChild(handle);
      });

      // Handle file upload and image resizing
      const fileInput = placeholder.querySelector('input[type="file"]');
      
      // Image upload handler
      placeholder.addEventListener('click', (e) => {
        if (!placeholder.classList.contains('has-image')) {
          fileInput.click();
        }
      });
      
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (event) => {
            const img = new Image();
            img.src = event.target.result;
            img.className = 'uploaded-image';
            
            img.onload = () => {
              const maxInitialWidth = 400; 
              const maxInitialHeight = 400; 
              
              const aspectRatio = img.naturalWidth / img.naturalHeight;
              let newWidth = img.naturalWidth;
              let newHeight = img.naturalHeight;
              
              if (newWidth > maxInitialWidth || newHeight > maxInitialHeight) {
                if (aspectRatio > 1) {
                  newWidth = maxInitialWidth;
                  newHeight = newWidth / aspectRatio;
                } else {
                  newHeight = maxInitialHeight;
                  newWidth = newHeight * aspectRatio;
                }
              }
              
              // Store current position before clearing placeholder content
              const currentLeft = placeholder.style.left;
              const currentTop = placeholder.style.top;
              
              // Clear placeholder and add image
              placeholder.innerHTML = '';
              img.style.width = `${newWidth}px`;
              img.style.height = `${newHeight}px`;
              placeholder.appendChild(img);
              placeholder.classList.add('has-image');
              
              // Restore position
              placeholder.style.left = currentLeft;
              placeholder.style.top = currentTop;
              
              // Re-add selection handles
              handles.forEach(position => {
                const handle = document.createElement('div');
                handle.className = `selection-handle ${position}`;
                handle.style.display = 'none';
                placeholder.appendChild(handle);
              });

              // Initialize resizing functionality
              initializeResizing(placeholder);
            };
          };
          reader.readAsDataURL(file);
        }
      });

      // Initialize resizing functionality
      function initializeResizing(element) {
        const handles = element.querySelectorAll('.selection-handle');
        
        handles.forEach(handle => {
          handle.addEventListener('mousedown', startResizing);
        });

        function startResizing(e) {
          e.stopPropagation(); // Prevent dragging when resizing
          
          const handle = e.target;
          const image = element.querySelector('img');
          const rect = image.getBoundingClientRect();
          const startX = e.clientX;
          const startY = e.clientY;
          
          // Store initial dimensions and position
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

            // Maintain aspect ratio
            newHeight = newWidth / aspectRatio;

            if (isTopHandle) {
              const deltaY = (startY - e.clientY);
              newHeight = initialHeight + deltaY;
              newTop = initialTop - deltaY;
              // Recalculate width to maintain aspect ratio
              newWidth = newHeight * aspectRatio;
              if (isLeftHandle) {
                newLeft = initialLeft - (newWidth - initialWidth);
              }
            }

            // Enforce minimum size
            if (newWidth >= 50 && newHeight >= 50) {
              image.style.width = `${newWidth}px`;
              image.style.height = `${newHeight}px`;
              element.style.left = `${newLeft}px`;
              element.style.top = `${newTop}px`;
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

      // Modified dragging functionality
      let isDragging = false;
      let currentX;
      let currentY;
      let initialX;
      let initialY;

      placeholder.addEventListener('mousedown', (e) => {
        if (placeholder.classList.contains('has-image')) {
          e.stopPropagation();
          isDragging = true;
          placeholder.classList.add('dragging');
          
          const rect = placeholder.getBoundingClientRect();
          const offsetX = e.clientX - rect.left;
          const offsetY = e.clientY - rect.top;
          
          initialX = e.clientX - offsetX;
          initialY = e.clientY - offsetY;
          
          // Update selection states
          document.querySelectorAll('.image-placeholder').forEach(p => {
            p.classList.remove('selected');
            p.querySelectorAll('.selection-handle').forEach(handle => {
              handle.style.display = 'none';
            });
          });
          
          document.querySelectorAll('.layer-list li').forEach(layer => {
            layer.classList.remove('active');
          });
          
          placeholder.classList.add('selected');
          placeholder.querySelectorAll('.selection-handle').forEach(handle => {
            handle.style.display = 'block';
          });
          
          // Highlight corresponding layer
          const correspondingLayer = document.querySelector(`.layer-list li[data-layer-id="${placeholder.dataset.layerId}"]`);
          if (correspondingLayer) {
            correspondingLayer.classList.add('active');
          }
        }
      });

      // Add click handler to canvas to deselect images
      document.querySelector('.canvas').addEventListener('mousedown', (e) => {
        if (e.target.classList.contains('canvas')) {
          // Deselect all placeholders
          document.querySelectorAll('.image-placeholder').forEach(p => {
            p.classList.remove('selected');
            p.querySelectorAll('.selection-handle').forEach(handle => {
              handle.style.display = 'none';
            });
          });
          
          // Deselect all layers
          document.querySelectorAll('.layer-list li').forEach(layer => {
            layer.classList.remove('active');
          });
        }
      });

      document.addEventListener('mousemove', (e) => {
        if (isDragging) {
          e.preventDefault();
          
          currentX = e.clientX - initialX;
          currentY = e.clientY - initialY;
          
          placeholder.style.left = `${currentX}px`;
          placeholder.style.top = `${currentY}px`;
        }
      });

      document.addEventListener('mouseup', () => {
        isDragging = false;
        placeholder.classList.remove('dragging');
      });

      // Modified layer click handler to sync selections
      newLayer.addEventListener('click', (e) => {
        if (!e.target.closest('.delete-btn')) {
          // Deselect all layers
          document.querySelectorAll('.layer-list li').forEach(l => l.classList.remove('active'));
          newLayer.classList.add('active');
          
          // Deselect all placeholders
          document.querySelectorAll('.image-placeholder').forEach(p => {
            p.classList.remove('selected');
            p.querySelectorAll('.selection-handle').forEach(handle => {
              handle.style.display = 'none';
            });
          });
          
          // Find and highlight corresponding placeholder
          const correspondingPlaceholder = document.querySelector(`.image-placeholder[data-layer-id="${newLayer.dataset.layerId}"]`);
          if (correspondingPlaceholder) {
            correspondingPlaceholder.classList.add('selected');
            correspondingPlaceholder.querySelectorAll('.selection-handle').forEach(handle => {
              handle.style.display = 'block';
            });
          }
        }
      });

      // Add delete functionality
      const deleteBtn = newLayer.querySelector('.delete-btn');
      deleteBtn.addEventListener('click', () => {
        document.getElementById(placeholderID)?.remove();
        newLayer.remove();
      });
    });
  });

  // Add delete buttons to existing layers
  const existingLayers = document.querySelectorAll('.layer-list li');
  existingLayers.forEach(layer => {
    if (!layer.querySelector('.delete-btn')) {
      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'delete-btn';
      deleteBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 16 16">
          <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2"/>
        </svg>
      `;
      
      deleteBtn.addEventListener('click', () => {
        layer.remove();
      });
      
      layer.appendChild(deleteBtn);
    }
  });

  // Canvas dragging functionality
  const canvasArea = document.querySelector('.canvas-area');
  let isDraggingCanvas = false;
  let startX, startY, scrollLeft, scrollTop;

  canvasArea.addEventListener('mousedown', (e) => {
    isDraggingCanvas = true;
    canvasArea.style.cursor = 'grabbing';
    
    startX = e.pageX - canvasArea.offsetLeft;
    startY = e.pageY - canvasArea.offsetTop;
    scrollLeft = canvasArea.scrollLeft;
    scrollTop = canvasArea.scrollTop;
  });

  canvasArea.addEventListener('mouseleave', () => {
    isDraggingCanvas = false;
    canvasArea.style.cursor = 'grab';
  });

  canvasArea.addEventListener('mouseup', () => {
    isDraggingCanvas = false;
    canvasArea.style.cursor = 'grab';
  });

  canvasArea.addEventListener('mousemove', (e) => {
    if (!isDraggingCanvas) return;

    e.preventDefault();
    const x = e.pageX - canvasArea.offsetLeft;
    const y = e.pageY - canvasArea.offsetTop;

    const moveX = x - startX;
    const moveY = y - startY;

    canvasArea.scrollLeft = scrollLeft - moveX;
    canvasArea.scrollTop = scrollTop - moveY;
  });

  // Center the canvas area initially
  window.addEventListener('load', () => {
    canvasArea.scrollLeft = (canvasArea.scrollWidth - canvasArea.clientWidth) / 2;
    canvasArea.scrollTop = (canvasArea.scrollHeight - canvasArea.clientHeight) / 2;
  });

  // Prevent drag start on canvas content
  document.querySelector('.canvas').addEventListener('dragstart', (e) => {
    e.preventDefault();
  });

  // Add chat box close handler
  const chatBox = document.querySelector('.chat-box');
  const chatBoxCloseBtn = document.querySelector('.chat-box-close'); 

  chatBoxCloseBtn?.addEventListener('click', () => {
    chatBox.style.display = 'none';
  });
});