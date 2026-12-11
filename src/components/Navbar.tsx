import { useEffect, useState } from 'react';
import { Lock, Menu, X } from 'lucide-react';
import type { SectionVisibility } from '../types/site';

interface NavbarProps {
  brandName: string;
  sections: SectionVisibility;
  onNavigateAdmin: () => void;
}

export function Navbar({ brandName, sections, onNavigateAdmin }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');

  const navLinks = [
    { id: 'hero', label: 'Home', href: '#hero' },
    sections.about ? { id: 'about', label: 'About', href: '#about' } : null,
    sections.aiChat ? { id: 'ai-chat', label: 'AI Chat', href: '#ai-chat' } : null,
    sections.gallery ? { id: 'gallery', label: 'Gallery', href: '#gallery' } : null,
    sections.animeWorld ? { id: 'anime-world', label: 'Anime', href: '#anime-world' } : null,
    sections.contact ? { id: 'contact', label: 'Contact', href: '#contact' } : null,
  ].filter((item): item is { id: string; label: string; href: string } => item !== null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 32);

      const offsets = navLinks
        .map((link) => {
          const el = document.getElementById(link.id);
          if (!el) return null;
          return { id: link.id, top: el.getBoundingClientRect().top };
        })
        .filter((x): x is { id: string; top: number } => x !== null);

      let current = 'hero';
      for (const item of offsets) {
        if (item.top <= 160) {
          current = item.id;
        }
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [navLinks.length]);

  const scrollToSection = (href: string) => {
    setMobileOpen(false);
    const id = href.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-200 ${
        scrolled
          ? 'bg-[#060608]/92 backdrop-blur-xl border-b border-white/10 shadow-[0_12px_36px_rgba(0,0,0,0.85)]'
          : 'bg-gradient-to-b from-[#050507]/85 to-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection('#hero');
          }}
          className="font-display text-sm sm:text-base font-semibold tracking-[0.2em] text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--empire-accent-light)]"
        >
          {brandName}
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 lg:gap-7 font-mono text-xs tracking-[0.12em] uppercase"
        >
          {navLinks.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(link.href);
                }}
                className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[var(--empire-accent-light)] ${
                  isActive ? 'text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: 'var(--empire-accent)' }}
                  className={`absolute bottom-0 left-0 h-[1.5px] transition-all duration-150 ${
                    isActive ? 'w-full opacity-100' : 'w-0 opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action + mobile drawer button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onNavigateAdmin}
            style={{
              borderColor: 'rgba(var(--empire-accent-rgb), 0.45)',
            }}
            className="hidden sm:inline-flex items-center gap-2 rounded-lg border bg-[#0E0A0B] px-4 py-2 font-mono text-xs font-medium tracking-wider text-white transition-all duration-150 hover:bg-[#190B0E] hover:border-[var(--empire-accent-light)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5 text-[var(--empire-accent-light)]" />
            <span>Admin</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="inline-flex md:hidden h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-[#0A0B0E] text-slate-200 transition-colors hover:text-white cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#07080A]/96 backdrop-blur-xl px-6 py-5">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5 font-mono text-xs tracking-wider uppercase">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(link.href);
                }}
                className="flex min-h-[44px] items-center justify-between rounded-lg px-2 text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
              >
                <span>{link.label}</span>
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigateAdmin();
              }}
              style={{
                borderColor: 'rgba(var(--empire-accent-rgb), 0.5)',
              }}
              className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border bg-[#12080A] px-4 py-2 font-mono text-xs font-medium text-white cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5 text-[var(--empire-accent-light)]" />
              <span>Admin Portal</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
