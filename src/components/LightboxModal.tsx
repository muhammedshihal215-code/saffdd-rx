import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export interface LightboxItem {
  id: string;
  title: string;
  collection: string;
  caption: string;
  imageSrc?: string;
  aspectNote?: string;
}

interface LightboxModalProps {
  items: LightboxItem[];
  activeIndex: number | null;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
}

export function LightboxModal({
  items,
  activeIndex,
  onClose,
  onSelectIndex,
}: LightboxModalProps) {
  const [imgError, setImgError] = useState(false);

  const current = activeIndex !== null ? items[activeIndex] : null;

  useEffect(() => {
    setImgError(false);
  }, [activeIndex]);

  useEffect(() => {
    if (activeIndex === null) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        onSelectIndex((activeIndex + 1) % items.length);
      }
      if (e.key === 'ArrowLeft') {
        onSelectIndex((activeIndex - 1 + items.length) % items.length);
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, items.length, onClose, onSelectIndex]);

  return (
    <AnimatePresence>
      {current && activeIndex !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          role="dialog"
          aria-modal="true"
          aria-label={current.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/94 p-4 sm:p-8 backdrop-blur-xl"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="cyber-reticle relative flex w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-white/15 bg-[#08090C] shadow-[0_32px_90px_rgba(0,0,0,0.95)]"
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between border-b border-white/10 bg-[#07080A] px-5 py-4 sm:px-7">
              <div className="flex items-center gap-3 font-mono text-xs tracking-[0.2em] text-slate-400 uppercase">
                <span className="text-[var(--empire-accent-light)]">{current.collection}</span>
                {current.aspectNote && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{current.aspectNote}</span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close viewer"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#0D0E13] text-slate-200 transition-colors hover:border-[var(--empire-accent-light)] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Visual Stage */}
            <div className="cyber-data-grid relative flex max-h-[65vh] min-h-[300px] items-center justify-center bg-[#050507] overflow-hidden">
              {current.imageSrc && !imgError ? (
                <img
                  src={current.imageSrc}
                  alt={current.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="max-h-[65vh] w-full object-contain"
                />
              ) : (
                <div className="flex h-72 w-full flex-col items-center justify-center bg-[#07080B] px-6 text-center">
                  <span className="font-display text-2xl sm:text-3xl tracking-[0.18em] text-white">
                    {current.title}
                  </span>
                  <span className="mt-3 font-mono text-xs tracking-[0.25em] text-[var(--empire-accent-light)]">
                    THE DARK EMPIRE ARCHIVE
                  </span>
                </div>
              )}

              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      onSelectIndex((activeIndex - 1 + items.length) % items.length)
                    }
                    aria-label="Previous artwork"
                    className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-black/80 text-white backdrop-blur-md transition-all hover:border-[var(--empire-accent-light)] hover:bg-[#19090B] cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectIndex((activeIndex + 1) % items.length)}
                    aria-label="Next artwork"
                    className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-black/80 text-white backdrop-blur-md transition-all hover:border-[var(--empire-accent-light)] hover:bg-[#19090B] cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {/* Footer Info */}
            <div className="flex flex-col gap-2 border-t border-white/10 bg-[#07080A] px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <div>
                <h3 className="font-display text-xl font-semibold tracking-wide text-white">
                  {current.title}
                </h3>
                <p className="mt-1 text-sm text-slate-400">{current.caption}</p>
              </div>
              <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                {activeIndex + 1} / {items.length}
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
