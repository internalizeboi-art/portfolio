import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ShaderVariant } from "./shaders";
import type { RenderSettings, ShaderMessage, ShaderRenderer } from "./shaderRenderer";

type Props = { variant: ShaderVariant; dark: boolean; paused: boolean; impulse?: number; className?: string; fallback?: ReactNode };

export default function ShaderCanvas({ variant, dark, paused, impulse = 0, className = "", fallback }: Props) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const controls = useRef({ dark, paused, impulse });
  const update = useRef<(() => void) | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => { controls.current = { dark, paused, impulse }; update.current?.(); }, [dark, paused, impulse]);

  useEffect(() => {
    const surface = surfaceRef.current;
    if (!surface) return;
    let disposed = false;
    let started = false;
    let visible = false;
    let worker: Worker | null = null;
    let renderer: ShaderRenderer | null = null;
    let canvas: HTMLCanvasElement | null = null;
    let width = 1;
    let height = 1;
    let pointerFrame = 0;
    let target: [number, number] = [.5, .5];

    const status = (isReady: boolean, error?: string) => {
      if (disposed) return;
      setReady(isReady);
      if (error) console.error(`[${variant} shader]`, error);
    };
    const send = (message: Exclude<ShaderMessage, { type: "init" }>) => {
      if (worker) worker.postMessage(message, message.type === "text" ? [message.bitmap] : []);
      else if (renderer && message.type === "text") renderer.setText(message.bitmap);
      else if (renderer && message.type === "settings") renderer.update(message.settings);
    };
    const current = (): RenderSettings => ({ ...controls.current, active: visible && !document.hidden, width, height, pointer: target });
    const refresh = () => send({ type: "settings", settings: current() });
    update.current = refresh;

    const uploadType = async () => {
      if (variant !== "hero") return;
      await document.fonts.load('400 340px "Space Grotesk"');
      if (disposed) return;
      const lettering = document.createElement("canvas");
      lettering.width = 2048;
      lettering.height = 512;
      const context = lettering.getContext("2d");
      if (!context) return;
      context.fillStyle = "white";
      context.textBaseline = "middle";
      context.textAlign = "center";
      context.font = '400 340px "Space Grotesk", sans-serif';
      context.letterSpacing = "-12px";
      const text = "INTERNALIZE";
      const measured = context.measureText(text).width;
      context.translate(1024, 266);
      context.scale(1880 / measured, .82);
      context.fillText(text, 0, 0);
      const bitmap = await createImageBitmap(lettering, { imageOrientation: "flipY" });
      if (disposed) bitmap.close();
      else send({ type: "text", bitmap });
    };
    const start = async () => {
      if (started || disposed) return;
      started = true;
      // A fresh element per effect also supports React StrictMode's cleanup/remount.
      canvas = document.createElement("canvas");
      canvas.dataset.shader = variant;
      surface.append(canvas);
      try {
        if (typeof canvas.transferControlToOffscreen === "function" && typeof Worker !== "undefined") {
          worker = new Worker(new URL("./shader.worker.ts", import.meta.url), { type: "module" });
          worker.onmessage = (event: MessageEvent<{ ready: boolean; error?: string }>) => status(event.data.ready, event.data.error);
          worker.onerror = event => status(false, event.message);
          const offscreen = canvas.transferControlToOffscreen();
          worker.postMessage({ type: "init", canvas: offscreen, variant, settings: current() } satisfies ShaderMessage, [offscreen]);
          canvas.dataset.renderer = "worker";
        } else {
          const { createShaderRenderer } = await import("./shaderRenderer");
          if (disposed) return;
          renderer = createShaderRenderer(canvas, variant, current(), status);
          canvas.dataset.renderer = "main";
        }
        await uploadType();
      } catch (error) { status(false, String(error)); }
    };
    const resize = () => {
      const box = surface.getBoundingClientRect();
      const phone = window.innerWidth < 768;
      const ratio = Math.min(window.devicePixelRatio || 1, phone ? 1 : 1.25, Math.sqrt((phone ? 240_000 : 900_000) / Math.max(1, box.width * box.height)));
      width = Math.max(1, Math.round(box.width * ratio));
      height = Math.max(1, Math.round(box.height * ratio));
      refresh();
    };
    const activeChanged = () => {
      if (visible && !document.hidden) void start();
      refresh();
    };
    const move = (event: PointerEvent) => {
      if (controls.current.paused) return;
      const box = surface.getBoundingClientRect();
      target = [(event.clientX-box.left)/box.width, 1-(event.clientY-box.top)/box.height];
      // At most one tiny pointer message per display frame; no React render.
      if (!pointerFrame) pointerFrame = requestAnimationFrame(() => { pointerFrame = 0; send({ type: "settings", settings: { pointer: target } }); });
    };
    const leave = () => { target = [.5,.5]; send({ type: "settings", settings: { pointer: target } }); };
    const intersection = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; activeChanged(); }, { rootMargin: "40px" });
    const sizes = new ResizeObserver(resize);
    resize();
    intersection.observe(surface);
    sizes.observe(surface);
    surface.addEventListener("pointermove", move, { passive: true });
    surface.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", activeChanged);

    return () => {
      disposed = true;
      update.current = null;
      cancelAnimationFrame(pointerFrame);
      intersection.disconnect();
      sizes.disconnect();
      surface.removeEventListener("pointermove", move);
      surface.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", activeChanged);
      worker?.terminate();
      renderer?.dispose();
      canvas?.remove();
    };
  }, [variant]);

  return (
    <div ref={surfaceRef} className={`shader-surface shader-${variant} ${className}`} data-ready={ready} data-paused={paused} aria-hidden="true">
      <div className="shader-fallback">{fallback}</div>
    </div>
  );
}
