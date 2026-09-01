import { useEffect, useRef } from "react";

type Point = { x: number; y: number };

const cubicPoint = (a: Point, b: Point, c: Point, d: Point, t: number): Point => {
  const mt = 1 - t;
  return {
    x: mt ** 3 * a.x + 3 * mt ** 2 * t * b.x + 3 * mt * t ** 2 * c.x + t ** 3 * d.x,
    y: mt ** 3 * a.y + 3 * mt ** 2 * t * b.y + 3 * mt * t ** 2 * c.y + t ** 3 * d.y,
  };
};

export default function TechnicalField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let width = 0;
    let height = 0;
    let pointer = { x: 0, y: 0 };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (time = 0) => {
      context.clearRect(0, 0, width, height);

      const grid = Math.max(42, Math.min(width, height) * 0.095);
      context.strokeStyle = "rgba(24, 31, 39, 0.065)";
      context.lineWidth = 1;
      for (let x = grid; x < width; x += grid) {
        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x, height);
        context.stroke();
      }
      for (let y = grid; y < height; y += grid) {
        context.beginPath();
        context.moveTo(0, y);
        context.lineTo(width, y);
        context.stroke();
      }

      const drift = { x: pointer.x * 12, y: pointer.y * 9 };
      const start = { x: width * 0.14 + drift.x, y: height * 0.67 + drift.y };
      const end = { x: width * 0.86 - drift.x, y: height * 0.37 - drift.y };
      const controlA = { x: width * 0.38, y: height * 0.17 };
      const controlB = { x: width * 0.61, y: height * 0.84 };
      const middle = cubicPoint(start, controlA, controlB, end, 0.5);

      context.strokeStyle = "rgba(24, 31, 39, 0.32)";
      context.lineWidth = 1.25;
      context.beginPath();
      context.moveTo(start.x, start.y);
      context.bezierCurveTo(controlA.x, controlA.y, controlB.x, controlB.y, end.x, end.y);
      context.stroke();

      const nodes = [
        { ...start, label: "DCC" },
        { ...middle, label: "MATERIAL" },
        { ...end, label: "ENGINE" },
      ];

      nodes.forEach((node, index) => {
        context.fillStyle = index === 1 ? "#315df5" : "#182027";
        context.beginPath();
        context.arc(node.x, node.y, index === 1 ? 5.5 : 4.5, 0, Math.PI * 2);
        context.fill();

        context.strokeStyle = index === 1 ? "rgba(49, 93, 245, 0.28)" : "rgba(24, 32, 39, 0.17)";
        context.beginPath();
        context.arc(node.x, node.y, index === 1 ? 21 : 17, 0, Math.PI * 2);
        context.stroke();

        context.fillStyle = "rgba(24, 32, 39, 0.58)";
        context.font = '600 10px "Segoe UI Variable", sans-serif';
        context.letterSpacing = "1.5px";
        const labelX = index === nodes.length - 1 ? node.x - 57 : node.x + 15;
        context.fillText(node.label, labelX, node.y - 16);
      });

      const progress = reducedMotion.matches ? 0.72 : (time * 0.00009) % 1;
      const signal = cubicPoint(start, controlA, controlB, end, progress);
      const glow = context.createRadialGradient(signal.x, signal.y, 0, signal.x, signal.y, 24);
      glow.addColorStop(0, "rgba(49, 93, 245, 0.58)");
      glow.addColorStop(1, "rgba(49, 93, 245, 0)");
      context.fillStyle = glow;
      context.beginPath();
      context.arc(signal.x, signal.y, 24, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#315df5";
      context.beginPath();
      context.arc(signal.x, signal.y, 3, 0, Math.PI * 2);
      context.fill();

      if (!reducedMotion.matches) frame = window.requestAnimationFrame(draw);
    };

    const handlePointer = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      pointer = {
        x: (event.clientX - bounds.left) / bounds.width - 0.5,
        y: (event.clientY - bounds.top) / bounds.height - 0.5,
      };
    };

    const resetPointer = () => {
      pointer = { x: 0, y: 0 };
    };

    const handleMotionChange = () => {
      window.cancelAnimationFrame(frame);
      draw(performance.now());
    };

    const observer = new ResizeObserver(() => {
      resize();
      if (reducedMotion.matches) draw(0);
    });

    observer.observe(canvas);
    canvas.addEventListener("pointermove", handlePointer);
    canvas.addEventListener("pointerleave", resetPointer);
    reducedMotion.addEventListener("change", handleMotionChange);
    resize();
    draw();

    return () => {
      observer.disconnect();
      canvas.removeEventListener("pointermove", handlePointer);
      canvas.removeEventListener("pointerleave", resetPointer);
      reducedMotion.removeEventListener("change", handleMotionChange);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas ref={canvasRef} className="technical-field" aria-hidden="true" />;
}
