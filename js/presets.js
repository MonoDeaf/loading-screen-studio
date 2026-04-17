export function initializePresets() {
    const STORAGE_KEY = 'monoforge_loading_presets';
    const presetsList = document.getElementById('presets-list');
    const nameInput = document.getElementById('preset-name-input');
    const saveBtn = document.getElementById('save-preset-btn');
    const menuBtn = document.getElementById('presets-menu-btn');
    const dropdownContent = document.getElementById('presets-dropdown-content');

    // Toggle dropdown
    menuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isActive = dropdownContent.classList.contains('active');
        closeAllDropdowns();
        if (!isActive) {
            dropdownContent.classList.add('active');
            menuBtn.classList.add('active');
        }
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.presets-dropdown')) {
            closeAllDropdowns();
        }
    });

    function closeAllDropdowns() {
        dropdownContent.classList.remove('active');
        menuBtn.classList.remove('active');
    }

    function getPresets() {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    }

    function savePresets(presets) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(presets));
    }

    function renderPresets() {
        const presets = getPresets();
        presetsList.innerHTML = '';

        if (presets.length === 0) {
            presetsList.innerHTML = '<div style="color: #666; font-size: 12px; text-align: center; padding: 10px;">No saved presets</div>';
            return;
        }

        presets.reverse().forEach(preset => {
            const item = document.createElement('div');
            item.className = 'preset-item';
            
            const dateStr = new Date(preset.id).toLocaleDateString();
            
            item.innerHTML = `
                <div class="preset-info" title="Click to load">
                    <span class="preset-name">${preset.name}</span>
                    <span class="preset-date">${dateStr}</span>
                </div>
                <div class="preset-actions">
                    <button class="preset-action-btn delete" title="Delete Preset">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                    </button>
                </div>
            `;

            const info = item.querySelector('.preset-info');
            info.addEventListener('click', () => loadPreset(preset));

            const delBtn = item.querySelector('.delete');
            delBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (confirm(`Delete preset "${preset.name}"?`)) {
                    const updated = getPresets().filter(p => p.id !== preset.id);
                    savePresets(updated);
                    renderPresets();
                }
            });

            presetsList.appendChild(item);
        });
    }

    function loadPreset(preset) {
        if (!window.loadingScreenManager) return;

        // Clear existing component in UI
        const content = document.querySelector('.loading-screen-content');
        if (content) content.innerHTML = '';
        
        // Update manager state
        window.loadingScreenManager.components = [];
        window.loadingScreenManager.settings = JSON.parse(JSON.stringify(preset.settings));

        // Re-apply global settings
        window.loadingScreenManager.applySettings();
        
        // Sync Sidebar UI for settings
        syncSettingsUI(preset.settings);

        // Re-create components
        if (preset.components && preset.components.length > 0) {
            preset.components.forEach(compData => {
                window.dispatchEvent(new CustomEvent('createcomponent', {
                    detail: { 
                        type: compData.type,
                        properties: compData.properties
                    }
                }));
            });
        }

        // Close dropdown after loading
        closeAllDropdowns();
    }

    function syncSettingsUI(settings) {
        const bgColorInput = document.querySelector('[data-prop="bg-color"]');
        const bgOpacityInput = document.querySelector('[data-prop="bg-opacity"]');
        const backdropFilterSelect = document.querySelector('[data-prop="backdrop-filter"]');
        const filterIntensityInput = document.querySelector('[data-prop="filter-intensity"]');
        const transitionDurationInput = document.querySelector('[data-prop="transition-duration"]');
        const endTransitionSelect = document.querySelector('[data-prop="end-transition"]');
        const blindsCountInput = document.querySelector('[data-prop="blinds-count"]');
        const pixelSizeInput = document.querySelector('[data-prop="pixel-size"]');
        const pixelateMethodSelect = document.querySelector('[data-prop="pixelate-method"]');
        const showLogoCheckbox = document.getElementById('show-logo');
        const logoSizeInput = document.getElementById('logo-size-input');

        if (settings.backgroundColor) {
            // Extract hex and opacity from rgba
            const rgba = settings.backgroundColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
            if (rgba) {
                const r = parseInt(rgba[1]);
                const g = parseInt(rgba[2]);
                const b = parseInt(rgba[3]);
                const a = rgba[4] ? parseFloat(rgba[4]) : 1;
                const hex = "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
                if (bgColorInput) bgColorInput.value = hex;
                if (bgOpacityInput) {
                    bgOpacityInput.value = a;
                    bgOpacityInput.dispatchEvent(new Event('input'));
                }
            }
        }

        if (backdropFilterSelect) backdropFilterSelect.value = settings.backdropFilter || 'none';
        if (filterIntensityInput) {
            filterIntensityInput.value = settings.filterIntensity || 5;
            filterIntensityInput.dispatchEvent(new Event('input'));
        }
        if (transitionDurationInput) transitionDurationInput.value = settings.transitionDuration || 500;
        if (endTransitionSelect) endTransitionSelect.value = settings.endTransition || 'fade-out';
        if (blindsCountInput) {
            blindsCountInput.value = settings.blindsCount || 12;
            blindsCountInput.dispatchEvent(new Event('input'));
        }
        if (pixelSizeInput) {
            pixelSizeInput.value = settings.pixelSize || 40;
            pixelSizeInput.dispatchEvent(new Event('input'));
        }
        if (pixelateMethodSelect) {
            pixelateMethodSelect.value = settings.pixelateMethod || 'fade';
        }
        if (showLogoCheckbox) showLogoCheckbox.checked = settings.showLogo || false;
        if (logoSizeInput && settings.logoSize) {
          logoSizeInput.value = settings.logoSize;
          logoSizeInput.dispatchEvent(new Event('input'));
        }
        
        // Update visibility of intensity input
        if (backdropFilterSelect) backdropFilterSelect.dispatchEvent(new Event('change'));
        // Update logo visibility in sidebar
        if (showLogoCheckbox) showLogoCheckbox.dispatchEvent(new Event('change'));
    }

    saveBtn.addEventListener('click', () => {
        const name = nameInput.value.trim() || 'Untitled Preset';
        if (!window.loadingScreenManager) return;

        const newPreset = {
            id: Date.now(),
            name: name,
            components: JSON.parse(JSON.stringify(window.loadingScreenManager.components)),
            settings: JSON.parse(JSON.stringify(window.loadingScreenManager.settings))
        };

        const presets = getPresets();
        presets.push(newPreset);
        savePresets(presets);
        
        nameInput.value = '';
        renderPresets();
        
        // Feedback
        saveBtn.style.background = '#28a745';
        setTimeout(() => saveBtn.style.background = '', 500);
    });

    // Handle Enter key on name input
    nameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') saveBtn.click();
    });

    renderPresets();
}