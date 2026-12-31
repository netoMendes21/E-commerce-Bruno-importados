import { useEffect, useRef } from "react";

// Silk Waves, adaptação do shader de Karim Saif para um triângulo de tela inteira.
// https://framer.com/m/Silk-Background-kHPRXg.js@1ozhRjIt7CzSKBUKW8o3
const vertexShader = `#version 300 es
out vec2 uv;
void main() {
  uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
}`;

const silkShader = `#version 300 es
precision highp float;
in vec2 uv;
uniform float time;
uniform vec3 tint;
out vec4 pixel;

float grain(vec2 point) {
  const float e = 2.71828183;
  vec2 r = e * sin(e * point);
  return fract(r.x * r.y * (1.0 + point.x));
}

void main() {
  const float angle = radians(68.0);
  const float scale = 1.12;
  float c = cos(angle), s = sin(angle);
  vec2 tex = mat2(c, -s, s, c) * uv * scale * scale;
  tex.y += 0.03 * sin(8.0 * tex.x - time);

  float along = tex.x + tex.y;
  float folds = cos(3.0 * tex.x + 5.0 * tex.y);
  float ripple = sin(20.0 * (along - 0.1 * time));
  float wave = 0.6 + 0.4 * sin(5.0 * (along + folds + 0.02 * time) + ripple);
  float silk = smoothstep(0.1, 0.9, wave);
  float light = max(0.0, silk * (silk - grain(gl_FragCoord.xy) * 0.09));
  pixel = vec4(tint * light, light);
}`;

function createSilkProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  if (!program) return null;

  for (const [kind, source] of [[gl.VERTEX_SHADER, vertexShader], [gl.FRAGMENT_SHADER, silkShader]] as const) {
    const shader = gl.createShader(kind);
    if (!shader) {
      gl.deleteProgram(program);
      return null;
    }

    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }

  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  gl.deleteProgram(program);
  return null;
}

export function SilkBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", {
      depth: false,
      antialias: false,
      powerPreference: "low-power",
    });
    if (!gl) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let program: WebGLProgram | null = null;
    let timeUniform: WebGLUniformLocation | null = null;
    let tintUniform: WebGLUniformLocation | null = null;
    let frame = 0;
    let last = 0;
    let time = 0;

    const draw = () => {
      gl.uniform1f(timeUniform, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    function animate(now: number) {
      if (now - last >= 1000 / 30 - 1) {
        time += Math.min(now - last, 100) * 0.00038;
        last = now;
        draw();
      }
      frame = requestAnimationFrame(animate);
    }

    const updateMotion = () => {
      cancelAnimationFrame(frame);
      if (!program || document.hidden) return;
      draw();
      if (!reduced.matches) {
        last = performance.now();
        frame = requestAnimationFrame(animate);
      }
    };

    const resize = () => {
      if (!program) return;
      const { clientWidth, clientHeight } = canvas;
      const ratio = Math.min(devicePixelRatio, 1152 / Math.max(clientWidth, clientHeight));
      canvas.width = Math.round(clientWidth * ratio);
      canvas.height = Math.round(clientHeight * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw();
    };

    const updateTint = () => {
      if (!program) return;
      const rgb = parseInt(getComputedStyle(canvas).getPropertyValue("--silk").trim().slice(1), 16);
      gl.uniform3f(tintUniform, (rgb >> 16) / 255, ((rgb >> 8) & 255) / 255, (rgb & 255) / 255);
      draw();
    };

    const init = () => {
      program = createSilkProgram(gl);
      if (!program) return;
      gl.useProgram(program);
      timeUniform = gl.getUniformLocation(program, "time");
      tintUniform = gl.getUniformLocation(program, "tint");
      updateTint();
      canvas.dataset.renderer = "webgl";
      resize();
      updateMotion();
    };

    const onLost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(frame);
      program = null;
      delete canvas.dataset.renderer;
    };

    init();
    const themeObserver = new MutationObserver(updateTint);
    themeObserver.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", init);
    document.addEventListener("visibilitychange", updateMotion);
    reduced.addEventListener("change", updateMotion);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      themeObserver.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", init);
      document.removeEventListener("visibilitychange", updateMotion);
      reduced.removeEventListener("change", updateMotion);
      gl.deleteProgram(program);
    };
  }, []);

  return <canvas ref={ref} className="silk-background" aria-hidden="true" />;
}
