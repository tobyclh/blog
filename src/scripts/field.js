const canvas = document.querySelector('#field');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const SCALE = 10;
const FRAME_MS = 42;

const VERT = `#version 300 es
void main() {
  gl_Position = vec4(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision mediump float;
uniform vec2 res;
uniform float time;
out vec4 color;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 uv = gl_FragCoord.xy / res;
  vec2 p = vec2(uv.x * res.x / res.y, uv.y);

  float horizon = 0.38;
  vec3 col = mix(vec3(0.015, 0.02, 0.04), vec3(0.03, 0.045, 0.07), uv.y);

  float gridX = abs(fract((p.x - 0.5) * mix(18.0, 5.0, uv.y)) - 0.5);
  float gridY = abs(fract((uv.y - horizon) * mix(28.0, 8.0, uv.y) - time * 0.04) - 0.5);
  float grid = smoothstep(0.04, 0.0, min(gridX, gridY)) * smoothstep(horizon + 0.02, horizon - 0.18, uv.y);
  col += vec3(0.05, 0.18, 0.22) * grid * 0.32;

  float glow = exp(-18.0 * abs(uv.y - horizon));
  col += vec3(0.18, 0.08, 0.04) * glow * 0.55;
  col += vec3(0.04, 0.16, 0.18) * glow;

  float columns = 42.0;
  float colId = floor(uv.x * columns);
  float rnd = hash(vec2(colId, 2.7));
  float speed = 0.12 + rnd * 0.28;
  float y = fract(uv.y * 1.15 + time * speed + rnd);
  float streak = smoothstep(0.0, 0.05, y) * smoothstep(0.42, 0.08, y);
  float lane = smoothstep(0.42, 0.08, abs(fract(uv.x * columns) - 0.5));
  col += mix(vec3(0.15, 0.7, 0.74), vec3(0.85, 0.38, 0.16), step(0.82, rnd)) * streak * lane * 0.11;

  float scan = 0.92 + 0.08 * sin(gl_FragCoord.y * 3.14159);
  col *= scan;

  float vignette = smoothstep(1.15, 0.35, length((uv - 0.5) * vec2(1.15, 1.0)));
  col *= vignette;

  color = vec4(col, 1.0);
}`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) || 'shader');
  }
  return shader;
}

function start() {
  if (!canvas) return;
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
  });
  if (!gl) return;

  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);

  const resLoc = gl.getUniformLocation(program, 'res');
  const timeLoc = gl.getUniformLocation(program, 'time');
  let frame = 0;
  let last = 0;
  let time = 0;

  function resize() {
    const w = Math.max(1, Math.round(innerWidth / SCALE));
    const h = Math.max(1, Math.round(innerHeight / SCALE));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }

  function draw(now) {
    frame = 0;
    if (document.hidden) return;
    if (!motion.matches && last && now - last < FRAME_MS) {
      frame = requestAnimationFrame(draw);
      return;
    }
    const elapsed = last ? Math.min(80, now - last) : 0;
    last = now;
    if (!motion.matches) time += elapsed / 1000;
    resize();
    gl.uniform2f(resLoc, canvas.width, canvas.height);
    gl.uniform1f(timeLoc, time);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!motion.matches) frame = requestAnimationFrame(draw);
  }

  function refresh() {
    last = 0;
    if (!frame) frame = requestAnimationFrame(draw);
  }

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    cancelAnimationFrame(frame);
    frame = 0;
  });
  document.addEventListener('visibilitychange', refresh);
  motion.addEventListener('change', refresh);
  addEventListener('resize', refresh);
  refresh();
}

start();
