import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import type { ProfileDetails, SectionVisibility, ThemeConfig } from '../types/site';

interface HeroSectionProps {
  profile: ProfileDetails;
  theme: ThemeConfig;
  sections: SectionVisibility;
}

export function HeroSection({ profile, theme, sections }: HeroSectionProps) {
  const signalCanvasRef = useRef<HTMLCanvasElement>(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [theme.backgroundImage]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const handleMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setParallax({ x: nx * -10, y: ny * -8 });
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  // Authentic Signal Trace & Precision Axis Oscilloscope
  useEffect(() => {
    const canvas = signalCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const readAccent = () => {
      const styles = getComputedStyle(document.documentElement);
      return {
        rgb: styles.getPropertyValue('--empire-accent-rgb').trim() || '239, 68, 68',
        softRgb: styles.getPropertyValue('--empire-accent-soft-rgb').trim() || '220, 38, 38',
      };
    };

    let colors = readAccent();
    let frame = 0;

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let t = 0;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      t += 0.015;
      frame += 1;
      if (frame % 60 === 0) {
        colors = readAccent();
      }

      // Precision reference crosshair axes
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.52);
      ctx.lineTo(w, h * 0.52);
      ctx.stroke();

      // Dual-channel signal traces
      for (let ch = 0; ch < 2; ch += 1) {
        ctx.beginPath();
        const baseline = h * 0.52 + (ch === 0 ? 0 : 28);
        ctx.strokeStyle =
          ch === 0
            ? `rgba(${colors.rgb}, 0.28)`
            : `rgba(${colors.softRgb}, 0.12)`;
        ctx.lineWidth = ch === 0 ? 1.25 : 0.9;

        for (let x = 0; x <= w; x += 10) {
          const envelope = Math.sin((x / w) * Math.PI);
          const y =
            baseline +
            Math.sin(x * 0.01 + t * (1.6 + ch * 0.5) + ch) * 24 * envelope +
            Math.cos(x * 0.026 - t * 2.1) * 9 * envelope;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      window.removeEventListener('resize', onResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const scrollTo = (targetId: string) => {
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const primaryNextTarget = sections.about
    ? 'about'
    : sections.aiChat
    ? 'ai-chat'
    : sections.interests
    ? 'interests'
    : sections.gallery
    ? 'gallery'
    : 'contact';

  return (
    <section
      id="hero"
      className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#050507] pt-20 pb-0"
    >
      {/* Matte Black Backdrop + Data Grid + Signal Trace */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -inset-8 transition-transform duration-300 ease-out"
          style={{
            transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0) scale(1.05)`,
          }}
        >
          {theme.backgroundImage && !imgFailed ? (
            <img
              src={theme.backgroundImage}
              alt="Monochrome dark operations architecture"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover object-center opacity-35 grayscale contrast-125"
            />
          ) : (
            <div className="h-full w-full bg-[#060608]" />
          )}
        </div>

        <div className="cyber-data-grid absolute inset-0 opacity-70" />
        <canvas ref={signalCanvasRef} className="absolute inset-0 h-full w-full" />

        {/* Subtle crimson horizon gradient + crisp matte vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 52% at 50% 45%, rgba(var(--empire-accent-soft-rgb), 0.12), rgba(5, 5, 7, 0.72) 60%, #050507 100%)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/35 to-[#050507]/85" />
      </div>

      {/* Editorial Coordinate Header Row */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-20 mx-auto hidden w-full max-w-7xl justify-between px-10 pt-6 lg:flex font-mono text-[11px] tracking-[0.22em] text-slate-500"
      >
        <span>{profile.location.toUpperCase()}</span>
        <span className="text-slate-600">·</span>
        <span>CYBER OPERATIONS DOMAIN</span>
      </div>

      {/* Main Centerpiece */}
      <div className="relative z-20 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-6 py-14 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center"
        >
          <div className="mb-5 flex items-center gap-3 font-mono text-xs tracking-[0.26em] text-[var(--empire-accent-light)]">
            <span>THE DARK EMPIRE</span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="text-slate-400">AGE {profile.age}</span>
          </div>

          <div className="relative">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 font-display text-5xl sm:text-7xl lg:text-[6rem] font-bold leading-[1.03] tracking-[0.12em] text-red-500/45 animate-subtle-glitch select-none"
            >
              {profile.name}
            </span>
            <h1
              className="metallic-silver-3d font-display text-5xl sm:text-7xl lg:text-[6rem] font-bold leading-[1.03] tracking-[0.12em] text-balance"
              style={{
                filter:
                  'drop-shadow(0 4px 18px rgba(0,0,0,0.85)) drop-shadow(0 0 calc(20px * var(--empire-glow-scale)) rgba(var(--empire-accent-soft-rgb), 0.25))',
              }}
            >
              {profile.name}
            </h1>
          </div>

          <div
            aria-hidden="true"
            className="my-7 h-[1px] w-48"
            style={{
              background:
                'linear-gradient(to right, transparent, var(--empire-accent), transparent)',
            }}
          />

          <p className="max-w-2xl font-mono text-xs sm:text-base font-medium tracking-[0.24em] text-slate-300 text-balance">
            {profile.tagline}
          </p>
        </motion.div>
      </div>

      {/* Bottom Scroll Anchor & Matte Ticker Bar */}
      <div className="relative z-20 w-full">
        <div className="mb-6 flex justify-center">
          <button
            type="button"
            onClick={() => scrollTo(primaryNextTarget)}
            aria-label="Scroll into dossier"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#0A0B0E]/90 text-slate-400 transition-all duration-200 hover:border-[var(--empire-accent-light)] hover:text-white hover:translate-y-0.5 cursor-pointer"
          >
            <ArrowDown className="h-4 w-4" />
          </button>
        </div>

        <div className="w-full overflow-hidden border-y border-white/10 bg-[#07080A]/95 py-3">
          <div className="flex w-max animate-marquee whitespace-nowrap font-mono text-[11px] tracking-[0.26em] text-slate-400">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-8 px-4">
                <span className="text-slate-200">{profile.name}</span>
                <span aria-hidden="true" className="text-[var(--empire-accent-light)]">
                  /
                </span>
                <span>{profile.tagline}</span>
                <span aria-hidden="true" className="text-[var(--empire-accent-light)]">
                  /
                </span>
                <span>{profile.location}</span>
                <span aria-hidden="true" className="text-[var(--empire-accent-light)]">
                  /
                </span>
                <span>{profile.school}</span>
                <span aria-hidden="true" className="text-[var(--empire-accent-light)]">
                  /
                </span>
                <span>{profile.hobbies}</span>
                <span aria-hidden="true" className="text-[var(--empire-accent-light)]">
                  /
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
