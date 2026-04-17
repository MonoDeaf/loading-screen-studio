export function initializeMouseEffects(element) {
  // Add null checks and error handling
  if (!element) {
    console.error('Mouse layer element is null');
    return;
  }
  
  // Ensure canvas exists
  let canvas = element.querySelector('.mouse-effect-canvas');
  if (!canvas) {
    console.error('Canvas element not found - creating new canvas');
    canvas = document.createElement('canvas');
    canvas.className = 'mouse-effect-canvas';
    element.appendChild(canvas);
  }

  // Get WebGL context with error handling 
  const gl = canvas.getContext('webgl');
  if (!gl) {
    console.error('WebGL not supported');
    return;
  }

  // Update canvas size initially
  function updateCanvasSize() {
    if (canvas && element) {
      canvas.width = element.clientWidth || 200;
      canvas.height = element.clientHeight || 200;
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
  }
  updateCanvasSize();

  // Basic vertex shader
  const vertexShader = gl.createShader(gl.VERTEX_SHADER);
  gl.shaderSource(vertexShader, `
    attribute vec2 position;
    void main() {
      gl_Position = vec4(position, 0.0, 1.0);
    }
  `);
  gl.compileShader(vertexShader);

  // Basic fragment shader
  const fragmentShader = gl.createShader(gl.FRAGMENT_SHADER);
  gl.shaderSource(fragmentShader, `
    precision mediump float;
    uniform vec2 mouse;
    uniform vec2 resolution;
    uniform float time;
    
    void main() {
      vec2 uv = gl_FragCoord.xy / resolution;
      vec2 m = mouse / resolution;
      float d = distance(uv, m);
      float glow = 0.03 / d;
      vec3 color = vec3(0.6, 0.4, 1.0) * glow;
      gl_FragColor = vec4(color, 1.0);
    }
  `);
  gl.compileShader(fragmentShader);

  // Create program
  const program = gl.createProgram();
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.useProgram(program);

  // Set up buffers
  const vertices = new Float32Array([
    -1, -1,
    1, -1,
    -1, 1,
    1, 1
  ]);
  
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

  // Set up attributes and uniforms
  const position = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const mouseUniform = gl.getUniformLocation(program, 'mouse');
  const resolutionUniform = gl.getUniformLocation(program, 'resolution');
  const timeUniform = gl.getUniformLocation(program, 'time');

  // Animation loop
  let mouseX = 0, mouseY = 0;
  let time = 0;
  let isAnimating = true;

  // Update properties panel with error handling
  function updateProperties() {
    const propertiesPanel = document.querySelector('.properties-panel .panel-content');
    if (!propertiesPanel) {
      console.error('Properties panel not found');
      return;
    }

    // Update panel content with error handling
    try {
      propertiesPanel.innerHTML = `
        <div class="property">
          <label>Mouse Effects</label>
          <div class="mouse-effects-grid">
            <button class="effect-btn active" data-effect="glow">
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="6" fill="none" stroke="#f1f1f1" stroke-width="2"/>
                <circle cx="12" cy="12" r="2" fill="#f1f1f1"/>
              </svg>
              <span>Glow</span>
            </button>
            <button class="effect-btn" data-effect="particles">
              <svg viewBox="0 0 24 24">
                <circle cx="8" cy="8" r="2" fill="#f1f1f1"/>
                <circle cx="16" cy="12" r="2" fill="#f1f1f1"/>
                <circle cx="12" cy="16" r="2" fill="#f1f1f1"/>
              </svg>
              <span>Particles</span>
            </button>
            <button class="effect-btn" data-effect="ripple">
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="4" fill="none" stroke="#f1f1f1" stroke-width="2"/>
                <circle cx="12" cy="12" r="8" fill="none" stroke="#f1f1f1" stroke-width="1" opacity="0.5"/>
              </svg>
              <span>Ripple</span>
            </button>
            <button class="effect-btn" data-effect="trail">
              <svg viewBox="0 0 24 24">
                <path d="M4 12h16" stroke="#f1f1f1" stroke-width="2" stroke-linecap="round"/>
                <circle cx="12" cy="12" r="2" fill="#f1f1f1"/>
              </svg>
              <span>Trail</span>
            </button>
          </div>
        </div>
      `;

      // Add effect button handlers with error checking
      const effectButtons = propertiesPanel.querySelectorAll('.effect-btn');
      if (effectButtons) {
        effectButtons.forEach(btn => {
          btn.addEventListener('click', () => {
            effectButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const effect = btn.dataset.effect;
            if (effect) {
              updateShader(effect);
            }
          });
        });
      }
    } catch (error) {
      console.error('Error updating properties panel:', error);
    }
  }

  // Update shader based on selected effect
  function updateShader(effect) {
    // Update fragment shader based on selected effect
    let fragmentSource = '';
    
    switch(effect) {
      case 'glow':
        fragmentSource = `
          precision mediump float;
          uniform vec2 mouse;
          uniform vec2 resolution;
          uniform float time;
          
          void main() {
            vec2 uv = gl_FragCoord.xy / resolution;
            vec2 m = mouse / resolution;
            float d = distance(uv, m);
            float glow = 0.03 / d;
            vec3 color = vec3(0.6, 0.4, 1.0) * glow;
            gl_FragColor = vec4(color, 1.0);
          }
        `;
        break;
      
      case 'particles':
        fragmentSource = `
          precision mediump float;
          uniform vec2 mouse;
          uniform vec2 resolution;
          uniform float time;
          
          float random(vec2 st) {
            return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
          }
          
          void main() {
            vec2 uv = gl_FragCoord.xy / resolution;
            vec2 m = mouse / resolution;
            float d = distance(uv, m);
            
            float r = random(uv + time);
            float particles = step(0.98, r) * (1.0 - d * 2.0);
            
            vec3 color = vec3(0.6, 0.4, 1.0) * particles;
            gl_FragColor = vec4(color, particles);
          }
        `;
        break;
      
      case 'ripple':
        fragmentSource = `
          precision mediump float;
          uniform vec2 mouse;
          uniform vec2 resolution;
          uniform float time;
          
          void main() {
            vec2 uv = gl_FragCoord.xy / resolution;
            vec2 m = mouse / resolution;
            float d = distance(uv, m);
            
            float wave = sin(d * 20.0 - time * 5.0) * 0.5 + 0.5;
            float ripple = smoothstep(0.2, 0.0, d) * wave;
            
            vec3 color = vec3(0.6, 0.4, 1.0) * ripple;
            gl_FragColor = vec4(color, ripple);
          }
        `;
        break;
        
      case 'trail':
        fragmentSource = `
          precision mediump float;
          uniform vec2 mouse;
          uniform vec2 resolution;
          uniform float time;
          
          void main() {
            vec2 uv = gl_FragCoord.xy / resolution;
            vec2 m = mouse / resolution;
            float d = distance(uv, m);
            
            float trail = smoothstep(0.1, 0.0, d) * sin(time);
            vec3 color = vec3(0.6, 0.4, 1.0) * trail;
            gl_FragColor = vec4(color, trail);
          }
        `;
        break;
    }
    
    if (fragmentSource) {
      // Update shader with error handling
      try {
        gl.shaderSource(fragmentShader, fragmentSource);
        gl.compileShader(fragmentShader);
        
        if (!gl.getShaderParameter(fragmentShader, gl.COMPILE_STATUS)) {
          console.error('Shader compile error:', gl.getShaderInfoLog(fragmentShader));
          return;
        }
        
        gl.linkProgram(program);
        
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
          console.error('Program link error:', gl.getProgramInfoLog(program));
          return;
        }
        
        gl.useProgram(program);
      } catch (error) {
        console.error('Error updating shader:', error);
      }
    }
  }

  // Update render loop with error handling
  function render() {
    if (!canvas || !element || !gl || !isAnimating) return;
    
    try {
      time += 0.01;
      updateCanvasSize();

      gl.uniform2f(mouseUniform, mouseX, mouseY);
      gl.uniform2f(resolutionUniform, canvas.width, canvas.height);
      gl.uniform1f(timeUniform, time);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      requestAnimationFrame(render);
    } catch (error) {
      console.error('Error in render loop:', error);
      isAnimating = false;
    }
  }

  // Only add event listener if element exists
  if (element) {
    element.addEventListener('mousemove', (e) => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = canvas.height - (e.clientY - rect.top);
    });
  }

  // Initialize render loop and properties
  try {
    render();
    updateProperties();
  } catch (error) {
    console.error('Error initializing mouse effects:', error);
  }

  // Cleanup function
  function cleanup() {
    isAnimating = false;
    if (gl) {
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      gl.deleteBuffer(buffer);
    }
  }

  return {
    updateProperties,
    cleanup
  };
}