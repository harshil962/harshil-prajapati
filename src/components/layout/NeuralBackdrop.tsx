"use client";

import { useEffect, useRef } from "react";

interface NodePoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  isSky: boolean;
}

export function NeuralBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let animationFrameId = 0;

    const createNodes = (w: number, h: number): NodePoint[] => {
      const count = w < 768 ? 16 : 32;
      const nodes: NodePoint[] = [];
      for (let i = 0; i < count; i++) {
        const seedA = Math.sin(i * 19.31 + 0.7) * 43758.5453;
        const seedB = Math.sin(i * 47.17 + 2.1) * 28411.1234;
        const seedC = Math.sin(i * 83.59 + 4.3) * 19384.6789;
        const u = seedA - Math.floor(seedA);
        const v = seedB - Math.floor(seedB);
        const angle = (seedC - Math.floor(seedC)) * Math.PI * 2;
        const speed = 0.18 + (i % 3) * 0.06;

        nodes.push({
          x: u * w,
          y: v * h,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: i % 4 === 0 ? 1.8 : 1.25,
          isSky: i % 2 === 1,
        });
      }
      return nodes;
    };

    let nodes = createNodes(width, height);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes = createNodes(width, height);
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const maxDist = width < 768 ? 105 : 135;

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];

        if (!reducedMotion) {
          a.x += a.vx;
          a.y += a.vy;
          if (a.x < 0 || a.x > width) a.vx *= -1;
          if (a.y < 0 || a.y > height) a.vy *= -1;
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);

          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.11;
            ctx.strokeStyle = a.isSky
              ? `rgba(56, 189, 248, ${alpha.toFixed(3)})`
              : `rgba(45, 212, 191, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.75;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = a.isSky
          ? "rgba(56, 189, 248, 0.35)"
          : "rgba(45, 212, 191, 0.38)";
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = () => {
      drawFrame();
      if (!reducedMotion) {
        animationFrameId = window.requestAnimationFrame(tick);
      }
    };

    resize();
    tick();

    const handleMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      window.cancelAnimationFrame(animationFrameId);
      tick();
    };

    window.addEventListener("resize", resize, { passive: true });
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-75"
    />
  );
}
