import { useEffect, useRef, useState, type ReactNode } from "react";
import { fragments, vertexShader, type ShaderVariant } from "./shaders";

type Props = {
  variant: ShaderVariant;
  dark: boolean;
  paused: boolean;
  impulse?: number;
  className?: string;
  fallback?: ReactNode;
};

type Controls = { dark: boolean; paused: boolean; impulse: number };

export default function ShaderCanvas({ variant, dark, paused, impulse = 0, className = "", fallback }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const controls = useRef<Controls>({ dark, paused, impulse });
  const wake = useRef<(() => void) | null>(null);
  const [ready, setReady] = useState(false);
  const [generation, setGeneration] = useState(0);

  useEffect(() => {
    controls.current = { dark, paused, impulse };
    wake.current?.();
  }, [dark, paused, impulse]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const surface = surfaceRef.current;
    if (!canvas || !surface) return;
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
    if (!gl) return;

    let disposed = false;
    let lost = false;
    let frame = 0;
    let visible = false;
    let last = 0;
    let elapsed = variant === "hero" ? 8.2 : 3.8;
    let previousImpulse = controls.current.impulse;
    let impulseTime = -10;
    const pointer = [0.5, 0.5];
    const target = [0.5, 0.5];
    const programs: WebGLProgram[] = [];
    const shaders: WebGLShader[] = [];
    let buffer: WebGLBuffer | null = null;
    let texture: WebGLTexture | null = null;

    function compile(type: number, source: string) {
      const shader = gl!.createShader(type);
      if (!shader) throw new Error("Unable to allocate shader");
      shaders.push(shader);
      gl!.shaderSource(shader, source);
      gl!.compileShader(shader);
      if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) throw new Error(gl!.getShaderInfoLog(shader) || "Shader compilation failed");
      return shader;
    }

    let program: WebGLProgram;
    try {
      const created = gl.createProgram();
      if (!created) throw new Error("Unable to allocate program");
      program = created;
      programs.push(program);
      gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexShader));
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragments[variant]));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || "Shader link failed");
      gl.useProgram(program);
      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const position = gl.getAttribLocation(program, "a_position");
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
    } catch (error) {
      console.error(`[${variant} shader]`, error);
      shaders.forEach(shader => gl.deleteShader(shader));
      programs.forEach(item => gl.deleteProgram(item));
      if (buffer) gl.deleteBuffer(buffer);
      if (texture) gl.deleteTexture(texture);
      return;
    }

    const uniforms = {
      resolution: gl.getUniformLocation(program, "u_resolution"),
      time: gl.getUniformLocation(program, "u_time"),
      pointer: gl.getUniformLocation(program, "u_pointer"),
      dark: gl.getUniformLocation(program, "u_dark"),
      impulse: gl.getUniformLocation(program, "u_impulse"),
      text: gl.getUniformLocation(program, "u_text"),
    };

    const draw = (now: number) => {
      frame = 0;
      if (disposed || lost || document.hidden || !visible) return;
      const settings = controls.current;
      const delta = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      if (!settings.paused) {
        elapsed += delta;
        const ease = 1 - Math.exp(-delta * 6);
        pointer[0] += (target[0] - pointer[0]) * ease;
        pointer[1] += (target[1] - pointer[1]) * ease;
      }
      if (previousImpulse !== settings.impulse) {
        impulseTime = elapsed;
        previousImpulse = settings.impulse;
      }
      gl.useProgram(program);
      gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
      gl.uniform1f(uniforms.time, elapsed);
      gl.uniform2f(uniforms.pointer, pointer[0], pointer[1]);
      gl.uniform1f(uniforms.dark, settings.dark ? 1 : 0);
      gl.uniform1f(uniforms.impulse, Math.max(0, 1 - (elapsed - impulseTime) / 1.4));
      gl.uniform1i(uniforms.text, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!settings.paused) frame = requestAnimationFrame(draw);
    };

    const restart = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      if (visible && !document.hidden && !lost && !disposed) frame = requestAnimationFrame(draw);
    };
    wake.current = restart;

    const resize = () => {
      const box = surface.getBoundingClientRect();
      // Cap actual pixel cost, including wide displays and high-DPR phones.
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(1_200_000 / Math.max(1, box.width * box.height)));
      canvas.width = Math.max(1, Math.round(box.width * ratio));
      canvas.height = Math.max(1, Math.round(box.height * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      restart();
    };

    const uploadType = () => {
      if (disposed || lost || variant !== "hero") return;
      const lettering = document.createElement("canvas");
      lettering.width = 2048;
      lettering.height = 512;
      const context = lettering.getContext("2d");
      if (!context) return;
      context.fillStyle = "white";
      context.textBaseline = "middle";
      context.textAlign = "center";
      context.font = '600 340px "Space Grotesk", sans-serif';
      context.letterSpacing = "-20px";
      context.fillText("internalize", 1024, 274, 1920);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, lettering);
      restart();
    };

    const move = (event: PointerEvent) => {
      if (controls.current.paused) return;
      const box = surface.getBoundingClientRect();
      target[0] = (event.clientX - box.left) / box.width;
      target[1] = 1 - (event.clientY - box.top) / box.height;
    };
    const leave = () => { target[0] = 0.5; target[1] = 0.5; };
    const contextLost = (event: Event) => {
      event.preventDefault();
      lost = true;
      cancelAnimationFrame(frame);
      setReady(false);
    };
    const contextRestored = () => setGeneration(value => value + 1);
    const intersection = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; restart(); }, { rootMargin: "80px" });
    const sizeObserver = new ResizeObserver(resize);
    intersection.observe(surface);
    sizeObserver.observe(surface);
    surface.addEventListener("pointermove", move, { passive: true });
    surface.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", restart);
    canvas.addEventListener("webglcontextlost", contextLost);
    canvas.addEventListener("webglcontextrestored", contextRestored);
    resize();
    uploadType();
    if (variant === "hero") document.fonts.load('600 340px "Space Grotesk"').then(uploadType);
    setReady(true);

    return () => {
      disposed = true;
      wake.current = null;
      cancelAnimationFrame(frame);
      intersection.disconnect();
      sizeObserver.disconnect();
      surface.removeEventListener("pointermove", move);
      surface.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", restart);
      canvas.removeEventListener("webglcontextlost", contextLost);
      canvas.removeEventListener("webglcontextrestored", contextRestored);
      shaders.forEach(shader => gl.deleteShader(shader));
      programs.forEach(item => gl.deleteProgram(item));
      gl.deleteBuffer(buffer);
      gl.deleteTexture(texture);
    };
  }, [variant, generation]);

  return (
    <div ref={surfaceRef} className={`shader-surface shader-${variant} ${className}`} data-ready={ready} data-paused={paused} aria-hidden="true">
      <div className="shader-fallback">{fallback}</div>
      <canvas ref={canvasRef} data-shader={variant} />
    </div>
  );
}
