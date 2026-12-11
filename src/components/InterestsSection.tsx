import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Code2, Compass, Cpu, Film, Gamepad2, Sparkles } from 'lucide-react';
import type { InterestIconKey, InterestItemConfig } from '../types/site';

interface InterestsSectionProps {
  interests: InterestItemConfig[];
}

const ICON_MAP: Record<InterestIconKey, typeof Film> = {
  film: Film,
  gamepad: Gamepad2,
  cpu: Cpu,
  sparkles: Sparkles,
  code: Code2,
  compass: Compass,
};

export function InterestsSection({ interests }: InterestsSectionProps) {
  const [activeId, setActiveId] = useState<string>(interests[0]?.id ?? '');

  useEffect(() => {
    if (interests.length > 0 && !interests.some((i) => i.id === activeId)) {
      setActiveId(interests[0].id);
    }
  }, [interests, activeId]);

  if (interests.length === 0) return null;

  return (
    <section
      id="interests"
      className="relative z-20 mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="mb-14 flex flex-col gap-4 border-b border-white/10 pb-8 md:flex-row md:items-end md:justify-between"
      >
        <div>
          <p className="font-mono text-xs tracking-[0.24em] text-[var(--empire-accent-light)]">
            03. CORE PASSIONS &amp; HOBBIES
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-wide text-white text-balance">
            Personal Interests
          </h2>
        </div>
        <p className="max-w-md text-sm sm:text-base leading-relaxed text-slate-400">
          Select any discipline below to inspect its live signal motif and operational focus.
        </p>
      </motion.div>

      {/* Interactive Matte Cyber Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {interests.map((item, idx) => {
          const Icon = ICON_MAP[item.iconKey] || Sparkles;
          const isActive = activeId === item.id;
          const motif = idx % 4;
          const cardCode = `0${idx + 1}`;

          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => setActiveId(item.id)}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.55,
                delay: idx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={
                isActive
                  ? {
                      borderColor: 'rgba(var(--empire-accent-rgb), 0.65)',
                      boxShadow:
                        '0 0 calc(26px * var(--empire-glow-scale)) rgba(var(--empire-accent-soft-rgb), 0.18)',
                    }
                  : undefined
              }
              className={`cyber-reticle group relative overflow-hidden rounded-xl p-7 sm:p-8 text-left transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--empire-accent-light)] ${
                isActive
                  ? 'border bg-[#12080A]'
                  : 'cyber-panel cyber-panel-hover'
              }`}
            >
              {/* Subtle Motion Signal Motifs */}
              {motif === 0 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden opacity-35 group-hover:opacity-70 transition-opacity duration-300"
                >
                  <div className="absolute -right-6 top-6 flex gap-2.5 -rotate-12">
                    {[0, 1, 2, 3].map((bar) => (
                      <motion.div
                        key={bar}
                        animate={
                          isActive
                            ? { y: [0, -12, 0], opacity: [0.35, 0.85, 0.35] }
                            : { y: 0, opacity: 0.25 }
                        }
                        transition={{
                          duration: 2.2 + bar * 0.35,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        style={{
                          background:
                            'linear-gradient(to bottom, rgba(var(--empire-accent-rgb), 0.5), transparent)',
                        }}
                        className="h-24 w-2.5"
                      />
                    ))}
                  </div>
                </div>
              )}

              {motif === 1 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-6 top-6 h-24 w-24 opacity-35 group-hover:opacity-75 transition-opacity duration-300"
                >
                  <div className="relative h-full w-full rounded-full border border-white/15">
                    <div
                      style={{ borderTopColor: 'var(--empire-accent-light)' }}
                      className={`absolute inset-0 rounded-full border-t ${
                        isActive ? 'animate-radar' : 'group-hover:animate-radar'
                      }`}
                    />
                    <div className="absolute inset-5 rounded-full border border-white/15" />
                    <div
                      style={{ backgroundColor: 'var(--empire-accent-light)' }}
                      className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
                    />
                  </div>
                </div>
              )}

              {motif === 2 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-6 top-6 grid grid-cols-4 gap-2 opacity-35 group-hover:opacity-75 transition-opacity duration-300"
                >
                  {Array.from({ length: 12 }).map((_, cellIdx) => (
                    <motion.div
                      key={cellIdx}
                      animate={
                        isActive
                          ? {
                              opacity: [0.2, 0.9, 0.2],
                              scale: [0.92, 1.05, 0.92],
                            }
                          : { opacity: 0.25, scale: 1 }
                      }
                      transition={{
                        duration: 1.8,
                        delay: (cellIdx % 4) * 0.22,
                        repeat: Infinity,
                      }}
                      style={{
                        borderColor: 'rgba(var(--empire-accent-rgb), 0.45)',
                        backgroundColor: 'rgba(var(--empire-accent-soft-rgb), 0.16)',
                      }}
                      className="h-3 w-3 rounded-[2px] border"
                    />
                  ))}
                </div>
              )}

              {motif === 3 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-7 top-6 h-20 w-20 opacity-35 group-hover:opacity-75 transition-opacity duration-300"
                >
                  <motion.div
                    animate={isActive ? { rotate: 360 } : { rotate: 45 }}
                    transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
                    style={{ borderColor: 'rgba(var(--empire-accent-rgb), 0.45)' }}
                    className="h-full w-full border"
                  />
                  <motion.div
                    animate={isActive ? { rotate: -360 } : { rotate: 15 }}
                    transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                    className="absolute inset-3 border border-slate-300/25"
                  />
                </div>
              )}

              {/* Card Foreground */}
              <div className="relative z-10 flex flex-col gap-6">
                <div className="flex items-center justify-between gap-4">
                  <div
                    style={
                      isActive
                        ? {
                            borderColor: 'var(--empire-accent-light)',
                            backgroundColor: 'rgba(var(--empire-accent-soft-rgb), 0.22)',
                          }
                        : undefined
                    }
                    className={`flex h-11 w-11 items-center justify-center rounded-lg border transition-colors duration-200 ${
                      isActive
                        ? 'text-white'
                        : 'border-white/10 bg-[#0D0E13] text-[var(--empire-accent-light)]'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-[11px] tracking-[0.2em] text-slate-500">
                    {cardCode}
                  </span>
                </div>

                <div>
                  <p className="font-mono text-[11px] tracking-[0.18em] text-slate-400 uppercase">
                    {item.subtitle}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold tracking-wide text-white">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[11px] tracking-wider text-slate-400 uppercase">
                  <span>{item.animationLabel}</span>
                  <span
                    style={isActive ? { color: 'var(--empire-accent-light)' } : undefined}
                    className={isActive ? 'font-medium' : 'text-slate-500'}
                  >
                    {isActive ? 'Active Focus' : 'Select'}
                  </span>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
