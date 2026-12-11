import { useState } from 'react';
import { motion } from 'motion/react';
import { Maximize2 } from 'lucide-react';
import { TiltCard } from './TiltCard';
import type { LightboxItem } from './LightboxModal';
import type { AnimeSceneConfig } from '../types/site';

const FILTERS = [
  { id: 'all', label: 'All Scenes' },
  { id: 'citadel', label: 'Night Watch' },
  { id: 'metropolis', label: 'Noir City' },
  { id: 'sanctum', label: 'Obsidian Hall' },
] as const;

interface AnimeWorldSectionProps {
  scenes: AnimeSceneConfig[];
  onOpenLightbox: (items: LightboxItem[], index: number) => void;
}

export function AnimeWorldSection({ scenes, onOpenLightbox }: AnimeWorldSectionProps) {
  const [filter, setFilter] = useState<'all' | 'citadel' | 'metropolis' | 'sanctum'>('all');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const visibleScenes =
    filter === 'all' ? scenes : scenes.filter((scene) => scene.category === filter);

  const lightboxItems: LightboxItem[] = visibleScenes.map((s) => ({
    id: s.id,
    title: s.title,
    collection: 'Anime World',
    aspectNote: s.aspectNote,
    caption: s.caption,
    imageSrc: s.imageSrc,
  }));

  return (
    <section
      id="anime-world"
      className="relative z-20 mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32"
    >
      {/* Header & Interactive Filter Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="mb-14 flex flex-col gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end lg:justify-between"
      >
        <div>
          <p className="font-mono text-xs tracking-[0.24em] text-[var(--empire-accent-light)]">
            05. SIGNATURE COLLECTION
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-wide text-white text-balance">
            Anime World
          </h2>
          <p className="mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-slate-400">
            Dark cinema frames and moonlit worlds inspired by watching anime late into the night.
          </p>
        </div>

        {/* Interactive Filter Tabs */}
        <div
          role="group"
          aria-label="Filter anime scenes"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#07080A] p-1 self-start lg:self-auto"
        >
          {FILTERS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                style={
                  active
                    ? {
                        backgroundColor: 'rgba(var(--empire-accent-soft-rgb), 0.24)',
                        borderColor: 'rgba(var(--empire-accent-rgb), 0.55)',
                      }
                    : undefined
                }
                className={`rounded-md px-3.5 py-2 font-mono text-[11px] tracking-wider uppercase transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-white border'
                    : 'text-slate-400 border border-transparent hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Animated Anime Image Grid */}
      {visibleScenes.length === 0 ? (
        <div className="cyber-panel rounded-xl p-10 text-center font-mono text-xs text-slate-400">
          No anime frames match this category yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {visibleScenes.map((scene, idx) => (
            <motion.div
              key={scene.id}
              layout
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.55,
                delay: idx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <TiltCard
                intensity={7}
                onClick={() => onOpenLightbox(lightboxItems, idx)}
                className="cyber-panel cyber-panel-hover cyber-reticle group rounded-xl cursor-pointer"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#060709]">
                  {scene.imageSrc && !failedImages[scene.id] ? (
                    <img
                      src={scene.imageSrc}
                      alt={scene.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [scene.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                    />
                  ) : (
                    <div className="cyber-data-grid flex h-full w-full items-center justify-center bg-[#08090C]">
                      <span className="font-display text-lg tracking-widest text-slate-300">
                        {scene.title}
                      </span>
                    </div>
                  )}

                  {/* Subtle optical scan-trace sweep on hover */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[1px] opacity-0 transition-opacity duration-300 group-hover:opacity-100 animate-scan-trace"
                    style={{
                      background:
                        'linear-gradient(90deg, transparent, rgba(var(--empire-accent-rgb), 0.75), transparent)',
                    }}
                  />

                  {/* Contrast Scrim */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/35 to-transparent" />

                  {/* Expand indicator */}
                  <div className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-black/75 text-slate-200 opacity-0 backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100">
                    <Maximize2 className="h-4 w-4 text-[var(--empire-accent-light)]" />
                  </div>
                </div>

                <div className="relative z-10 p-6">
                  <div className="flex items-center gap-2 font-mono text-[11px] tracking-wider text-slate-400 uppercase">
                    <span className="text-[var(--empire-accent-light)]">
                      {scene.categoryLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{scene.aspectNote}</span>
                  </div>
                  <h3 className="mt-2 font-display text-xl font-semibold tracking-wide text-white">
                    {scene.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {scene.caption}
                  </p>
                </div>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}
