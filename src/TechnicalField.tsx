import { useEffect, useRef } from "react";

type NodePoint = {
  anchor: number;
  radius: number;
  speed: number;
  phase: number;
};

const orbiters: NodePoint[] = [
  { anchor: 0, radius: 72, speed: 0.00018, phase: 0.2 },
  { anchor: 0, radius: 118, speed: -0.00011, phase: 2.1 },
  { anchor: 0, radius: 152, speed: 0.00008, phase: 4.4 },
  { anchor: 1, radius: 86, speed: -0.00015, phase: 1.1 },
  { anchor: 1, radius: 136, speed: 0.0001, phase: 3.2 },
  { anchor: 1, radius: 178, speed: -0.00007, phase: 5.4 },
  { anchor: 2, radius: 68, speed: 0.00017, phase: 0.8 },
  { anchor: 2, radius: 124, speed: -0.0001, phase: 2.8 },
  { anchor: 2, radius: 166, speed: 0.00007, phase: 4.9 },
];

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
    let pointerX = 0;
    let pointerY = 0;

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

      const anchors = [
        { x: width * 0.16, y: height * 0.3 },
        { x: width * 0.52, y: height * 0.65 },
        { x: width * 0.84, y: height * 0.28 },
      ];

      const driftX = pointerX * 10;
      const driftY = pointerY * 8;

      context.lineWidth = 1;
      context.strokeStyle = "rgba(24, 24, 22, 0.12)";
      context.beginPath();
      context.moveTo(anchors[0].x + driftX, anchors[0].y + driftY);
      context.bezierCurveTo(
        width * 0.31,
        height * 0.18,
        width * 0.38,
        height * 0.77,
        anchors[1].x,
        anchors[1].y,
      );
      context.bezierCurveTo(
        width * 0.66,
        height * 0.77,
        width * 0.71,
        height * 0.12,
        anchors[2].x - driftX,
        anchors[2].y - driftY,
      );
      context.stroke();

      orbiters.forEach((orbiter, index) => {
        const anchor = anchors[orbiter.anchor];
        const angle = orbiter.phase + time * orbiter.speed;
        const scale = Math.min(width / 1280, 1);
        const x = anchor.x + Math.cos(angle) * orbiter.radius * scale + driftX * (index % 2 ? 0.45 : -0.35);
        const y = anchor.y + Math.sin(angle) * orbiter.radius * 0.56 * scale + driftY * (index % 3 ? 0.35 : -0.4);

        context.strokeStyle = "rgba(24, 24, 22, 0.09)";
        context.beginPath();
        context.moveTo(anchor.x, anchor.y);
        context.lineTo(x, y);
        context.stroke();

        context.fillStyle = index % 3 === 0 ? "rgba(24, 24, 22, 0.62)" : "rgba(24, 24, 22, 0.3)";
        context.beginPath();
        context.arc(x, y, index % 3 === 0 ? 3.2 : 2.1, 0, Math.PI * 2);
        context.fill();
      });

      anchors.forEach((anchor, index) => {
        context.fillStyle = index === 1 ? "rgba(24, 24, 22, 0.88)" : "rgba(24, 24, 22, 0.58)";
        context.beginPath();
        context.arc(anchor.x, anchor.y, index === 1 ? 5 : 3.8, 0, Math.PI * 2);
        context.fill();

        context.strokeStyle = "rgba(24, 24, 22, 0.16)";
        context.beginPath();
        context.arc(anchor.x, anchor.y, index === 1 ? 17 : 13, 0, Math.PI * 2);
        context.stroke();
      });

      if (!reducedMotion.matches) {
        frame = window.requestAnimationFrame(draw);
      }
    };

    const handlePointer = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      pointerX = (event.clientX - bounds.left) / bounds.width - 0.5;
      pointerY = (event.clientY - bounds.top) / bounds.height - 0.5;
    };

    const handlePointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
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
    canvas.addEventListener("pointerleave", handlePointerLeave);
    reducedMotion.addEventListener("change", handleMotionChange);
    resize();
    draw();

    return () => {
      observer.disconnect();
      canvas.removeEventListener("pointermove", handlePointer);
      canvas.removeEventListener("pointerleave", handlePointerLeave);
      reducedMotion.removeEventListener("change", handleMotionChange);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas ref={canvasRef} className="technical-field" aria-hidden="true" />;
}
