import { useEffect, useRef, useState } from "react";
import { initialYaw, pitch, surfaces, viewScale } from "./art/stack.ts";
import type { Model } from "./art/drawing.ts";

const vertex = `
attribute vec3 position;
attribute vec3 color;
varying vec3 tint;
uniform vec2 scale;
uniform float yaw;
void main() {
  float x = cos(yaw)*position.x + sin(yaw)*position.z;
  float z = -sin(yaw)*position.x + cos(yaw)*position.z;
  float y = cos(${pitch})*position.y - sin(${pitch})*z;
  float depth = sin(${pitch})*position.y + cos(${pitch})*z;
  gl_Position = vec4(x*scale.x,y*scale.y,-depth/12.0,1.0);
  tint = color;
}`;
const fragment = `precision mediump float;
varying vec3 tint;
void main() { gl_FragColor = vec4(tint,1.0); }`;

interface Renderer {
  setMode: (mode: Model) => void;
  rotate: (angle: number) => void;
  dispose: () => void;
}

function install(
  canvas: HTMLCanvasElement,
  w: number,
  h: number,
  initial: Model,
): Renderer | undefined {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: false,
  });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  for (const [name, offset] of [
    ["position", 0],
    ["color", 12],
  ] as const) {
    const loc = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 24, offset);
  }
  const scale = gl.getUniformLocation(program, "scale"),
    yawUniform = gl.getUniformLocation(program, "yaw");
  let mode = initial,
    yaw = initialYaw,
    fold = initial === "untied" ? 0 : 1,
    frame = 0,
    count = 0,
    activeLayer = 24;
  gl.enable(gl.DEPTH_TEST);
  function upload() {
    const vertices: number[] = [];
    for (const surface of surfaces(mode, fold, activeLayer)) {
      const tint = [1, 3, 5].map(
        (i) => parseInt(surface.color.slice(i, i + 2), 16) / 255,
      );
      for (const i of [0, 1, 2, 0, 2, 3])
        vertices.push(...surface.vertices[i], ...tint);
    }
    gl!.bufferData(
      gl!.ARRAY_BUFFER,
      new Float32Array(vertices),
      gl!.DYNAMIC_DRAW,
    );
    count = vertices.length / 6;
  }
  function draw() {
    const rect = canvas.getBoundingClientRect(),
      ratio = Math.min(devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width * ratio)),
      height = Math.max(1, Math.round(rect.height * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl!.viewport(0, 0, width, height);
    gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT);
    const s = viewScale(mode, w, h);
    gl!.uniform2f(scale, (s * 2) / w, (s * 2) / h);
    gl!.uniform1f(yawUniform, yaw);
    gl!.drawArrays(gl!.TRIANGLES, 0, count);
  }
  const observer = new ResizeObserver(draw);
  observer.observe(canvas);
  upload();
  draw();
  return {
    setMode(next) {
      cancelAnimationFrame(frame);
      const target = next === "untied" ? 0 : 1,
        from = fold;
      mode = next;
      activeLayer = 24;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        fold = target;
        upload();
        draw();
        return;
      }
      const start = performance.now();
      const foldTime = target === from ? 0 : 460;
      if (!foldTime && next !== "running") {
        upload();
        draw();
        return;
      }
      function animate(now: number) {
        const elapsed = now - start;
        const t = foldTime ? Math.min(1, elapsed / foldTime) : 1;
        fold = from + (target - from) * t * t * (3 - 2 * t);
        const pass = Math.max(0, (elapsed - foldTime) / 750);
        if (next === "running" && t === 1) {
          activeLayer = pass >= 4 ? 24 : Math.floor((pass % 1) * 25);
        }
        upload();
        draw();
        if (t < 1 || (next === "running" && pass < 4))
          frame = requestAnimationFrame(animate);
      }
      frame = requestAnimationFrame(animate);
    },
    rotate(angle) {
      yaw += angle;
      draw();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

export function SpatialStack({
  mode,
  w,
  h,
  onReady,
}: {
  mode: Model;
  w: number;
  h: number;
  onReady: (ready: boolean) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null),
    renderer = useRef<Renderer | undefined>(undefined);
  const initial = useRef(mode),
    last = useRef<number | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const el = canvas.current!;
    const setup = () => {
      renderer.current = install(el, w, h, initial.current);
      const ok = Boolean(renderer.current);
      setReady(ok);
      onReady(ok);
    };
    const lose = (e: Event) => {
      e.preventDefault();
      renderer.current?.dispose();
      renderer.current = undefined;
      setReady(false);
      onReady(false);
    };
    setup();
    el.addEventListener("webglcontextlost", lose);
    el.addEventListener("webglcontextrestored", setup);
    return () => {
      el.removeEventListener("webglcontextlost", lose);
      el.removeEventListener("webglcontextrestored", setup);
      renderer.current?.dispose();
    };
  }, [w, h, onReady]);
  useEffect(() => {
    initial.current = mode;
    renderer.current?.setMode(mode);
  }, [mode]);
  return (
    <canvas
      ref={canvas}
      tabIndex={ready ? 0 : -1}
      className="spatial"
      aria-label="3D block stack. Drag to rotate, or use the left and right arrow keys while focused."
      onKeyDown={(e) => {
        if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
          e.stopPropagation();
          e.preventDefault();
          renderer.current?.rotate(e.key === "ArrowLeft" ? -0.13 : 0.13);
        }
      }}
      onPointerDown={(e) => {
        if (!ready) return;
        last.current = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (last.current !== null) {
          renderer.current?.rotate((e.clientX - last.current) * 0.012);
          last.current = e.clientX;
        }
      }}
      onPointerUp={() => {
        last.current = null;
      }}
      onLostPointerCapture={() => {
        last.current = null;
      }}
    />
  );
}
