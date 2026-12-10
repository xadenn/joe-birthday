import { useEffect, useRef } from 'react';

interface Sparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  star: boolean;
  rotation: number;
  spin: number;
}

const COLORS = ['#fff4d6', '#ffd1df', '#fbf5ec', '#f7b2c4', '#ffe7a3'];

export function SparkleTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sparkles: Sparkle[] = [];
    let raf = 0;
    let lastSpawn = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const drawStar = (x: number, y: number, r: number, rot: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.lineTo(Math.cos(a + Math.PI / 4) * (r * 0.28), Math.sin(a + Math.PI / 4) * (r * 0.28));
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const tick = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = sparkles.length - 1; i >= 0; i--) {
        const s = sparkles[i];
        s.life += 1;
        if (s.life >= s.maxLife) {
          sparkles.splice(i, 1);
          continue;
        }
        s.x += s.vx;
        s.y += s.vy;
        s.vy -= 0.012; // dreamy upward float
        s.rotation += s.spin;

        const progress = s.life / s.maxLife;
        const alpha = Math.sin(progress * Math.PI);
        const radius = s.size * (0.65 + 0.55 * Math.sin(progress * Math.PI));

        ctx.save();
        ctx.globalAlpha = alpha * 0.85;
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 10;

        if (s.star) {
          drawStar(s.x, s.y, radius * 1.9, s.rotation);
        } else {
          ctx.beginPath();
          ctx.arc(s.x, s.y, radius * 0.75, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (sparkles.length > 0) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastSpawn < 18) return;
      lastSpawn = now;

      const count = 2;
      for (let i = 0; i < count; i++) {
        sparkles.push({
          x: e.clientX + (Math.random() - 0.5) * 14,
          y: e.clientY + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 0.7,
          vy: (Math.random() - 0.7) * 0.7,
          size: 2 + Math.random() * 3.2,
          life: 0,
          maxLife: 34 + Math.random() * 24,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          star: Math.random() > 0.38,
          rotation: Math.random() * Math.PI,
          spin: (Math.random() - 0.5) * 0.06,
        });
      }

      if (sparkles.length > 90) {
        sparkles.splice(0, sparkles.length - 90);
      }
      if (!raf) {
        raf = requestAnimationFrame(tick);
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', resize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
      aria-hidden="true"
    />
  );
}
