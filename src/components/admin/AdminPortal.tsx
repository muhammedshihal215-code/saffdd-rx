import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  Image as ImageIcon,
  KeyRound,
  Layers,
  LogOut,
  Menu,
  Palette,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
import { AdminCharts } from './AdminCharts';
import { AdminImageInput } from './AdminImageInput';
import { THEME_PALETTES } from '../../utils/theme';
import type {
  AccentPreset,
  AnalyticsSummary,
  AnimeCategory,
  GlowIntensity,
  InterestIconKey,
  SiteContent,
} from '../../types/site';

type AdminTab =
  | 'overview'
  | 'details'
  | 'interests'
  | 'anime'
  | 'gallery'
  | 'appearance'
  | 'security';

interface AdminPortalProps {
  token: string;
  username: string;
  authMode: 'env' | 'claimed' | 'unclaimed';
  initialSite: SiteContent;
  onSiteSaved: (nextSite: SiteContent) => void;
  onTokenRotated: (nextToken: string) => void;
  onLogout: () => void;
  onNavigateHome: () => void;
}

const TABS: Array<{ id: AdminTab; label: string; icon: typeof BarChart3 }> = [
  { id: 'overview', label: 'Analytics Overview', icon: BarChart3 },
  { id: 'details', label: 'Edit My Details', icon: User },
  { id: 'interests', label: 'Manage Interests', icon: Sparkles },
  { id: 'anime', label: 'Anime Gallery', icon: Film },
  { id: 'gallery', label: 'My Gallery', icon: ImageIcon },
  { id: 'appearance', label: 'Theme & Links', icon: Palette },
  { id: 'security', label: 'Security & Password', icon: KeyRound },
];

const BACKGROUND_PRESETS = [
  {
    label: 'Midnight Rooftop',
    url: '/src/assets/images/hero_dark_empire_1796806839436.jpg',
  },
  {
    label: 'Grand Tourer Vault',
    url: '/src/assets/images/gallery_midnight_atelier_1796806841055.jpg',
  },
  {
    label: 'Obsidian Watchtower',
    url: '/src/assets/images/anime_shadow_blade_1796806840281.jpg',
  },
  {
    label: 'Sanctum Moonlight',
    url: '/src/assets/images/anime_obsidian_sanctum_1796806841010.jpg',
  },
];

export function AdminPortal({
  token,
  username,
  authMode,
  initialSite,
  onSiteSaved,
  onTokenRotated,
  onLogout,
  onNavigateHome,
}: AdminPortalProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [draft, setDraft] = useState<SiteContent>(() => structuredClone(initialSite));
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const fetchAnalytics = useCallback(async () => {
    setLoadingAnalytics(true);
    try {
      const res = await fetch('/api/admin/analytics', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as AnalyticsSummary;
        setAnalytics(data);
      }
    } catch {
      setErrorMsg('Failed to refresh analytics.');
    } finally {
      setLoadingAnalytics(false);
    }
  }, [token, onLogout]);

  useEffect(() => {
    fetchAnalytics();
    fetch('/api/admin/content', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: SiteContent | null) => {
        if (data) setDraft(data);
      })
      .catch(() => {});
  }, [fetchAnalytics, token]);

  const handleSave = async () => {
    setSaving(true);
    setErrorMsg(null);
    setSaveMessage(null);
    try {
      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(draft),
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = (await res.json()) as SiteContent & { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not save changes.');
        return;
      }
      setDraft(data);
      onSiteSaved(data);
      setSaveMessage('Changes saved and published to live website.');
      fetchAnalytics();
      setTimeout(() => setSaveMessage(null), 4000);
    } catch {
      setErrorMsg('Network error while saving changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSaveMessage(null);

    if (newPassword !== confirmPassword) {
      setErrorMsg('New password and confirmation do not match.');
      return;
    }

    if (newPassword.length < 8) {
      setErrorMsg('New password must be at least 8 characters long.');
      return;
    }

    setChangingPassword(true);
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = (await res.json()) as {
        token?: string;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not update password.');
        return;
      }
      if (data.token) {
        onTokenRotated(data.token);
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSaveMessage(data.message || 'Admin password updated securely.');
      fetchAnalytics();
      setTimeout(() => setSaveMessage(null), 5000);
    } catch {
      setErrorMsg('Network error while updating password.');
    } finally {
      setChangingPassword(false);
    }
  };

  const currentTabLabel = TABS.find((t) => t.id === activeTab)?.label || 'Overview';

  return (
    <div className="min-h-screen bg-[#050507] text-[#E6E6E8] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-r border-white/10 bg-[#07080A] p-5">
        <div>
          <div className="border-b border-white/10 pb-5">
            <p className="font-display text-base font-semibold tracking-[0.18em] text-white">
              SECRET AGENT
            </p>
            <p className="mt-1 font-mono text-[11px] text-slate-400">
              OPS ADMIN · {username}
            </p>
          </div>

          <nav aria-label="Admin sections" className="mt-6 flex flex-col gap-1.5">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  style={
                    active
                      ? {
                          backgroundColor: 'rgba(var(--empire-accent-soft-rgb), 0.22)',
                          borderColor: 'rgba(var(--empire-accent-rgb), 0.5)',
                        }
                      : undefined
                  }
                  className={`flex min-h-[42px] items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer ${
                    active
                      ? 'text-white'
                      : 'border-transparent text-slate-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon
                    style={active ? { color: 'var(--empire-accent-light)' } : undefined}
                    className="h-4 w-4 shrink-0"
                  />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-2 border-t border-white/10 pt-5">
          <button
            type="button"
            onClick={onNavigateHome}
            className="flex min-h-[40px] items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-white/25 hover:text-white cursor-pointer"
          >
            <span>View Public Site</span>
            <ExternalLink className="h-3.5 w-3.5 text-[var(--empire-accent-light)]" />
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="flex min-h-[40px] items-center gap-2.5 rounded-xl border border-white/10 px-3.5 py-2 text-xs font-medium text-slate-400 transition-colors hover:border-red-500/40 hover:bg-red-950/20 hover:text-red-200 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-black/80 backdrop-blur-sm"
          onClick={() => setMobileNavOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="flex w-72 flex-col justify-between border-r border-white/10 bg-[#07080A] p-5"
          >
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="font-display text-sm font-semibold tracking-widest text-white">
                  SECRET AGENT
                </span>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  aria-label="Close admin menu"
                  className="h-9 w-9 flex items-center justify-center rounded-lg text-slate-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-5 flex flex-col gap-1.5">
                {TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(tab.id);
                        setMobileNavOpen(false);
                      }}
                      className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium ${
                        active ? 'bg-white/10 text-white' : 'text-slate-400'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="flex flex-col gap-2 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={onNavigateHome}
                className="flex min-h-[42px] items-center justify-between rounded-xl border border-white/10 px-3.5 text-xs text-slate-200"
              >
                <span>View Public Site</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="flex min-h-[42px] items-center gap-2 rounded-xl border border-white/10 px-3.5 text-xs text-red-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Bar Contract: Breadcrumb left, primary Save action right */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-white/10 bg-[#050507]/90 px-5 sm:px-8 backdrop-blur-xl">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin menu"
              className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-slate-300"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 font-mono text-xs truncate">
              <span className="text-slate-400 hidden sm:inline uppercase tracking-wider">
                Dark Empire Admin
              </span>
              <span className="text-slate-600 hidden sm:inline">/</span>
              <span className="font-semibold text-white uppercase tracking-wider truncate">
                {currentTabLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeTab !== 'overview' && activeTab !== 'security' && (
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                style={{ backgroundColor: 'var(--empire-accent)' }}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-white transition-all hover:brightness-115 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            )}
            {activeTab === 'overview' && (
              <button
                type="button"
                onClick={fetchAnalytics}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-[var(--empire-accent-light)] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingAnalytics ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            )}
          </div>
        </header>

        {/* Feedback Banners */}
        <div className="px-5 sm:px-8 pt-4">
          {saveMessage && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/35 px-4 py-3 text-xs text-emerald-200">
              <Check className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>{saveMessage}</span>
            </div>
          )}
          {errorMsg && (
            <div className="mb-4 rounded-xl border border-red-500/40 bg-red-950/35 px-4 py-3 text-xs text-red-200">
              {errorMsg}
            </div>
          )}
        </div>

        {/* Tab Viewports */}
        <main className="flex-1 px-5 pb-16 pt-2 sm:px-8">
          {/* 1. OVERVIEW & ANALYTICS */}
          {activeTab === 'overview' && (
            <div className="flex flex-col gap-6">
              {/* 4 KPI Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: 'Total Website Visitors',
                    value: analytics?.totalVisitors ?? 0,
                    icon: Users,
                  },
                  {
                    label: 'Active Visitors (5m)',
                    value: analytics?.activeVisitors ?? 0,
                    icon: Activity,
                  },
                  {
                    label: 'Total Page Views',
                    value: analytics?.totalPageViews ?? 0,
                    icon: Eye,
                  },
                  {
                    label: 'Number of Sessions',
                    value: analytics?.totalSessions ?? 0,
                    icon: Layers,
                  },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div
                      key={kpi.label}
                      className="rounded-2xl border border-white/10 bg-[#0A0B0E] p-5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400">{kpi.label}</span>
                        <Icon className="h-4 w-4 text-[var(--empire-accent-light)]" />
                      </div>
                      <p className="mt-3 font-display text-3xl font-semibold text-white tabular-nums">
                        {loadingAnalytics && !analytics ? '—' : kpi.value.toLocaleString()}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Charts */}
              {analytics && <AdminCharts analytics={analytics} />}

              {/* Recent Activity */}
              <div className="rounded-2xl border border-white/10 bg-[#0A0B0E] p-6">
                <h3 className="font-display text-lg font-semibold text-white">
                  Recent Activity
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Live visitor traffic, authentication events, and content updates
                </p>

                <div className="mt-5 overflow-x-auto">
                  {!analytics || analytics.recentActivity.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-500">
                      No recorded events yet. Visit the public portfolio to generate live activity.
                    </p>
                  ) : (
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-white/10 text-slate-400">
                          <th className="pb-3 font-medium">Event</th>
                          <th className="pb-3 font-medium">Category</th>
                          <th className="pb-3 font-medium">Device</th>
                          <th className="pb-3 text-right font-medium">Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {analytics.recentActivity.map((ev) => (
                          <tr key={ev.id} className="hover:bg-white/[0.02]">
                            <td className="py-3 pr-4 text-slate-200">{ev.message}</td>
                            <td className="py-3 pr-4 capitalize text-slate-400">{ev.type}</td>
                            <td className="py-3 pr-4 text-slate-400">{ev.device || '—'}</td>
                            <td className="py-3 text-right text-slate-500 tabular-nums whitespace-nowrap">
                              {new Date(ev.timestamp).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 2. EDIT MY DETAILS */}
          {activeTab === 'details' && (
            <div className="mx-auto max-w-4xl rounded-2xl border border-white/10 bg-[#0A0B0E] p-6 sm:p-8">
              <h2 className="font-display text-xl font-semibold text-white">
                Edit Personal Details
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Updates automatically reflect across the public Hero and About Me sections after saving.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Name / Codename
                  </label>
                  <input
                    type="text"
                    value={draft.profile.name}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        profile: { ...draft.profile, name: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-white/15 bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-[var(--empire-accent-light)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Age
                  </label>
                  <input
                    type="text"
                    value={draft.profile.age}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        profile: { ...draft.profile, age: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-white/15 bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-[var(--empire-accent-light)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Location
                  </label>
                  <input
                    type="text"
                    value={draft.profile.location}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        profile: { ...draft.profile, location: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-white/15 bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-[var(--empire-accent-light)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    School
                  </label>
                  <input
                    type="text"
                    value={draft.profile.school}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        profile: { ...draft.profile, school: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-white/15 bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-[var(--empire-accent-light)] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Hobbies
                  </label>
                  <input
                    type="text"
                    value={draft.profile.hobbies}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        profile: { ...draft.profile, hobbies: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-white/15 bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-[var(--empire-accent-light)] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Website Tagline
                  </label>
                  <input
                    type="text"
                    value={draft.profile.tagline}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        profile: { ...draft.profile, tagline: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-white/15 bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-[var(--empire-accent-light)] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    About Me Description
                  </label>
                  <textarea
                    rows={3}
                    value={draft.profile.aboutDescription}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        profile: {
                          ...draft.profile,
                          aboutDescription: e.target.value,
                        },
                      })
                    }
                    className="w-full rounded-lg border border-white/15 bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-[var(--empire-accent-light)] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <AdminImageInput
                    label="Profile Photo (Optional)"
                    value={draft.profile.profilePhoto}
                    token={token}
                    onChange={(url) =>
                      setDraft({
                        ...draft,
                        profile: { ...draft.profile, profilePhoto: url },
                      })
                    }
                    placeholder="Upload photo or paste https:// image URL"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 3. MANAGE INTERESTS */}
          {activeTab === 'interests' && (
            <div className="mx-auto max-w-5xl flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-semibold text-white">
                    My Interests
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Add, edit, or remove interactive interest cards.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      interests: [
                        ...draft.interests,
                        {
                          id: `int-${Date.now().toString(36)}`,
                          title: 'New Interest',
                          subtitle: 'Focus · Discipline',
                          description: 'Describe this interest here.',
                          animationLabel: 'Kinetic Signal',
                          iconKey: 'sparkles',
                        },
                      ],
                    })
                  }
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:border-[var(--empire-accent-light)] cursor-pointer"
                >
                  <Plus className="h-4 w-4 text-[var(--empire-accent-light)]" />
                  <span>Add Interest</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {draft.interests.map((item, idx) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-white/10 bg-[#0A0B0E] p-5 flex flex-col gap-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[var(--empire-accent-light)]">
                        Interest {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            interests: draft.interests.filter((_, i) => i !== idx),
                          })
                        }
                        aria-label="Delete interest"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-950/40 hover:text-red-300 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Title</label>
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => {
                            const next = [...draft.interests];
                            next[idx] = { ...item, title: e.target.value };
                            setDraft({ ...draft, interests: next });
                          }}
                          className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-xs text-white focus:outline-none focus:border-[var(--empire-accent-light)]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Icon</label>
                        <select
                          value={item.iconKey}
                          onChange={(e) => {
                            const next = [...draft.interests];
                            next[idx] = {
                              ...item,
                              iconKey: e.target.value as InterestIconKey,
                            };
                            setDraft({ ...draft, interests: next });
                          }}
                          className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-xs text-white focus:outline-none focus:border-[var(--empire-accent-light)]"
                        >
                          <option value="film">Cinema / Anime</option>
                          <option value="gamepad">Gaming</option>
                          <option value="cpu">Technology</option>
                          <option value="sparkles">Creativity</option>
                          <option value="code">Coding</option>
                          <option value="compass">Exploration</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Subtitle</label>
                      <input
                        type="text"
                        value={item.subtitle}
                        onChange={(e) => {
                          const next = [...draft.interests];
                          next[idx] = { ...item, subtitle: e.target.value };
                          setDraft({ ...draft, interests: next });
                        }}
                        className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-xs text-white focus:outline-none focus:border-[var(--empire-accent-light)]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Description</label>
                      <textarea
                        rows={2}
                        value={item.description}
                        onChange={(e) => {
                          const next = [...draft.interests];
                          next[idx] = { ...item, description: e.target.value };
                          setDraft({ ...draft, interests: next });
                        }}
                        className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-xs text-white focus:outline-none focus:border-[var(--empire-accent-light)]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. ANIME GALLERY MANAGEMENT */}
          {activeTab === 'anime' && (
            <div className="mx-auto max-w-5xl flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-semibold text-white">
                    Anime World Gallery
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Upload new anime scenes, organize categories, or edit captions.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      animeWorld: [
                        ...draft.animeWorld,
                        {
                          id: `anime-${Date.now().toString(36)}`,
                          title: 'New Anime Frame',
                          category: 'citadel',
                          categoryLabel: 'Night Watch',
                          aspectNote: `Key Visual 0${draft.animeWorld.length + 1}`,
                          caption: 'Dark anime scene caption.',
                          imageSrc: '',
                        },
                      ],
                    })
                  }
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:border-[var(--empire-accent-light)] cursor-pointer"
                >
                  <Plus className="h-4 w-4 text-[var(--empire-accent-light)]" />
                  <span>Add Anime Scene</span>
                </button>
              </div>

              <div className="flex flex-col gap-5">
                {draft.animeWorld.map((scene, idx) => (
                  <div
                    key={scene.id}
                    className="rounded-2xl border border-white/10 bg-[#0A0B0E] p-5 flex flex-col gap-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[var(--empire-accent-light)]">
                        Scene {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            animeWorld: draft.animeWorld.filter((_, i) => i !== idx),
                          })
                        }
                        aria-label="Delete anime scene"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-950/40 hover:text-red-300 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Title</label>
                        <input
                          type="text"
                          value={scene.title}
                          onChange={(e) => {
                            const next = [...draft.animeWorld];
                            next[idx] = { ...scene, title: e.target.value };
                            setDraft({ ...draft, animeWorld: next });
                          }}
                          className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-xs text-white focus:outline-none focus:border-[var(--empire-accent-light)]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Category</label>
                        <select
                          value={scene.category}
                          onChange={(e) => {
                            const cat = e.target.value as AnimeCategory;
                            const labelMap: Record<AnimeCategory, string> = {
                              citadel: 'Night Watch',
                              metropolis: 'Noir City',
                              sanctum: 'Obsidian Hall',
                            };
                            const next = [...draft.animeWorld];
                            next[idx] = {
                              ...scene,
                              category: cat,
                              categoryLabel: labelMap[cat],
                            };
                            setDraft({ ...draft, animeWorld: next });
                          }}
                          className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-xs text-white focus:outline-none focus:border-[var(--empire-accent-light)]"
                        >
                          <option value="citadel">Night Watch</option>
                          <option value="metropolis">Noir City</option>
                          <option value="sanctum">Obsidian Hall</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Label</label>
                        <input
                          type="text"
                          value={scene.aspectNote}
                          onChange={(e) => {
                            const next = [...draft.animeWorld];
                            next[idx] = { ...scene, aspectNote: e.target.value };
                            setDraft({ ...draft, animeWorld: next });
                          }}
                          className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-xs text-white focus:outline-none focus:border-[var(--empire-accent-light)]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Caption</label>
                      <input
                        type="text"
                        value={scene.caption}
                        onChange={(e) => {
                          const next = [...draft.animeWorld];
                          next[idx] = { ...scene, caption: e.target.value };
                          setDraft({ ...draft, animeWorld: next });
                        }}
                        className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-xs text-white focus:outline-none focus:border-[var(--empire-accent-light)]"
                      />
                    </div>

                    <AdminImageInput
                      label="Artwork Image"
                      value={scene.imageSrc}
                      token={token}
                      onChange={(url) => {
                        const next = [...draft.animeWorld];
                        next[idx] = { ...scene, imageSrc: url };
                        setDraft({ ...draft, animeWorld: next });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. MY GALLERY MANAGEMENT */}
          {activeTab === 'gallery' && (
            <div className="mx-auto max-w-5xl flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-semibold text-white">
                    My Gallery Photos
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Upload new photos, adjust Bento grid span, or remove gallery items.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      gallery: [
                        ...draft.gallery,
                        {
                          id: `gal-${Date.now().toString(36)}`,
                          title: 'New Gallery Photo',
                          subtitle: 'Dark Luxury Archive',
                          aspectNote: `Frame 0${draft.gallery.length + 1}`,
                          caption: 'Gallery frame description.',
                          imageSrc: '',
                          spanClass: 'md:col-span-1',
                          variant: 'photo',
                        },
                      ],
                    })
                  }
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:border-[var(--empire-accent-light)] cursor-pointer"
                >
                  <Plus className="h-4 w-4 text-[var(--empire-accent-light)]" />
                  <span>Upload / Add Photo</span>
                </button>
              </div>

              <div className="flex flex-col gap-5">
                {draft.gallery.map((item, idx) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-white/10 bg-[#0A0B0E] p-5 flex flex-col gap-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[var(--empire-accent-light)]">
                        Gallery Item {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            gallery: draft.gallery.filter((_, i) => i !== idx),
                          })
                        }
                        aria-label="Delete gallery photo"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-950/40 hover:text-red-300 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Title</label>
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => {
                            const next = [...draft.gallery];
                            next[idx] = { ...item, title: e.target.value };
                            setDraft({ ...draft, gallery: next });
                          }}
                          className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-xs text-white focus:outline-none focus:border-[var(--empire-accent-light)]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Layout Width</label>
                        <select
                          value={item.spanClass}
                          onChange={(e) => {
                            const next = [...draft.gallery];
                            next[idx] = {
                              ...item,
                              spanClass: e.target.value as 'md:col-span-1' | 'md:col-span-2',
                            };
                            setDraft({ ...draft, gallery: next });
                          }}
                          className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-xs text-white focus:outline-none focus:border-[var(--empire-accent-light)]"
                        >
                          <option value="md:col-span-1">Standard (1 Column)</option>
                          <option value="md:col-span-2">Featured Wide (2 Columns)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Card Style</label>
                        <select
                          value={item.variant}
                          onChange={(e) => {
                            const next = [...draft.gallery];
                            next[idx] = {
                              ...item,
                              variant: e.target.value as 'photo' | 'crest' | 'monograph',
                            };
                            setDraft({ ...draft, gallery: next });
                          }}
                          className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-xs text-white focus:outline-none focus:border-[var(--empire-accent-light)]"
                        >
                          <option value="photo">Photograph</option>
                          <option value="crest">Geometric Crest</option>
                          <option value="monograph">Quote Plate</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Subtitle</label>
                        <input
                          type="text"
                          value={item.subtitle}
                          onChange={(e) => {
                            const next = [...draft.gallery];
                            next[idx] = { ...item, subtitle: e.target.value };
                            setDraft({ ...draft, gallery: next });
                          }}
                          className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-xs text-white focus:outline-none focus:border-[var(--empire-accent-light)]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Caption</label>
                        <input
                          type="text"
                          value={item.caption}
                          onChange={(e) => {
                            const next = [...draft.gallery];
                            next[idx] = { ...item, caption: e.target.value };
                            setDraft({ ...draft, gallery: next });
                          }}
                          className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-xs text-white focus:outline-none focus:border-[var(--empire-accent-light)]"
                        />
                      </div>
                    </div>

                    {item.variant === 'photo' && (
                      <AdminImageInput
                        label="Gallery Photo"
                        value={item.imageSrc}
                        token={token}
                        onChange={(url) => {
                          const next = [...draft.gallery];
                          next[idx] = { ...item, imageSrc: url };
                          setDraft({ ...draft, gallery: next });
                        }}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. THEME, BACKGROUND, SOCIAL LINKS & SECTIONS */}
          {activeTab === 'appearance' && (
            <div className="mx-auto max-w-4xl flex flex-col gap-6">
              {/* Theme & Glow */}
              <div className="rounded-2xl border border-white/10 bg-[#0A0B0E] p-6">
                <h2 className="font-display text-lg font-semibold text-white">
                  Website Theme & Atmosphere
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Switch your signature neon highlight palette, glow strength, and hero background.
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {(Object.keys(THEME_PALETTES) as AccentPreset[]).map((presetKey) => {
                    const p = THEME_PALETTES[presetKey];
                    const active = draft.theme.accentPreset === presetKey;
                    return (
                      <button
                        key={presetKey}
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            theme: { ...draft.theme, accentPreset: presetKey },
                          })
                        }
                        className={`flex items-center gap-2.5 rounded-xl border p-3 text-left text-xs font-medium transition-all cursor-pointer ${
                          active
                            ? 'border-white bg-white/10 text-white'
                            : 'border-white/10 bg-[#050507] text-slate-400 hover:text-white'
                        }`}
                      >
                        <span
                          style={{ backgroundColor: p.light }}
                          className="h-4 w-4 shrink-0 rounded-full"
                        />
                        <span className="truncate">{p.name}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Glow Intensity
                    </label>
                    <select
                      value={draft.theme.glowIntensity}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          theme: {
                            ...draft.theme,
                            glowIntensity: e.target.value as GlowIntensity,
                          },
                        })
                      }
                      className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-xs text-white focus:outline-none focus:border-[var(--empire-accent-light)]"
                    >
                      <option value="subtle">Subtle</option>
                      <option value="balanced">Balanced</option>
                      <option value="intense">Intense</option>
                    </select>
                  </div>

                  <div className="flex items-end">
                    <label className="flex w-full items-center justify-between rounded-lg border border-white/15 bg-[#050507] px-4 py-2 text-xs text-slate-200 cursor-pointer">
                      <span>Signal Grid &amp; Trace Backdrop</span>
                      <input
                        type="checkbox"
                        checked={draft.theme.smokeEnabled}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            theme: {
                              ...draft.theme,
                              smokeEnabled: e.target.checked,
                            },
                          })
                        }
                        className="h-4 w-4 accent-[#DC2626]"
                      />
                    </label>
                  </div>
                </div>

                <div className="mt-5">
                  <AdminImageInput
                    label="Hero Background Image"
                    value={draft.theme.backgroundImage}
                    token={token}
                    onChange={(url) =>
                      setDraft({
                        ...draft,
                        theme: { ...draft.theme, backgroundImage: url },
                      })
                    }
                  />
                  <div className="mt-3 flex flex-wrap gap-2">
                    {BACKGROUND_PRESETS.map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            theme: { ...draft.theme, backgroundImage: preset.url },
                          })
                        }
                        className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] text-slate-300 hover:border-white/30 hover:text-white cursor-pointer"
                      >
                        Use {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Social Media Links */}
              <div className="rounded-2xl border border-white/10 bg-[#0A0B0E] p-6">
                <h2 className="font-display text-lg font-semibold text-white">
                  Social Media & Contact Links
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Leave blank to keep placeholder mode, or enter your real URLs/handles.
                </p>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Instagram (@handle or URL)
                    </label>
                    <input
                      type="text"
                      value={draft.social.instagram}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          social: { ...draft.social, instagram: e.target.value },
                        })
                      }
                      placeholder="@username or https://..."
                      className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:border-[var(--empire-accent-light)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      WhatsApp (number or wa.me URL)
                    </label>
                    <input
                      type="text"
                      value={draft.social.whatsapp}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          social: { ...draft.social, whatsapp: e.target.value },
                        })
                      }
                      placeholder="https://wa.me/..."
                      className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:border-[var(--empire-accent-light)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={draft.social.email}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          social: { ...draft.social, email: e.target.value },
                        })
                      }
                      placeholder="name@example.com"
                      className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:border-[var(--empire-accent-light)] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Manage Website Sections */}
              <div className="rounded-2xl border border-white/10 bg-[#0A0B0E] p-6">
                <h2 className="font-display text-lg font-semibold text-white">
                  Website Sections Visibility
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Enable or hide sections on the public portfolio.
                </p>

                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {(
                    [
                      { key: 'about', label: 'Personal Profile' },
                      { key: 'aiChat', label: 'AI Chat' },
                      { key: 'interests', label: 'Personal Interests' },
                      { key: 'gallery', label: 'Visual Gallery' },
                      { key: 'animeWorld', label: 'Anime World' },
                      { key: 'contact', label: 'Contact Channels' },
                    ] as const
                  ).map((sec) => (
                    <label
                      key={sec.key}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-[#050507] px-4 py-3 text-xs text-slate-200 cursor-pointer"
                    >
                      <span>{sec.label}</span>
                      <input
                        type="checkbox"
                        checked={draft.sections[sec.key]}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            sections: {
                              ...draft.sections,
                              [sec.key]: e.target.checked,
                            },
                          })
                        }
                        className="h-4 w-4 accent-[#DC2626]"
                      />
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 7. SECURITY & PASSWORD MANAGEMENT */}
          {activeTab === 'security' && (
            <div className="mx-auto max-w-2xl rounded-xl border border-white/10 bg-[#0A0B0E] p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-red-500/30 bg-[#14080C] text-[var(--empire-accent-light)]">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-semibold text-white">
                      Security &amp; Password
                    </h2>
                    <p className="font-mono text-[11px] text-slate-400">
                      SIGNED IN AS <span className="text-white font-medium">{username}</span>
                    </p>
                  </div>
                </div>
                {authMode !== 'env' && (
                  <button
                    type="button"
                    onClick={() => setShowPasswords((prev) => !prev)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/10 bg-[#050507] px-3 py-1.5 font-mono text-[11px] text-slate-300 transition-colors hover:border-white/25 hover:text-white cursor-pointer"
                  >
                    {showPasswords ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    <span>{showPasswords ? 'Hide' : 'Show'}</span>
                  </button>
                )}
              </div>

              {authMode === 'env' ? (
                <div className="mt-6 flex flex-col gap-4 rounded-xl border border-amber-500/35 bg-amber-950/20 p-5 text-xs leading-relaxed text-amber-100">
                  <p className="font-semibold text-amber-200">
                    Password Managed by Environment Secret
                  </p>
                  <p className="text-slate-300">
                    Your admin login is currently locked to the{' '}
                    <code className="rounded bg-black/50 px-1.5 py-0.5 font-mono text-white">
                      ADMIN_PASSWORD
                    </code>{' '}
                    environment secret, which always takes precedence over local credentials.
                  </p>
                  <ol className="list-decimal space-y-1.5 pl-4 text-slate-300">
                    <li>
                      Open <strong>Settings &gt; Secrets</strong> (or <strong>Environment Variables</strong> in Vercel).
                    </li>
                    <li>
                      Update the value of{' '}
                      <code className="font-mono text-white">ADMIN_PASSWORD</code> (and optionally{' '}
                      <code className="font-mono text-white">ADMIN_USERNAME</code>).
                    </li>
                    <li>
                      Restart or redeploy the app, then sign in with your new password.
                    </li>
                  </ol>
                  <p className="text-[11px] text-slate-400">
                    Tip: If you remove <code className="font-mono text-slate-200">ADMIN_PASSWORD</code> from Secrets, this panel will automatically unlock direct in-app password updates.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleChangePassword} className="mt-6 flex flex-col gap-4">
                  <div>
                    <label
                      htmlFor="sec-current-pw"
                      className="block font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-1.5"
                    >
                      Current Password
                    </label>
                    <input
                      id="sec-current-pw"
                      type={showPasswords ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter your current password"
                      className="w-full rounded-lg border border-white/15 bg-[#050507] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-[var(--empire-accent-light)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="sec-new-pw"
                      className="block font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-1.5"
                    >
                      New Password
                    </label>
                    <input
                      id="sec-new-pw"
                      type={showPasswords ? 'text' : 'password'}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      className="w-full rounded-lg border border-white/15 bg-[#050507] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-[var(--empire-accent-light)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="sec-confirm-pw"
                      className="block font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-1.5"
                    >
                      Confirm New Password
                    </label>
                    <input
                      id="sec-confirm-pw"
                      type={showPasswords ? 'text' : 'password'}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full rounded-lg border border-white/15 bg-[#050507] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-[var(--empire-accent-light)] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-[11px] text-slate-400">
                    <span className={newPassword.length >= 8 ? 'text-emerald-400' : ''}>
                      {newPassword.length >= 8 ? '✓' : '·'} 8+ characters
                    </span>
                    <span
                      className={
                        newPassword && confirmPassword && newPassword === confirmPassword
                          ? 'text-emerald-400'
                          : ''
                      }
                    >
                      {newPassword && confirmPassword && newPassword === confirmPassword ? '✓' : '·'}{' '}
                      Passwords match
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={changingPassword}
                    style={{ backgroundColor: 'var(--empire-accent)' }}
                    className="mt-2 inline-flex min-h-[44px] w-fit items-center gap-2 rounded-lg px-5 py-2.5 font-mono text-xs uppercase tracking-wider font-semibold text-white transition-all hover:brightness-115 disabled:opacity-50 cursor-pointer"
                  >
                    <KeyRound className="h-4 w-4" />
                    <span>{changingPassword ? 'Updating...' : 'Update Password'}</span>
                  </button>
                </form>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
