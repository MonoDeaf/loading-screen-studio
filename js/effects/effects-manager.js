import { applyRotateEffect } from './rotate.js';
import { applyHoverBloomEffect } from './hover-bloom.js';
import { applyHoverTiltEffect } from './hover-tilt.js';

export class EffectsManager {
  constructor() {
    this.activeEffects = new Map();
    
    // Register available effects with their parameters
    this.effects = {
      rotate: {
        apply: applyRotateEffect,
        params: {
          speed: {
            type: 'range',
            label: 'Speed',
            min: 0.1,
            max: 5,
            step: 0.1,
            default: 1
          },
          direction: {
            type: 'select',
            label: 'Direction',
            options: ['clockwise', 'counter-clockwise'],
            default: 'clockwise'
          }
        }
      },
      'hover-bloom': {
        apply: applyHoverBloomEffect,
        params: {
          intensity: {
            type: 'range',
            label: 'Intensity',
            min: 0.1,
            max: 5,
            step: 0.1,
            default: 2
          },
          radius: {
            type: 'range',
            label: 'Radius',
            min: 0.1,
            max: 1,
            step: 0.1,
            default: 0.3
          },
          color: {
            type: 'color',
            label: 'Bloom Color',
            default: '#9d8cff'
          }
        }
      },
      'hover-tilt': {
        apply: applyHoverTiltEffect,
        params: {
          maxTilt: {
            type: 'range',
            label: 'Tilt Amount',
            min: 5,
            max: 45,
            step: 1,
            default: 15
          },
          scale: {
            type: 'range',
            label: 'Scale',
            min: 1,
            max: 1.2,
            step: 0.01,
            default: 1.05
          },
          speed: {
            type: 'range',
            label: 'Speed',
            min: 50,
            max: 500,
            step: 10,
            default: 150
          },
          shadowAmount: {
            type: 'range',
            label: 'Shadow Amount',
            min: 0,
            max: 100,
            step: 1,
            default: 30
          }
        }
      }
    };
  }

  applyEffect(elementId, effectName, params = {}) {
    const element = document.querySelector(`[data-layer-id="${elementId}"]`);
    if (!element) return;

    // Remove any existing effect first
    this.removeEffect(elementId);

    // Merge default parameters with provided ones
    const effect = this.effects[effectName];
    const effectParams = {};
    
    if (effect.params) {
      Object.keys(effect.params).forEach(key => {
        effectParams[key] = params[key] ?? effect.params[key].default;
      });
    }

    // Apply new effect and store cleanup function
    const cleanup = effect.apply?.(element, effectParams);
    if (cleanup) {
      this.activeEffects.set(elementId, {
        name: effectName,
        params: effectParams,
        cleanup
      });
    }
  }

  updateEffectParams(elementId, params) {
    const effect = this.activeEffects.get(elementId);
    if (effect) {
      // Remove current effect
      effect.cleanup();
      
      // Reapply with new parameters
      this.applyEffect(elementId, effect.name, {
        ...effect.params,
        ...params
      });
    }
  }

  removeEffect(elementId) {
    const effect = this.activeEffects.get(elementId);
    if (effect?.cleanup) {
      effect.cleanup();
      this.activeEffects.delete(elementId);
    }
  }

  getActiveEffect(elementId) {
    return this.activeEffects.get(elementId)?.name;
  }

  getEffectParams(elementId) {
    return this.activeEffects.get(elementId)?.params;
  }
}