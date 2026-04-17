export function applyHoverBloomEffect(element, params = {}) {
  if (!element) return null;

  // Create canvas
  const canvas = document.createElement('canvas');
  canvas.className = 'bloom-canvas';
  canvas.style.position = 'absolute';
  canvas.style.top = '0';
  canvas.style.left = '0';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.pointerEvents = 'none';
  
  element.appendChild(canvas);

  // Initialize WebGL
  const gl = canvas.getContext('webgl', {
    premultipliedAlpha: false,
    alpha: true
  });

  if (!gl) {
    console.error('WebGL not supported');
    return null;
  }

  // Create shaders
  const vertexShader = gl.createShader(gl.VERTEX_SHADER);
  const vertexSource = `
    attribute vec2 position;
    varying vec2 vUv;
    void main() {
      vUv = position * 0.5 + 0.5;
      gl_Position = vec4(position, 0.0, 1.0);
    }
  `;
  gl.shaderSource(vertexShader, vertexSource);
  gl.compileShader(vertexShader);

  const fragmentShader = gl.createShader(gl.FRAGMENT_SHADER);
  const fragmentSource = `
    precision highp float;
    varying vec2 vUv;
    uniform vec2 uMouse;
    uniform vec2 uResolution;
    uniform float uTime;
    uniform vec3 uColor;
    uniform float uIntensity;
    uniform float uRadius;

    float circle(vec2 uv, vec2 pos, float size) {
      return 1.0 - smoothstep(size, size + 0.01, length(uv - pos));
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / uResolution;
      vec2 mouse = uMouse / uResolution;
      
      float dist = distance(uv, mouse);
      float glow = uIntensity / (1.0 + dist * (1.0/uRadius) * 20.0);
      
      // Add time-based variation
      float flicker = sin(uTime * 2.0) * 0.1 + 0.9;
      glow *= flicker;
      
      // Smooth falloff
      glow = smoothstep(0.0, 1.0, glow);
      
      vec3 color = uColor * glow;
      gl_FragColor = vec4(color, glow);
    }
  `;
  gl.shaderSource(fragmentShader, fragmentSource);
  gl.compileShader(fragmentShader);

  // Create and link program
  const program = gl.createProgram();
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.useProgram(program);

  // Create geometry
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

  const mouseUniform = gl.getUniformLocation(program, 'uMouse');
  const resolutionUniform = gl.getUniformLocation(program, 'uResolution');
  const timeUniform = gl.getUniformLocation(program, 'uTime');
  const colorUniform = gl.getUniformLocation(program, 'uColor');
  const intensityUniform = gl.getUniformLocation(program, 'uIntensity');
  const radiusUniform = gl.getUniformLocation(program, 'uRadius');

  // Parse color from params
  const color = params.color || '#9d8cff';
  const rgb = hexToRgb(color);
  
  // Animation state
  let mouseX = canvas.width / 2;
  let mouseY = canvas.height / 2;
  let time = 0;
  let isAnimating = true;
  let rafId;

  function handleMouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = rect.height - (e.clientY - rect.top);
  }

  element.addEventListener('mousemove', handleMouseMove);
  element.addEventListener('mouseleave', () => {
    mouseX = canvas.width / 2;
    mouseY = canvas.height / 2;
  });

  function render() {
    if (!isAnimating) return;
    
    const displayWidth = canvas.clientWidth;
    const displayHeight = canvas.clientHeight;
    
    if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
      canvas.width = displayWidth;
      canvas.height = displayHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    time += 0.01;

    gl.uniform2f(mouseUniform, mouseX, mouseY);
    gl.uniform2f(resolutionUniform, canvas.width, canvas.height);
    gl.uniform1f(timeUniform, time);
    gl.uniform3f(colorUniform, rgb.r/255, rgb.g/255, rgb.b/255);
    gl.uniform1f(intensityUniform, params.intensity || 2.0);
    gl.uniform1f(radiusUniform, params.radius || 0.3);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    
    rafId = requestAnimationFrame(render);
  }

  render();

  return () => {
    isAnimating = false;
    cancelAnimationFrame(rafId);
    element.removeEventListener('mousemove', handleMouseMove);
    
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    
    canvas.remove();
  };
}

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : {r: 157, g: 140, b: 255}; // Default color if parsing fails
}