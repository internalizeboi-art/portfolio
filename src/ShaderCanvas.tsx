import { useEffect, useRef, useState, type ReactNode } from "react";
import type { RenderSettings, ShaderMessage, ShaderRenderer } from "./shaderRenderer";

type Props = { dark: boolean; paused: boolean; className?: string; fallback?: ReactNode };

export default function ShaderCanvas({ dark, paused, className = "", fallback }: Props) {
  const surfaceRef = useRef<HTMLSpanElement>(null);
  const controls = useRef({ dark, paused });
  const update = useRef<(() => void) | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => { controls.current = { dark, paused }; update.current?.(); }, [dark, paused]);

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

    const status = (isReady: boolean, error?: string) => {
      if (disposed) return;
      setReady(isReady);
      if (error) console.error("[hero shader]", error);
    };
    const send = (message: Exclude<ShaderMessage, { type: "init" }>) => {
      if (worker) worker.postMessage(message, message.type === "text" ? [message.bitmap] : []);
      else if (renderer && message.type === "text") renderer.setText(message.bitmap);
      else if (renderer && message.type === "settings") renderer.update(message.settings);
    };
    const current = (): RenderSettings => ({ ...controls.current, active: visible && !document.hidden, width, height });
    const refresh = () => send({ type: "settings", settings: current() });
    update.current = refresh;

    const uploadType = async () => {
      // Only the eight glyphs used in INTERNALIZE, with their original SDF alpha.
      const response = await fetch(new URL("textures/internalize-sdf.png", document.baseURI));
      if (!response.ok) throw new Error(`Font atlas: HTTP ${response.status}`);
      const bitmap = await createImageBitmap(await response.blob(), { imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" });
      if (disposed) bitmap.close();
      else send({ type: "text", bitmap });
    };
    const start = async () => {
      if (started || disposed) return;
      started = true;
      // A fresh element per effect also supports React StrictMode's cleanup/remount.
      canvas = document.createElement("canvas");
      canvas.dataset.shader = "hero";
      surface.append(canvas);
      try {
        if (typeof canvas.transferControlToOffscreen === "function" && typeof Worker !== "undefined") {
          worker = new Worker(new URL("./shader.worker.ts", import.meta.url), { type: "module" });
          worker.onmessage = (event: MessageEvent<{ ready: boolean; error?: string }>) => status(event.data.ready, event.data.error);
          worker.onerror = event => status(false, event.message);
          const offscreen = canvas.transferControlToOffscreen();
          worker.postMessage({ type: "init", canvas: offscreen, settings: current() } satisfies ShaderMessage, [offscreen]);
          canvas.dataset.renderer = "worker";
        } else {
          const { createShaderRenderer } = await import("./shaderRenderer");
          if (disposed) return;
          renderer = createShaderRenderer(canvas, current(), status);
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
    const intersection = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; activeChanged(); }, { rootMargin: "40px" });
    const sizes = new ResizeObserver(resize);
    resize();
    intersection.observe(surface);
    sizes.observe(surface);
    document.addEventListener("visibilitychange", activeChanged);

    return () => {
      disposed = true;
      update.current = null;
      intersection.disconnect();
      sizes.disconnect();
      document.removeEventListener("visibilitychange", activeChanged);
      worker?.terminate();
      renderer?.dispose();
      canvas?.remove();
    };
  }, []);

  return (
    <span ref={surfaceRef} className={`shader-surface shader-hero ${className}`} data-ready={ready} data-paused={paused} aria-hidden="true">
      <span className="shader-fallback">{fallback}</span>
    </span>
  );
}
