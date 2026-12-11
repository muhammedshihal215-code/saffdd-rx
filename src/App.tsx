import { useCallback, useEffect, useState } from 'react';
import { Lock, Play } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { CinematicIntro } from './components/CinematicIntro';
import { CustomCursor } from './components/CustomCursor';
import { SmokeParticles } from './components/SmokeParticles';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { AiChatSection } from './components/AiChatSection';
import { InterestsSection } from './components/InterestsSection';
import { AnimeWorldSection } from './components/AnimeWorldSection';
import { GallerySection } from './components/GallerySection';
import { ContactSection } from './components/ContactSection';
import { LightboxModal, type LightboxItem } from './components/LightboxModal';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminPortal } from './components/admin/AdminPortal';
import { DEFAULT_SITE } from './data/defaultSite';
import { applyThemeToDocument } from './utils/theme';
import { trackPageEvent } from './utils/analytics';
import type { AuthStatusResponse, SiteContent } from './types/site';

export default function App() {
  const [route, setRoute] = useState<'public' | 'admin'>(() =>
    window.location.pathname.startsWith('/admin') ? 'admin' : 'public'
  );
  const [site, setSite] = useState<SiteContent>(DEFAULT_SITE);
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem('sa_intro_seen') !== '1';
    } catch {
      return true;
    }
  });
  const [lightboxItems, setLightboxItems] = useState<LightboxItem[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Admin auth token stays strictly in React memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUsername, setAdminUsername] = useState<string>('');
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse>({
    mode: 'claimed',
    authenticated: false,
    username: null,
  });

  const navigate = useCallback((nextRoute: 'public' | 'admin') => {
    const targetPath = nextRoute === 'admin' ? '/admin' : '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(window.location.pathname.startsWith('/admin') ? 'admin' : 'public');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Load live site configuration & apply theme
  const loadPublicSite = useCallback(async () => {
    try {
      const res = await fetch('/api/public/site');
      if (res.ok) {
        const data = (await res.json()) as SiteContent;
        setSite({
          ...DEFAULT_SITE,
          ...data,
          sections: { ...DEFAULT_SITE.sections, ...(data.sections ?? {}) },
        });
        applyThemeToDocument(data.theme);
      }
    } catch {
      applyThemeToDocument(DEFAULT_SITE.theme);
    }
  }, []);

  useEffect(() => {
    loadPublicSite();
  }, [loadPublicSite]);

  useEffect(() => {
    applyThemeToDocument(site.theme);
  }, [site.theme]);

  // Check admin auth status when entering /admin
  const refreshAuthStatus = useCallback(async () => {
    try {
      const headers: Record<string, string> = {};
      if (adminToken) headers.Authorization = `Bearer ${adminToken}`;
      const res = await fetch('/api/auth/status', { headers });
      if (res.ok) {
        const data = (await res.json()) as AuthStatusResponse;
        setAuthStatus(data);
        if (!data.authenticated && adminToken) {
          setAdminToken(null);
          setAdminUsername('');
        }
      }
    } catch {
      // Ignore transient auth check error
    }
  }, [adminToken]);

  useEffect(() => {
    if (route === 'admin') {
      refreshAuthStatus();
    }
  }, [route, refreshAuthStatus]);

  // Track real page visits & active heartbeats
  useEffect(() => {
    const pathLabel = route === 'admin' ? '/admin' : '/';
    trackPageEvent(pathLabel, 'pageview');

    const heartbeatId = window.setInterval(() => {
      trackPageEvent(pathLabel, 'heartbeat');
    }, 60 * 1000);

    return () => window.clearInterval(heartbeatId);
  }, [route]);

  // Track section scroll views on public page
  useEffect(() => {
    if (route !== 'public') return;
    const seen = new Set<string>();
    const ids = ['about', 'ai-chat', 'interests', 'gallery', 'anime-world', 'contact'];

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !seen.has(entry.target.id)) {
            seen.add(entry.target.id);
            trackPageEvent(`/#${entry.target.id}`, 'pageview');
          }
        }
      },
      { threshold: 0.3 }
    );

    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [route, site.sections]);

  const handleIntroComplete = useCallback(() => {
    try {
      window.sessionStorage.setItem('sa_intro_seen', '1');
    } catch {
      // Ignore storage errors
    }
    setShowIntro(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    setShowIntro(true);
  }, []);

  const handleOpenLightbox = useCallback((items: LightboxItem[], index: number) => {
    setLightboxItems(items);
    setLightboxIndex(index);
  }, []);

  const handleCloseLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const handleAdminAuthenticated = useCallback((token: string, username: string) => {
    setAdminToken(token);
    setAdminUsername(username);
    setAuthStatus((prev) => ({
      ...prev,
      mode: prev.mode === 'unclaimed' ? 'claimed' : prev.mode,
      authenticated: true,
      username,
    }));
  }, []);

  const handleLogout = useCallback(async () => {
    if (adminToken) {
      fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      }).catch(() => {});
    }
    setAdminToken(null);
    setAdminUsername('');
    setAuthStatus((prev) => ({ ...prev, authenticated: false, username: null }));
    refreshAuthStatus();
  }, [adminToken, refreshAuthStatus]);

  if (route === 'admin') {
    if (!adminToken) {
      return (
        <>
          <CustomCursor />
          <AdminLogin
            authStatus={authStatus}
            onAuthenticated={handleAdminAuthenticated}
            onNavigateHome={() => navigate('public')}
          />
        </>
      );
    }

    return (
      <>
        <CustomCursor />
        <AdminPortal
          token={adminToken}
          username={adminUsername || authStatus.username || 'Admin'}
          authMode={authStatus.mode}
          initialSite={site}
          onSiteSaved={(nextSite) => setSite(nextSite)}
          onTokenRotated={(nextToken) => setAdminToken(nextToken)}
          onLogout={handleLogout}
          onNavigateHome={() => {
            loadPublicSite();
            navigate('public');
          }}
        />
      </>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#050507] text-[#E8E6E3]">
      <CinematicIntro
        visible={showIntro}
        brandName={site.profile.name}
        tagline={site.profile.tagline}
        onComplete={handleIntroComplete}
      />
      <CustomCursor />
      {site.theme.smokeEnabled && <SmokeParticles />}
      <Navbar
        brandName={site.profile.name}
        sections={site.sections}
        onNavigateAdmin={() => navigate('admin')}
      />

      <main className="relative z-20">
        <HeroSection
          profile={site.profile}
          theme={site.theme}
          sections={site.sections}
        />
        {site.sections.about && (
          <AboutSection
            profile={site.profile}
            social={site.social}
            interests={site.interests}
          />
        )}
        {site.sections.aiChat && <AiChatSection ownerName={site.profile.name} />}
        {site.sections.interests && <InterestsSection interests={site.interests} />}
        {site.sections.gallery && (
          <GallerySection
            items={site.gallery}
            onOpenLightbox={handleOpenLightbox}
          />
        )}
        {site.sections.animeWorld && (
          <AnimeWorldSection
            scenes={site.animeWorld}
            onOpenLightbox={handleOpenLightbox}
          />
        )}
        {site.sections.contact && (
          <ContactSection social={site.social} ownerName={site.profile.name} />
        )}
      </main>

      <footer className="relative z-20 border-t border-white/10 bg-[#050507]/95">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 text-xs text-slate-400 sm:flex-row lg:px-10">
          <div className="flex items-center gap-3">
            <span className="font-display font-semibold tracking-[0.18em] text-white">
              {site.profile.name}
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
              {site.profile.location}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4 sm:gap-5 font-mono text-[11px]">
            <span className="text-slate-500 tracking-wider">{site.profile.tagline}</span>
            <span aria-hidden="true" className="text-slate-700">
              ·
            </span>
            <button
              type="button"
              onClick={handleReplayIntro}
              className="inline-flex items-center gap-1.5 uppercase tracking-wider text-slate-400 transition-colors hover:text-[var(--empire-accent-light)] cursor-pointer"
            >
              <Play className="h-3 w-3" />
              <span>Replay Intro</span>
            </button>
            <span aria-hidden="true" className="text-slate-700">
              ·
            </span>
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                navigate('admin');
              }}
              className="inline-flex items-center gap-1.5 uppercase tracking-wider text-slate-400 transition-colors hover:text-[var(--empire-accent-light)]"
            >
              <Lock className="h-3 w-3" />
              <span>Admin Portal</span>
            </a>
          </div>
        </div>
      </footer>

      <LightboxModal
        items={lightboxItems}
        activeIndex={lightboxIndex}
        onClose={handleCloseLightbox}
        onSelectIndex={setLightboxIndex}
      />
    </div>
  );
}
