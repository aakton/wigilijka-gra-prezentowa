import React, { useEffect, useRef } from 'react';

interface LedBackgroundProps {
  mood: 'bordo' | 'green' | 'horizon';
  blackout?: boolean;
}

export const LedBackground: React.FC<LedBackgroundProps> = ({ mood, blackout }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    interface Particle {
      x: number;
      y: number;
      r: number;
      vy: number;
      vx: number;
      alpha: number;
      gold: boolean;
      phase: number;
    }

    const particles: Particle[] = Array.from({ length: 55 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.4 + 0.8,
      vy: -(Math.random() * 0.35 + 0.12), // gentle rising embers / glowing snow
      vx: (Math.random() - 0.5) * 0.25,
      alpha: Math.random() * 0.55 + 0.2,
      gold: Math.random() > 0.35,
      phase: Math.random() * Math.PI * 2,
    }));

    let tick = 0;
    const draw = () => {
      tick += 0.02;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(tick + p.phase) * 0.15;

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const twinkle = 0.65 + 0.35 * Math.sin(tick * 2 + p.phase);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? `rgba(227, 189, 120, ${p.alpha * twinkle})`
          : `rgba(244, 234, 214, ${p.alpha * 0.7 * twinkle})`;
        ctx.fill();
      }

      animId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const backgroundStyle =
    mood === 'green'
      ? 'linear-gradient(180deg, #14231E 0%, #1F4A3A 55%, #14231E 86%, #1C0B0D 100%)'
      : mood === 'horizon'
        ? 'linear-gradient(180deg, #1C0B0D 0%, #36131A 35%, #5E2124 62%, #8A3A2B 78%, #22302A 88%, #14231E 100%)'
        : 'linear-gradient(180deg, #1C0B0D 0%, #2A0F12 50%, #4A1D1F 85%, #22302A 100%)';

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden transition-all duration-700" style={{ background: backgroundStyle }}>
      {/* Horizon glow #F1A55A */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-[10%] h-64 opacity-45 blur-3xl transition-opacity duration-700"
        style={{
          background:
            mood === 'green'
              ? 'radial-gradient(ellipse 75% 55% at 50% 60%, rgba(227, 189, 120, 0.25), transparent)'
              : 'radial-gradient(ellipse 80% 60% at 50% 55%, rgba(241, 165, 90, 0.45), transparent)',
        }}
      />

      {/* Subtle top-left & top-right ambient radial vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 35%, rgba(28, 11, 13, 0.65) 100%)',
        }}
      />

      {/* Rolling hills silhouette at bottom (from LED background palette: #22302A -> #14231E) */}
      <svg
        className="pointer-events-none absolute bottom-0 left-0 w-full h-24 md:h-32 opacity-75"
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
      >
        <path
          d="M0,110 C280,45 520,130 780,78 C1050,25 1240,95 1440,58 L1440,160 L0,160 Z"
          fill="#22302A"
          opacity="0.7"
        />
        <path
          d="M0,128 C340,85 620,145 960,102 C1210,70 1350,120 1440,98 L1440,160 L0,160 Z"
          fill="#14231E"
        />
      </svg>

      {/* Canvas particles */}
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

      {/* Blackout overlay */}
      {blackout && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#1C0B0D]/97 transition-opacity duration-300">
          <svg className="h-24 w-24 text-[#E3BD78] animate-pulse-glow" viewBox="0 0 100 100" fill="currentColor">
            <path d="M50 4 L58 42 L96 50 L58 58 L50 96 L42 58 L4 50 L42 42 Z" />
          </svg>
          <p className="mt-4 text-sm tracking-[0.3em] uppercase text-[#E3BD78]/60">
            Idź w Wierze • Pauza (naciśnij B lub kropkę)
          </p>
        </div>
      )}
    </div>
  );
};
