import { useState } from 'react';
import { motion } from 'motion/react';
import { Expand } from 'lucide-react';
import { TiltCard } from './TiltCard';
import type { LightboxItem } from './LightboxModal';
import type { GalleryItemConfig } from '../types/site';

interface GallerySectionProps {
  items: GalleryItemConfig[];
  onOpenLightbox: (items: LightboxItem[], index: number) => void;
}

export function GallerySection({ items, onOpenLightbox }: GallerySectionProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const lightboxItems: LightboxItem[] = items.map((g) => ({
    id: g.id,
    title: g.title,
    collection: 'Visual Gallery',
    aspectNote: g.aspectNote,
    caption: g.caption,
    imageSrc: g.imageSrc || undefined,
  }));

  return (
    <section
      id="gallery"
      className="relative z-20 mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="mb-14 flex flex-col gap-4 border-b border-white/10 pb-8 md:flex-row md:items-end md:justify-between"
      >
        <div>
          <p className="font-mono text-xs tracking-[0.24em] text-[var(--empire-accent-light)]">
            04. VISUAL VAULT
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-wide text-white text-balance">
            Gallery
          </h2>
        </div>
        <p className="max-w-md text-sm sm:text-base leading-relaxed text-slate-400">
          Curated matte-black compositions and signature visual plates. Click any frame to inspect in fullscreen.
        </p>
      </motion.div>

      {/* Bento Grid */}
      {items.length === 0 ? (
        <div className="cyber-panel rounded-xl p-10 text-center font-mono text-xs text-slate-400">
          Gallery archive is currently empty. Add photos from the Admin Portal.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {items.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.55,
                delay: idx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={item.spanClass}
            >
              <TiltCard
                intensity={6}
                onClick={() => onOpenLightbox(lightboxItems, idx)}
                className="cyber-panel cyber-panel-hover cyber-reticle group h-full min-h-[300px] sm:min-h-[340px] rounded-xl cursor-pointer"
              >
                {item.variant === 'photo' && (
                  <div className="relative h-full min-h-[300px] sm:min-h-[340px] w-full overflow-hidden bg-[#060709]">
                    {item.imageSrc && !failedImages[item.id] ? (
                      <img
                        src={item.imageSrc}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                      />
                    ) : (
                      <div className="cyber-data-grid h-full w-full bg-[#08090C]" />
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

                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050507]/95 via-[#050507]/35 to-transparent" />

                    <div className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-black/75 text-white opacity-0 backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100">
                      <Expand className="h-4 w-4 text-[var(--empire-accent-light)]" />
                    </div>

                    <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-7">
                      <div className="flex items-center gap-2 font-mono text-[11px] tracking-wider text-slate-300 uppercase">
                        <span className="text-[var(--empire-accent-light)]">
                          {item.aspectNote}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.subtitle}</span>
                      </div>
                      <h3 className="mt-2 font-display text-2xl font-semibold tracking-wide text-white">
                        {item.title}
                      </h3>
                    </div>
                  </div>
                )}

                {item.variant === 'crest' && (
                  <div className="cyber-data-grid relative flex h-full min-h-[300px] sm:min-h-[340px] flex-col justify-between bg-[#08090C] p-7">
                    <div className="flex items-center justify-between font-mono text-[11px] tracking-wider text-slate-400 uppercase">
                      <span className="text-[var(--empire-accent-light)]">
                        {item.aspectNote}
                      </span>
                      <Expand className="h-4 w-4 text-slate-400 transition-colors group-hover:text-[var(--empire-accent-light)]" />
                    </div>

                    <div className="my-4 flex items-center justify-center">
                      <svg
                        width="132"
                        height="132"
                        viewBox="0 0 132 132"
                        fill="none"
                        aria-hidden="true"
                        className="transition-transform duration-500 group-hover:scale-108 group-hover:rotate-6"
                      >
                        <polygon
                          points="66,8 118,38 118,94 66,124 14,94 14,38"
                          stroke="var(--empire-accent-light)"
                          strokeWidth="1.2"
                          strokeOpacity="0.65"
                        />
                        <polygon
                          points="66,22 104,44 104,88 66,110 28,88 28,44"
                          stroke="#E2E8F0"
                          strokeWidth="1"
                          strokeOpacity="0.35"
                        />
                        <circle
                          cx="66"
                          cy="66"
                          r="18"
                          stroke="var(--empire-accent)"
                          strokeWidth="1.4"
                        />
                        <path
                          d="M66 36V96M36 66H96"
                          stroke="#94A3B8"
                          strokeWidth="0.9"
                          strokeOpacity="0.45"
                        />
                      </svg>
                    </div>

                    <div>
                      <p className="font-mono text-[11px] tracking-wider text-slate-400 uppercase">
                        {item.subtitle}
                      </p>
                      <h3 className="mt-1.5 font-display text-xl font-semibold tracking-wide text-white">
                        {item.title}
                      </h3>
                    </div>
                  </div>
                )}

                {item.variant === 'monograph' && (
                  <div className="cyber-data-grid relative flex h-full min-h-[300px] sm:min-h-[340px] flex-col justify-between bg-[#090A0D] p-7 sm:p-10">
                    <div className="flex items-center justify-between font-mono text-[11px] tracking-wider text-slate-400 uppercase">
                      <span>
                        {item.aspectNote} · {item.subtitle}
                      </span>
                      <Expand className="h-4 w-4 text-slate-400 transition-colors group-hover:text-[var(--empire-accent-light)]" />
                    </div>

                    <div className="my-6">
                      <p
                        className="font-display text-2xl sm:text-4xl lg:text-[2.35rem] font-semibold leading-tight tracking-wide text-white text-balance transition-transform duration-500 group-hover:translate-x-1"
                        style={{
                          textShadow: '0 0 22px rgba(var(--empire-accent-soft-rgb), 0.25)',
                        }}
                      >
                        &ldquo;{item.title}&rdquo;
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 font-mono text-[11px] tracking-wider text-slate-400">
                      <span>{item.caption}</span>
                      <span className="text-[var(--empire-accent-light)] uppercase">
                        Inspect Plate
                      </span>
                    </div>
                  </div>
                )}
              </TiltCard>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}
