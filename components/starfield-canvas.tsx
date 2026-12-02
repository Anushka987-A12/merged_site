"use client";

import { useEffect, useRef } from "react";

type Star = { x: number; y: number; radius: number; phase: number; speed: number; flare: boolean };

export function StarfieldCanvas({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let width = 0;
    let height = 0;
    let stars: Star[] = [];

    const draw = (advance: boolean) => {
      context.clearRect(0, 0, width, height);
      for (const star of stars) {
        if (advance) star.phase += star.speed;
        const twinkle = (Math.sin(star.phase) + 1) / 2;
        const alpha = 0.12 + twinkle * 0.78;
        context.fillStyle = `rgba(255, 255, 255, ${alpha * 0.85})`;

        if (star.flare) {
          const length = star.radius * (3 + twinkle * 5);
          context.strokeStyle = context.fillStyle;
          context.lineWidth = 0.8;
          context.beginPath();
          context.moveTo(star.x - length, star.y);
          context.lineTo(star.x + length, star.y);
          context.moveTo(star.x, star.y - length);
          context.lineTo(star.x, star.y + length);
          context.stroke();
        }

        context.beginPath();
        context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        context.fill();
      }
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      const count = Math.min(90, Math.max(30, Math.floor(width / 14)));
      stars = Array.from({ length: count }, () => {
        const isLarge = Math.random() < 0.18;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          radius: isLarge ? 1.5 + Math.random() * 1.1 : 0.5 + Math.random() * 0.8,
          phase: Math.random() * Math.PI * 2,
          speed: 0.008 + Math.random() * 0.022,
          flare: isLarge && Math.random() < 0.6,
        };
      });
      draw(false);
    };

    const stop = () => window.cancelAnimationFrame(frame);
    const animate = () => {
      draw(true);
      frame = window.requestAnimationFrame(animate);
    };
    const start = () => {
      stop();
      if (motionPreference.matches || document.visibilityState !== "visible") {
        draw(false);
        return;
      }
      animate();
    };
    const updateVisibility = () => {
      if (document.visibilityState === "visible") start();
      else stop();
    };

    resize();
    start();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas.parentElement ?? canvas);
    window.addEventListener("resize", resize);
    motionPreference.addEventListener("change", start);
    document.addEventListener("visibilitychange", updateVisibility);

    return () => {
      stop();
      resizeObserver.disconnect();
      window.removeEventListener("resize", resize);
      motionPreference.removeEventListener("change", start);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
