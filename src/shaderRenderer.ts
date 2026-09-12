import { fragments, vertexShader, type ShaderVariant } from "./shaders";

export type RenderSettings = {
  dark: boolean;
  paused: boolean;
  active: boolean;
  impulse: number;
  width: number;
  height: number;
  pointer: [number, number];
};

export type ShaderRenderer = {
  update(settings: Partial<RenderSettings>): void;
  setText(bitmap: ImageBitmap): void;
  dispose(): void;
};

export type ShaderMessage =
  | { type: "init"; canvas: OffscreenCanvas; variant: ShaderVariant; settings: RenderSettings }
  | { type: "settings"; settings: Partial<RenderSettings> }
  | { type: "text"; bitmap: ImageBitmap };

export function createShaderRenderer(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  variant: ShaderVariant,
  initial: RenderSettings,
  status: (ready: boolean, error?: string) => void,
): ShaderRenderer {
  const gl = canvas.getContext("webgl2", { alpha: variant === "hero", premultipliedAlpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power" }) as WebGL2RenderingContext | null;
  if (!gl) throw new Error("WebGL 2 is unavailable");
  let settings = { ...initial };
  let disposed = false;
  let lost = false;
  let ready = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let last = 0;
  let elapsed = variant === "hero" ? 1.5 : 3.8;
  let impulseTime = -10;
  let bitmap: ImageBitmap | null = null;
  let program: WebGLProgram | null = null;
  let buffer: WebGLBuffer | null = null;
  let texture: WebGLTexture | null = null;
  let shaders: WebGLShader[] = [];
  let uniforms: Record<string, WebGLUniformLocation | null> = {};
  const pointer = [.5, .5];

  const releaseGpu = () => {
    shaders.forEach(shader => gl.deleteShader(shader));
    shaders = [];
    gl.deleteProgram(program);
    gl.deleteBuffer(buffer);
    gl.deleteTexture(texture);
  };
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("Unable to allocate shader");
    shaders.push(shader);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) || "Shader compilation failed");
    return shader;
  };
  const upload = () => {
    if (!bitmap || lost || disposed) return;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    // The ImageBitmap is flipped at creation, before transfer to the worker.
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
  };
  const initialize = () => {
    program = gl.createProgram();
    if (!program) throw new Error("Unable to allocate shader program");
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexShader));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragments[variant]));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || "Shader link failed");
    gl.useProgram(program);
    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0,0,0,0]));
    uniforms = Object.fromEntries(["resolution", "time", "pointer", "dark", "impulse", "text"].map(name => [name, gl.getUniformLocation(program!, `u_${name}`)]));
    canvas.width = settings.width;
    canvas.height = settings.height;
    gl.viewport(0, 0, settings.width, settings.height);
    upload();
  };

  const draw = () => {
    timer = undefined;
    if (disposed || lost || !settings.active || (variant === "hero" && !bitmap)) return;
    const now = performance.now();
    const delta = last ? Math.min((now-last)/1000, .1) : 0;
    last = now;
    if (!settings.paused) {
      elapsed += delta;
      const ease = 1-Math.exp(-delta*6);
      pointer[0] += (settings.pointer[0]-pointer[0])*ease;
      pointer[1] += (settings.pointer[1]-pointer[1])*ease;
    }
    gl.uniform2f(uniforms.resolution, settings.width, settings.height);
    gl.uniform1f(uniforms.time, elapsed);
    gl.uniform2f(uniforms.pointer, pointer[0], pointer[1]);
    gl.uniform1f(uniforms.dark, settings.dark ? 1 : 0);
    gl.uniform1f(uniforms.impulse, Math.max(0,1-(elapsed-impulseTime)/1.4));
    gl.uniform1i(uniforms.text, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!ready) { ready = true; status(true); }
    // Deliberately cap this ambient artwork at 30 fps, even on 180 Hz displays.
    if (!settings.paused) timer = setTimeout(draw, Math.max(0, 1000/30-(performance.now()-now)));
  };
  const restart = () => {
    clearTimeout(timer);
    timer = undefined;
    last = 0;
    if (settings.active && !lost && !disposed) timer = setTimeout(draw, 0);
  };
  const contextLost = (event: Event) => {
    event.preventDefault();
    lost = true;
    ready = false;
    clearTimeout(timer);
    status(false);
  };
  const contextRestored = () => {
    lost = false;
    try { releaseGpu(); initialize(); restart(); }
    catch (error) { status(false, String(error)); }
  };
  try { initialize(); }
  catch (error) { releaseGpu(); throw error; }
  canvas.addEventListener("webglcontextlost", contextLost);
  canvas.addEventListener("webglcontextrestored", contextRestored);
  restart();

  return {
    update(next) {
      const old = settings;
      settings = { ...settings, ...next };
      if (old.impulse !== settings.impulse) impulseTime = elapsed;
      const resized = old.width !== settings.width || old.height !== settings.height;
      if (resized && !lost) {
        canvas.width = settings.width;
        canvas.height = settings.height;
        gl.viewport(0,0,settings.width,settings.height);
      }
      if (resized || old.active !== settings.active || old.paused !== settings.paused || old.dark !== settings.dark) restart();
    },
    setText(next) { bitmap?.close(); bitmap = next; upload(); restart(); },
    dispose() {
      disposed = true;
      clearTimeout(timer);
      canvas.removeEventListener("webglcontextlost", contextLost);
      canvas.removeEventListener("webglcontextrestored", contextRestored);
      bitmap?.close();
      releaseGpu();
    },
  };
}
