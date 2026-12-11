import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ChevronRight,
  LockOpen,
  ShieldAlert,
  Terminal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { introAudio } from '../utils/introAudio';

interface CinematicIntroProps {
  visible: boolean;
  brandName?: string;
  tagline?: string;
  onComplete: () => void;
}

type SequenceStage =
  | 'black'
  | 'rain'
  | 'breach'
  | 'freeze'
  | 'explosion'
  | 'reveal';

interface StatusStep {
  text: string;
  cmd: string;
  alert: string;
  hexCode: string;
}

interface FloatingGlyph {
  x: number;
  y: number;
  vx: number;
  vy: number;
  char: string;
  size: number;
  alpha: number;
  color: 'green' | 'red' | 'silver';
}

interface ExplosionShard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  char: string;
  color: 'green' | 'red' | 'white';
  life: number;
}

const STATUS_SEQUENCE: StatusStep[] = [
  {
    text: 'INITIALIZING SYSTEM...',
    cmd: 'boot --kernel=darkops_v9 --mode=stealth --grid=on',
    alert: 'SECURITY ALERT // CORE INITIALIZATION',
    hexCode: '0x0A1F',
  },
  {
    text: 'CONNECTING TO SECURE NETWORK...',
    cmd: 'uplink --nodes=7 --tls1.3 --cipher=chacha20_poly1305',
    alert: 'WARNING // ROUTING THROUGH ENCRYPTED RELAYS',
    hexCode: '0x2C8E',
  },
  {
    text: 'ENCRYPTION ACTIVE...',
    cmd: 'lock_tunnel --ecdh=p521 --handshake=ephemeral',
    alert: 'CRYPTO SHIELD // ZERO-KNOWLEDGE ACTIVE',
    hexCode: '0x4F7D',
  },
  {
    text: 'SCANNING DATABASE...',
    cmd: 'scan --vault=/sector_09/encrypted --threads=64',
    alert: 'CRITICAL // DEEP INDEX SCAN IN PROGRESS',
    hexCode: '0x8B3A',
  },
  {
    text: 'IDENTITY VERIFIED...',
    cmd: 'verify_sig --ed25519=0x9F4A --clearance=ROOT',
    alert: 'AUTHORIZATION CONFIRMED // CLEARANCE GRANTED',
    hexCode: '0xFF00',
  },
];

const MATRIX_CHARS =
  '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const CODE_TOKENS = [
  '{',
  '}',
  '0x',
  '=>',
  '::',
  '[]',
  '&&',
  '//',
  ';',
  '<T>',
  '!=',
  '>>',
  '#',
  '*',
  '0',
  '1',
  'A9',
  'F0',
  '$',
];

export function CinematicIntro({
  visible,
  brandName = 'SECRET AGENT',
  onComplete,
}: CinematicIntroProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<SequenceStage>('black');
  const mouseTiltRef = useRef({ x: 0, y: 0 });
  const autoExitTimerRef = useRef<number | null>(null);
  const exitingRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const [stage, setStage] = useState<SequenceStage>('black');
  const [rainActive, setRainActive] = useState(false);
  const [typedCmd, setTypedCmd] = useState('');
  const [completedCmds, setCompletedCmds] = useState<string[]>([]);
  const [statusIndex, setStatusIndex] = useState(-1);
  const [progress, setProgress] = useState(0);
  const [glitchSpike, setGlitchSpike] = useState(false);
  const [showTagline, setShowTagline] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [muted, setMuted] = useState(true);
  const [holoTilt, setHoloTilt] = useState({ x: 0, y: 0 });
  const [pulsingLetters, setPulsingLetters] = useState<Record<number, number>>({});

  stageRef.current = stage;

  // Sound must stay OFF by default
  useEffect(() => {
    if (!visible) return;
    setMuted(true);
    introAudio.setMuted(true);
  }, [visible]);

  const triggerExit = useCallback((withBoom: boolean) => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    setExiting(true);
    if (autoExitTimerRef.current) {
      window.clearTimeout(autoExitTimerRef.current);
      autoExitTimerRef.current = null;
    }
    if (withBoom) {
      introAudio.playEnterBoom();
    }
    introAudio.stopAll();
    window.setTimeout(() => {
      onCompleteRef.current();
    }, 540);
  }, []);

  // Subtle 3D tilt tracking for the pure-code holographic interface
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    mouseTiltRef.current = { x: nx, y: ny };
    if (stageRef.current === 'breach') {
      setHoloTilt({ x: -ny * 14, y: nx * 16 });
    }
  };

  // Interactive per-letter hover / touch glitch pulse
  const triggerLetterPulse = (index: number) => {
    introAudio.playLetterTick(index);
    // Extend idle auto-transition if user is actively interacting with letters
    if (!exitingRef.current && autoExitTimerRef.current) {
      window.clearTimeout(autoExitTimerRef.current);
      autoExitTimerRef.current = window.setTimeout(() => {
        triggerExit(false);
      }, 4600);
    }

    const token = Date.now() + Math.random();
    setPulsingLetters((prev) => ({ ...prev, [index]: token }));
    window.setTimeout(() => {
      setPulsingLetters((prev) => {
        if (prev[index] !== token) return prev;
        const copy = { ...prev };
        delete copy[index];
        return copy;
      });
    }, 440);
  };

  // 60 FPS Canvas Engine: Digital Grid, Matrix Rain, 220+ Tiny Programming Tokens, Freeze & Explosion
  useEffect(() => {
    if (!visible || !rainActive) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const fontSize = 15;
    let columns = Math.max(14, Math.floor(width / fontSize));
    let drops = Array.from({ length: columns }, () => Math.random() * -45);

    const createFloatingGlyph = (): FloatingGlyph => {
      const roll = Math.random();
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() > 0.5 ? 1 : -1) * (0.45 + Math.random() * 1.4),
        vy: (Math.random() - 0.5) * 0.65,
        char: CODE_TOKENS[Math.floor(Math.random() * CODE_TOKENS.length)],
        size: 9 + Math.floor(Math.random() * 4),
        alpha: 0.14 + Math.random() * 0.36,
        color: roll > 0.8 ? 'red' : roll > 0.35 ? 'green' : 'silver',
      };
    };

    const glyphCount = width < 640 ? 120 : 220;
    const glyphs: FloatingGlyph[] = Array.from({ length: glyphCount }, createFloatingGlyph);

    let explosionShards: ExplosionShard[] = [];
    let explosionSpawned = false;

    const spawnExplosion = () => {
      const cx = width / 2;
      const cy = height / 2;
      const count = width < 640 ? 90 : 160;
      explosionShards = Array.from({ length: count }, (_, idx) => {
        const angle = (idx / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
        const speed = 5 + Math.random() * 19;
        const cRoll = Math.random();
        return {
          x: cx + (Math.random() - 0.5) * 60,
          y: cy + (Math.random() - 0.5) * 40,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          w: 6 + Math.random() * 38,
          h: 1.5 + Math.random() * 3,
          char: CODE_TOKENS[Math.floor(Math.random() * CODE_TOKENS.length)],
          color: cRoll > 0.52 ? 'red' : cRoll > 0.16 ? 'green' : 'white',
          life: 1,
        };
      });
    };

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      columns = Math.max(14, Math.floor(width / fontSize));
      drops = Array.from({ length: columns }, () => Math.random() * -30);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let scanY = 0;
    let rainTick = 0;

    const renderFrame = (time: number) => {
      const currentStage = stageRef.current;

      // STEP 9: Split-second freeze pauses ALL canvas updates while preserving frozen frame
      if (currentStage === 'freeze') {
        rafId = requestAnimationFrame(renderFrame);
        return;
      }

      if (currentStage === 'explosion' && !explosionSpawned) {
        explosionSpawned = true;
        spawnExplosion();
      } else if (currentStage !== 'explosion') {
        explosionSpawned = false;
      }

      // Clear / Trail fade
      ctx.fillStyle =
        currentStage === 'reveal'
          ? 'rgba(0, 0, 0, 0.24)'
          : currentStage === 'explosion'
          ? 'rgba(0, 0, 0, 0.2)'
          : 'rgba(0, 0, 0, 0.12)';
      ctx.fillRect(0, 0, width, height);

      // Glowing digital grid backdrop
      const gridAlpha = currentStage === 'reveal' ? 0.035 : 0.055;
      ctx.strokeStyle = `rgba(34, 197, 94, ${gridAlpha})`;
      ctx.lineWidth = 1;
      const cell = 64;
      for (let gx = 0; gx < width; gx += cell) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = 0; gy < height; gy += cell) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      // Moving green/crimson scan beam
      if (!prefersReduced && currentStage !== 'explosion') {
        scanY = (scanY + 2.2) % (height + 90);
        const scanGrad = ctx.createLinearGradient(0, scanY - 70, 0, scanY);
        scanGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
        scanGrad.addColorStop(0.75, 'rgba(34, 197, 94, 0.05)');
        scanGrad.addColorStop(1, 'rgba(239, 68, 68, 0.18)');
        ctx.fillStyle = scanGrad;
        ctx.fillRect(0, scanY - 70, width, 70);
      }

      // Matrix vertical falling green digital code (~30fps cadence for classic tail spacing inside 60fps loop)
      const updateDrops = !prefersReduced && time - rainTick >= 34;
      if (updateDrops) rainTick = time;

      const rainDim =
        currentStage === 'reveal'
          ? 0.24
          : currentStage === 'explosion'
          ? 0.12
          : 0.9;

      ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`;
      for (let i = 0; i < drops.length; i += 1) {
        const ch = MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)];
        const dx = i * fontSize;
        const dy = drops[i] * fontSize;

        if (dy > 0 && dy < height + fontSize) {
          const isHead = Math.random() > 0.88;
          ctx.fillStyle = isHead
            ? `rgba(220, 252, 231, ${rainDim})`
            : `rgba(34, 197, 94, ${0.65 * rainDim})`;
          ctx.fillText(ch, dx, dy);
        }

        if (updateDrops) {
          if (dy > height && Math.random() > 0.972) {
            drops[i] = 0;
          }
          drops[i] += 1;
        }
      }

      // Step 3: Hundreds of tiny programming characters moving across the viewport
      for (let i = 0; i < glyphs.length; i += 1) {
        const g = glyphs[i];
        if (!prefersReduced) {
          g.x += g.vx;
          g.y += g.vy;
          if (g.x > width + 24) g.x = -24;
          if (g.x < -24) g.x = width + 24;
          if (g.y > height + 20) g.y = -20;
          if (g.y < -20) g.y = height + 20;
        }

        const scaleDim = currentStage === 'reveal' ? 0.55 : 1;
        ctx.font = `500 ${g.size}px "JetBrains Mono", monospace`;
        if (g.color === 'red') {
          ctx.fillStyle = `rgba(248, 113, 113, ${g.alpha * scaleDim})`;
        } else if (g.color === 'green') {
          ctx.fillStyle = `rgba(74, 222, 128, ${g.alpha * scaleDim})`;
        } else {
          ctx.fillStyle = `rgba(203, 213, 225, ${g.alpha * 0.65 * scaleDim})`;
        }
        ctx.fillText(g.char, g.x, g.y);
      }

      // Step 10: Digital Glitch Explosion radial burst shards & tear bars
      if (currentStage === 'explosion' && explosionShards.length > 0) {
        for (let i = 0; i < explosionShards.length; i += 1) {
          const s = explosionShards[i];
          s.x += s.vx;
          s.y += s.vy;
          s.vx *= 0.98;
          s.vy *= 0.98;
          s.life = Math.max(0, s.life - 0.028);

          if (s.life > 0) {
            const fill =
              s.color === 'red'
                ? `rgba(239, 68, 68, ${s.life})`
                : s.color === 'green'
                ? `rgba(34, 197, 94, ${s.life})`
                : `rgba(255, 255, 255, ${s.life})`;
            ctx.fillStyle = fill;
            ctx.fillRect(s.x, s.y, s.w, s.h);
            ctx.font = `700 11px "JetBrains Mono", monospace`;
            ctx.fillText(s.char, s.x + 2, s.y - 4);
          }
        }
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    if (prefersReduced) {
      renderFrame(0);
    } else {
      rafId = requestAnimationFrame(renderFrame);
    }

    return () => {
      window.removeEventListener('resize', onResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [visible, rainActive]);

  // Orchestrate the 14-step animation timeline
  useEffect(() => {
    if (!visible) return;

    exitingRef.current = false;
    setStage('black');
    setRainActive(false);
    setTypedCmd('');
    setCompletedCmds([]);
    setStatusIndex(-1);
    setProgress(0);
    setGlitchSpike(false);
    setShowTagline(false);
    setExiting(false);
    setPulsingLetters({});

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setRainActive(true);
      setStage('reveal');
      setStatusIndex(4);
      setProgress(100);
      setShowTagline(true);
      return;
    }

    const timers: number[] = [];
    const intervals: number[] = [];

    const pulseGlitch = (ms = 140) => {
      setGlitchSpike(true);
      introAudio.playGlitchBurst();
      timers.push(window.setTimeout(() => setGlitchSpike(false), ms));
    };

    const runTypingForStep = (stepIdx: number) => {
      const cmd = STATUS_SEQUENCE[stepIdx]?.cmd;
      if (!cmd) return;
      let charIdx = 0;
      setTypedCmd('');
      const typeTimer = window.setInterval(() => {
        charIdx += 2;
        setTypedCmd(cmd.slice(0, charIdx));
        if (charIdx % 6 === 0) {
          introAudio.playLetterTick(charIdx);
        }
        if (charIdx >= cmd.length) {
          window.clearInterval(typeTimer);
          setCompletedCmds((prev) => [...prev.slice(-4), cmd]);
          setTypedCmd('');
        }
      }, 22);
      intervals.push(typeTimer);
    };

    // 1. Pure black screen (0–280ms) -> 2 & 3. Matrix rain + floating code glyphs (280ms)
    timers.push(
      window.setTimeout(() => {
        setRainActive(true);
        setStage('rain');
      }, 280)
    );

    // 4, 5, 6, 7. Futuristic terminal + 3D holographic security interface + 5 status messages
    timers.push(
      window.setTimeout(() => {
        setStage('breach');
        setStatusIndex(0);
        runTypingForStep(0);
      }, 850)
    );

    timers.push(
      window.setTimeout(() => {
        setStatusIndex(1);
        pulseGlitch(120);
        runTypingForStep(1);
      }, 2050)
    );

    timers.push(
      window.setTimeout(() => {
        setStatusIndex(2);
        runTypingForStep(2);
      }, 3250)
    );

    timers.push(
      window.setTimeout(() => {
        setStatusIndex(3);
        pulseGlitch(140);
        runTypingForStep(3);
      }, 4450)
    );

    timers.push(
      window.setTimeout(() => {
        setStatusIndex(4);
        pulseGlitch(120);
        runTypingForStep(4);
      }, 5550)
    );

    // 8. Digital loading bar 0% -> 100% (850ms -> 6450ms)
    const loadDuration = 5600;
    let elapsedMs = 0;
    timers.push(
      window.setTimeout(() => {
        const loadInt = window.setInterval(() => {
          elapsedMs += 40;
          const pct = Math.min(100, Math.round((elapsedMs / loadDuration) * 100));
          setProgress(pct);
          if (pct >= 100) {
            window.clearInterval(loadInt);
          }
        }, 40);
        intervals.push(loadInt);
      }, 850)
    );

    // 9. Sudden split-second FREEZE of all animations (6500ms -> 6920ms)
    timers.push(
      window.setTimeout(() => {
        setProgress(100);
        setStage('freeze');
      }, 6500)
    );

    // 10. Powerful digital glitch EXPLOSION (6920ms -> 7480ms)
    timers.push(
      window.setTimeout(() => {
        setStage('explosion');
        pulseGlitch(320);
      }, 6920)
    );

    // 11 & 12. Reveal massive metallic 3D SECRET AGENT with per-letter neon green & crimson lighting
    timers.push(
      window.setTimeout(() => {
        setStage('reveal');
        introAudio.playGlitchBurst();
      }, 7480)
    );

    // 13. Display exact tagline: "ACCESS GRANTED. MISSION ACTIVATED."
    timers.push(
      window.setTimeout(() => {
        setShowTagline(true);
      }, 8200)
    );

    // 14. Auto-transition smoothly into main dashboard (paused/extended if hovering letters)
    autoExitTimerRef.current = window.setTimeout(() => {
      triggerExit(false);
    }, 12200);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      intervals.forEach((id) => window.clearInterval(id));
      if (autoExitTimerRef.current) {
        window.clearTimeout(autoExitTimerRef.current);
      }
    };
  }, [visible, triggerExit]);

  const handleToggleMute = async () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    await introAudio.setMuted(nextMuted);
  };

  const currentStatus =
    statusIndex >= 0 ? STATUS_SEQUENCE[statusIndex] : STATUS_SEQUENCE[0];
  const displayBrand = (brandName || 'SECRET AGENT').toUpperCase();
  const brandChars = displayBrand.split('');
  const segmentCount = 24;
  const activeSegments = Math.round((progress / 100) * segmentCount);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          animate={
            exiting
              ? {
                  opacity: 0,
                  scale: 1.03,
                  transition: { duration: 0.54, ease: [0.16, 1, 0.3, 1] },
                }
              : { opacity: 1, scale: 1 }
          }
          exit={{ opacity: 0 }}
          onPointerMove={handlePointerMove}
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-black px-4 sm:px-8 select-none ${
            stage === 'freeze' ? 'intro-frozen' : ''
          } ${stage === 'breach' ? 'animate-screen-flicker' : ''}`}
          aria-label="Cyber intelligence initialization sequence"
        >
          {/* 60 FPS Canvas: Grid + Matrix Rain + 220 Floating Code Characters + Explosion Shards */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          />

          {/* Horizontal Digital Scanlines Overlay */}
          {stage !== 'black' && (
            <div
              aria-hidden="true"
              className="cyber-scanlines pointer-events-none absolute inset-0 z-10 opacity-45"
            />
          )}

          {/* Chromatic Glitch Flash & Explosion Shockwave */}
          {(glitchSpike || stage === 'explosion') && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-30"
              style={{
                background:
                  stage === 'explosion'
                    ? 'radial-gradient(circle at center, rgba(255,255,255,0.22) 0%, rgba(239,68,68,0.28) 28%, rgba(34,197,94,0.18) 54%, transparent 78%)'
                    : 'linear-gradient(180deg, transparent 18%, rgba(34,197,94,0.2) 20%, transparent 23%, rgba(239,68,68,0.26) 58%, transparent 61%, rgba(220,38,38,0.22) 84%, transparent 87%)',
                mixBlendMode: 'screen',
              }}
            />
          )}

          {/* Top Bar: Sound OFF by Default + Skip Intro */}
          <div className="absolute top-4 right-4 left-4 sm:top-6 sm:right-8 sm:left-8 z-40 flex items-center justify-between">
            <button
              type="button"
              onClick={handleToggleMute}
              aria-pressed={!muted}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-white/15 bg-black/85 px-3.5 py-2 font-mono text-xs text-slate-300 backdrop-blur-md transition-colors hover:border-emerald-400/60 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
            >
              {muted ? (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-red-500" />
                  <span>Sound Off</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Sound On</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => triggerExit(false)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-red-500/45 bg-black/85 px-4 py-2 font-mono text-xs text-slate-200 backdrop-blur-md transition-colors hover:border-red-400 hover:bg-[#19080A] hover:text-white cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Skip Intro</span>
              <ChevronRight className="h-3.5 w-3.5 text-red-400" />
            </button>
          </div>

          {/* STEPS 4–9: Typing Terminal + Red Alerts + Pure-Code 3D Hologram + Loading Bar */}
          {(stage === 'breach' || stage === 'freeze') && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="relative z-20 mx-auto grid w-full max-w-6xl grid-cols-1 gap-5 lg:grid-cols-12 items-stretch"
            >
              {/* Left Panel: Typing Terminal, 5 Sequential Messages, Red Warning Alerts & Progress Bar */}
              <div className="cyber-reticle flex flex-col justify-between rounded-xl border border-emerald-500/35 bg-black/88 p-5 sm:p-6 backdrop-blur-md lg:col-span-6">
                <div>
                  <div className="flex items-center justify-between border-b border-emerald-500/20 pb-3 font-mono text-[11px]">
                    <span className="inline-flex items-center gap-2 text-emerald-400">
                      <Terminal className="h-3.5 w-3.5" />
                      <span>CYBER_INT // SHELL v9.4</span>
                    </span>
                    <span className="text-red-400 tabular-nums">{currentStatus.hexCode}</span>
                  </div>

                  {/* Step 6: Animated Red Warning Alert */}
                  <motion.div
                    key={currentStatus.alert}
                    initial={{ opacity: 0.4, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.18 }}
                    className="mt-4 flex items-center justify-between gap-2 rounded-lg border border-red-500/65 bg-red-950/45 px-3.5 py-2.5 font-mono text-[11px] text-red-200 shadow-[0_0_20px_rgba(220,38,38,0.22)]"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-red-400 animate-pulse" />
                      <span className="truncate tracking-wider">{currentStatus.alert}</span>
                    </span>
                    <span className="shrink-0 font-semibold text-red-400">ALERT</span>
                  </motion.div>

                  {/* Step 5: Exact 5 Animated Terminal Messages */}
                  <div className="mt-4 flex flex-col gap-2 font-mono text-xs">
                    {STATUS_SEQUENCE.map((item, idx) => {
                      const reached = idx <= statusIndex;
                      const current = idx === statusIndex;
                      return (
                        <div
                          key={item.text}
                          className={`flex items-center justify-between gap-3 transition-opacity duration-200 ${
                            reached ? 'opacity-100' : 'opacity-25'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`h-1.5 w-1.5 shrink-0 ${
                                current
                                  ? 'bg-red-500 animate-pulse'
                                  : reached
                                  ? 'bg-emerald-400'
                                  : 'bg-slate-700'
                              }`}
                            />
                            <span
                              className={
                                current
                                  ? 'text-white font-semibold tracking-wider truncate'
                                  : reached
                                  ? 'text-emerald-300 truncate'
                                  : 'text-slate-600 truncate'
                              }
                            >
                              {item.text}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-500 tabular-nums shrink-0">
                            {reached ? (current ? 'EXEC' : 'OK') : 'WAIT'}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Step 4: Realistic Typing Commands Console */}
                  <div className="mt-4 rounded-lg border border-white/10 bg-[#030504] p-3.5 font-mono text-[11px] leading-relaxed text-emerald-400/90 min-h-[116px]">
                    {completedCmds.map((line, i) => (
                      <div key={i} className="truncate text-emerald-500/70">
                        <span className="text-slate-500">$ </span>
                        {line}
                      </div>
                    ))}
                    {typedCmd && (
                      <div className="truncate text-emerald-300">
                        <span className="text-red-400">&gt; </span>
                        {typedCmd}
                        <span className="inline-block h-3.5 w-1.5 bg-emerald-400 align-middle ml-1 animate-pulse" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Step 8: Futuristic Digital Loading Bar 0% -> 100% */}
                <div className="mt-5 border-t border-white/10 pt-4">
                  <div className="mb-2 flex items-center justify-between font-mono text-[11px]">
                    <span className="text-emerald-400 tracking-[0.16em]">
                      DECRYPTION &amp; CLEARANCE LOAD
                    </span>
                    <span className="text-white tabular-nums font-semibold">
                      {progress}%
                    </span>
                  </div>
                  <div className="flex items-center gap-1 rounded border border-red-500/40 bg-[#070405] p-1">
                    {Array.from({ length: segmentCount }).map((_, segIdx) => {
                      const lit = segIdx < activeSegments;
                      const isGreenZone = segIdx < Math.floor(segmentCount * 0.55);
                      return (
                        <div
                          key={segIdx}
                          className={`h-3 flex-1 transition-colors duration-75 ${
                            lit
                              ? isGreenZone
                                ? 'bg-emerald-400 shadow-[0_0_8px_rgba(34,197,94,0.8)]'
                                : 'bg-red-500 shadow-[0_0_9px_rgba(239,68,68,0.9)]'
                              : 'bg-white/5'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Panel: Step 7 — 100% Pure CSS 3D + SVG Holographic Security Interface */}
              <div className="cyber-reticle relative flex flex-col justify-between overflow-hidden rounded-xl border border-red-500/35 bg-black/88 p-5 sm:p-6 backdrop-blur-md lg:col-span-6 min-h-[290px]">
                <div className="flex items-center justify-between border-b border-white/10 pb-3 font-mono text-[11px]">
                  <span className="inline-flex items-center gap-2 text-red-400">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    <span>HOLOGRAM // SECURITY CORE</span>
                  </span>
                  <span className="text-emerald-400 tracking-wider tabular-nums">
                    RING SYNC {progress}%
                  </span>
                </div>

                {/* 3D CSS Perspective Sphere & SVG Vector Core */}
                <div
                  className="relative flex flex-1 items-center justify-center py-4"
                  style={{ perspective: '900px' }}
                >
                  <div
                    className="relative flex h-56 w-56 sm:h-64 sm:w-64 items-center justify-center transition-transform duration-200 ease-out"
                    style={{
                      transformStyle: 'preserve-3d',
                      transform: `rotateX(${holoTilt.x}deg) rotateY(${holoTilt.y}deg)`,
                    }}
                  >
                    {/* Outer Orbital CSS 3D Ring X-Tilt (Green) */}
                    <div
                      className="animate-holo-x absolute inset-0 rounded-full border border-emerald-400/55 shadow-[0_0_24px_rgba(34,197,94,0.28)]"
                      style={{ transformStyle: 'preserve-3d' }}
                    >
                      <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-emerald-300 shadow-[0_0_10px_#4ade80]" />
                    </div>

                    {/* Mid Orbital CSS 3D Ring Y-Tilt (Crimson) */}
                    <div
                      className="animate-holo-y absolute inset-4 rounded-full border border-dashed border-red-500/70 shadow-[0_0_26px_rgba(239,68,68,0.3)]"
                      style={{ transformStyle: 'preserve-3d' }}
                    >
                      <span className="absolute top-1/2 -right-1 h-2 w-2 -translate-y-1/2 rounded-full bg-red-400 shadow-[0_0_12px_#f87171]" />
                    </div>

                    {/* Inner Counter-Rotating Precision SVG Reticle */}
                    <svg
                      viewBox="0 0 220 220"
                      className="animate-holo-counter h-44 w-44 sm:h-48 sm:w-48"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        cx="110"
                        cy="110"
                        r="94"
                        stroke="rgba(34,197,94,0.38)"
                        strokeWidth="1"
                        strokeDasharray="6 6"
                      />
                      <circle
                        cx="110"
                        cy="110"
                        r="74"
                        stroke="rgba(239,68,68,0.65)"
                        strokeWidth="1.5"
                        strokeDasharray="42 18 12 18"
                      />
                      <polygon
                        points="110,28 181,69 181,151 110,192 39,151 39,69"
                        stroke="rgba(226,232,240,0.45)"
                        strokeWidth="1.1"
                      />
                      <polygon
                        points="110,48 164,79 164,141 110,172 56,141 56,79"
                        stroke="rgba(34,197,94,0.75)"
                        strokeWidth="1.2"
                      />
                      <line
                        x1="110"
                        y1="12"
                        x2="110"
                        y2="208"
                        stroke="rgba(239,68,68,0.28)"
                        strokeWidth="0.9"
                      />
                      <line
                        x1="12"
                        y1="110"
                        x2="208"
                        y2="110"
                        stroke="rgba(34,197,94,0.28)"
                        strokeWidth="0.9"
                      />
                    </svg>

                    {/* Core Vector Crest & Code Pulse */}
                    <div className="pointer-events-none absolute flex h-16 w-16 flex-col items-center justify-center rounded-lg border border-red-500/60 bg-black/80 shadow-[0_0_24px_rgba(239,68,68,0.4)]">
                      <span className="font-mono text-[10px] tracking-[0.2em] text-emerald-400">
                        SEC
                      </span>
                      <span className="font-mono text-sm font-bold text-white tabular-nums">
                        {progress}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom Code Grid Telemetry Strip */}
                <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-3 font-mono text-[10px] text-slate-400">
                  <div>
                    <span className="block text-slate-500">PROTOCOL</span>
                    <span className="text-emerald-400">AES-256-GCM</span>
                  </div>
                  <div className="text-center">
                    <span className="block text-slate-500">NODES</span>
                    <span className="text-white tabular-nums">07 ACTIVE</span>
                  </div>
                  <div className="text-right">
                    <span className="block text-slate-500">STATE</span>
                    <span className="text-red-400">
                      {stage === 'freeze' ? 'LOCKED' : 'BREACHING'}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEPS 11–14: Interactive Metallic 3D Title (Every Letter Animated + Touch/Hover Glitch) */}
          {stage === 'reveal' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-20 mx-auto flex max-w-6xl flex-col items-center px-4 text-center"
            >
              <div className="mb-5 inline-flex items-center gap-2 font-mono text-xs tracking-[0.26em] text-emerald-400">
                <LockOpen className="h-3.5 w-3.5 text-red-400" />
                <span>CLEARANCE CONFIRMED // INTERACTIVE MATRIX</span>
              </div>

              {/* Per-Letter 3D Metallic + Neon Green & Crimson-Red Lighting + Interactive Glitch */}
              <h1
                aria-label={displayBrand}
                style={{ perspective: '900px' }}
                className="flex flex-wrap items-center justify-center font-display text-5xl sm:text-7xl lg:text-[6.2rem] font-bold leading-none tracking-[0.1em]"
              >
                {brandChars.map((ch, idx) => {
                  if (ch === ' ') {
                    return <span key={idx} className="w-4 sm:w-8" aria-hidden="true" />;
                  }

                  const isPulsing = Boolean(pulsingLetters[idx]);
                  const animClass =
                    idx % 2 === 0 ? 'animate-letter-glitch' : 'animate-letter-neon-alt';

                  return (
                    <motion.span
                      key={idx}
                      onMouseEnter={() => triggerLetterPulse(idx)}
                      onTouchStart={() => triggerLetterPulse(idx)}
                      onClick={() => triggerLetterPulse(idx)}
                      initial={{ opacity: 0, y: 24, rotateX: -45, scale: 1.25 }}
                      animate={
                        isPulsing
                          ? {
                              opacity: 1,
                              y: -6,
                              rotateX: 10,
                              rotateY: idx % 2 === 0 ? 14 : -14,
                              scale: 1.18,
                            }
                          : {
                              opacity: 1,
                              y: 0,
                              rotateX: 0,
                              rotateY: 0,
                              scale: 1,
                            }
                      }
                      transition={{
                        duration: isPulsing ? 0.16 : 0.34,
                        delay: isPulsing ? 0 : idx * 0.04,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      style={{
                        animationDelay: `${(idx * 0.27) % 2.6}s`,
                        filter: isPulsing
                          ? 'drop-shadow(0 0 22px rgba(34,197,94,0.95)) drop-shadow(0 0 36px rgba(239,68,68,0.95))'
                          : undefined,
                      }}
                      className={`metallic-3d-letter ${animClass} relative inline-block cursor-pointer px-[2px] sm:px-[3px] transition-[filter] duration-150`}
                    >
                      {ch}
                    </motion.span>
                  );
                })}
              </h1>

              {/* Dual Green-to-Crimson Laser Divider */}
              <div
                aria-hidden="true"
                className={`my-7 h-[2px] transition-all duration-500 ${
                  showTagline ? 'w-60 sm:w-96 opacity-100' : 'w-0 opacity-0'
                }`}
                style={{
                  background:
                    'linear-gradient(90deg, rgba(34,197,94,0.85), rgba(255,255,255,0.9), rgba(239,68,68,0.95))',
                  boxShadow:
                    '0 0 18px rgba(239, 68, 68, 0.65), 0 0 18px rgba(34, 197, 94, 0.45)',
                }}
              />

              {/* Step 13: Exact Tagline */}
              <motion.p
                initial={false}
                animate={showTagline ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                transition={{ duration: 0.35 }}
                className="font-mono text-xs sm:text-base font-semibold tracking-[0.26em] text-slate-100"
                style={{
                  textShadow:
                    '0 0 14px rgba(34, 197, 94, 0.5), 0 0 24px rgba(239, 68, 68, 0.5)',
                }}
              >
                ACCESS GRANTED. MISSION ACTIVATED.
              </motion.p>

              <motion.p
                initial={false}
                animate={showTagline ? { opacity: 0.75 } : { opacity: 0 }}
                transition={{ duration: 0.4, delay: 0.15 }}
                className="mt-3 font-mono text-[11px] tracking-[0.18em] text-slate-400"
              >
                HOVER OR TAP ANY LETTER TO PULSE · ENTERING DASHBOARD
              </motion.p>

              {/* Step 14: Immediate Dashboard Transition Button */}
              <motion.div
                initial={false}
                animate={showTagline ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="mt-8"
              >
                <button
                  type="button"
                  onClick={() => triggerExit(true)}
                  className="cyber-reticle group inline-flex min-h-[48px] items-center gap-2.5 rounded-lg border border-red-500/75 bg-black/85 px-8 py-3 font-mono text-xs sm:text-sm font-medium tracking-[0.18em] text-white shadow-[0_0_24px_rgba(239,68,68,0.3)] transition-all hover:-translate-y-0.5 hover:border-emerald-400/75 hover:bg-[#09120D] cursor-pointer"
                >
                  <span>ENTER DASHBOARD</span>
                  <ChevronRight className="h-4 w-4 text-emerald-400 transition-transform group-hover:translate-x-1" />
                </button>
              </motion.div>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
