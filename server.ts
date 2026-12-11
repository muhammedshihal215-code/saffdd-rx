import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import type {
  ActivityEvent,
  AnalyticsSummary,
  AnimeCategory,
  AnimeSceneConfig,
  AccentPreset,
  GalleryItemConfig,
  GlowIntensity,
  InterestIconKey,
  InterestItemConfig,
  SiteContent,
} from './src/types/site.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Signing secret stays strictly in server memory if not provided via environment
const SESSION_SIGNING_KEY =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const revokedTokenIds = new Set<string>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const aiChatAttempts = new Map<string, { count: number; resetAt: number }>();

interface AdminCredentialRecord {
  username: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

interface AnalyticsRecord {
  visitorIds: string[];
  sessions: Record<string, { visitorId: string; device: 'desktop' | 'mobile' | 'tablet'; lastSeen: number }>;
  totalPageViews: number;
  pageCounts: Record<string, number>;
  dailyCounts: Record<string, { visitors: string[]; pageViews: number }>;
  recentActivity: ActivityEvent[];
}

interface ServerStore {
  adminAuth: AdminCredentialRecord | null;
  site: SiteContent;
  analytics: AnalyticsRecord;
}

const DEFAULT_SITE_CONTENT: SiteContent = {
  profile: {
    name: 'SECRET AGENT',
    age: '14',
    location: 'Amminikkad',
    school: 'Akod Islamic Centre',
    hobbies: 'Watching Anime',
    profilePhoto: '/src/assets/images/profile_boy_agent_1796893876989.jpg',
    aboutDescription:
      'Every empire begins with discipline in silence. Built from Amminikkad with sharp focus on technology, visual craft, and timeless dark aesthetics.',
    tagline: 'SILENCE IS POWER. SHADOWS ARE MY KINGDOM.',
  },
  interests: [
    {
      id: 'anime',
      title: 'Anime Watching',
      subtitle: 'Story · Mood · Cinematography',
      description:
        'Drawn to atmospheric dark worlds, layered anti-heroes, unforgettable soundtracks, and hand-crafted frame-by-frame emotion.',
      animationLabel: 'Kinetic Cinema Reel',
      iconKey: 'film',
    },
    {
      id: 'gaming',
      title: 'Gaming',
      subtitle: 'Precision · Reflex · Strategy',
      description:
        'Thriving in competitive arenas and tactical worlds where sharp instincts, timing, and calm decision-making separate victory from defeat.',
      animationLabel: 'Tactical Radar Lock',
      iconKey: 'gamepad',
    },
    {
      id: 'tech',
      title: 'Technology',
      subtitle: 'Systems · Code · Future',
      description:
        'Exploring how modern software, sleek digital architecture, and next-generation tools shape tomorrow from the inside out.',
      animationLabel: 'Circuit Pulse Grid',
      iconKey: 'cpu',
    },
    {
      id: 'creativity',
      title: 'Exploring Creativity',
      subtitle: 'Design · Vision · Originality',
      description:
        'Turning quiet midnight ideas into bold visual experiments, refining aesthetics, and building experiences with signature presence.',
      animationLabel: 'Prismatic Light Orbit',
      iconKey: 'sparkles',
    },
  ],
  animeWorld: [
    {
      id: 'shadow-blade',
      title: 'Obsidian Watchtower',
      category: 'citadel',
      categoryLabel: 'Night Watch',
      aspectNote: 'Key Visual 01',
      caption:
        'High above a mist-veiled midnight city, watching every move beneath cold moonlight and drifting embers.',
      imageSrc: '/src/assets/images/anime_shadow_blade_1796806840281.jpg',
    },
    {
      id: 'rain-district',
      title: 'Midnight Rain District',
      category: 'metropolis',
      categoryLabel: 'Noir City',
      aspectNote: 'Key Visual 02',
      caption:
        'Sapphire reflections across rain-soaked pavement where silent stories unfold after midnight.',
      imageSrc: '/src/assets/images/anime_rain_district_1796806840732.jpg',
    },
    {
      id: 'obsidian-sanctum',
      title: 'Sanctum of Moonlight',
      category: 'sanctum',
      categoryLabel: 'Obsidian Hall',
      aspectNote: 'Key Visual 03',
      caption:
        'Monolithic stone pillars carved by silver rays of light, timeless calm before the next chapter.',
      imageSrc: '/src/assets/images/anime_obsidian_sanctum_1796806841010.jpg',
    },
  ],
  gallery: [
    {
      id: 'midnight-atelier',
      title: 'Midnight Grand Tourer',
      subtitle: 'Architectural Steel · Shadow Motion',
      aspectNote: 'Frame 01',
      caption:
        'Matte black silhouette inside a brutalist vault, sculpted by crisp electric-blue light reflections.',
      imageSrc: '/src/assets/images/gallery_midnight_atelier_1796806841055.jpg',
      spanClass: 'md:col-span-2',
      variant: 'photo',
    },
    {
      id: 'obsidian-chess',
      title: 'Obsidian Strategy',
      subtitle: 'Calculated Moves · Quiet Precision',
      aspectNote: 'Frame 02',
      caption:
        'Black marble and brushed silver pieces framed in drifting smoke—every move made two steps ahead.',
      imageSrc: '/src/assets/images/gallery_obsidian_chess_1796806841285.jpg',
      spanClass: 'md:col-span-1',
      variant: 'photo',
    },
    {
      id: 'dark-empire-crest',
      title: 'The Dark Empire Seal',
      subtitle: 'Geometric Emblem · Crimson & Obsidian',
      aspectNote: 'Plate 03',
      caption:
        'Minimalist geometric crest symbolizing discipline, silence, and focus from Amminikkad.',
      imageSrc: '',
      spanClass: 'md:col-span-1',
      variant: 'crest',
    },
    {
      id: 'silent-moves-monograph',
      title: 'Silence is Power. Shadows are my Kingdom.',
      subtitle: 'Personal Creed · Manifesto',
      aspectNote: 'Plate 04',
      caption:
        'Work quietly behind closed curtains, refine every skill, and let the final outcome command the room.',
      imageSrc: '',
      spanClass: 'md:col-span-2',
      variant: 'monograph',
    },
  ],
  theme: {
    accentPreset: 'crimson',
    backgroundImage: '/src/assets/images/hero_dark_empire_1796806839436.jpg',
    smokeEnabled: true,
    glowIntensity: 'balanced',
  },
  social: {
    instagram: '',
    whatsapp: '',
    email: '',
  },
  sections: {
    about: true,
    aiChat: true,
    interests: true,
    animeWorld: true,
    gallery: true,
    contact: true,
  },
  updatedAt: new Date().toISOString(),
};

const DEFAULT_ANALYTICS: AnalyticsRecord = {
  visitorIds: [],
  sessions: {},
  totalPageViews: 0,
  pageCounts: {},
  dailyCounts: {},
  recentActivity: [],
};

function loadStore(): ServerStore {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<ServerStore>;
      return {
        adminAuth: parsed.adminAuth ?? null,
        site: {
          ...DEFAULT_SITE_CONTENT,
          ...(parsed.site ?? {}),
          profile: { ...DEFAULT_SITE_CONTENT.profile, ...(parsed.site?.profile ?? {}) },
          theme: { ...DEFAULT_SITE_CONTENT.theme, ...(parsed.site?.theme ?? {}) },
          social: { ...DEFAULT_SITE_CONTENT.social, ...(parsed.site?.social ?? {}) },
          sections: { ...DEFAULT_SITE_CONTENT.sections, ...(parsed.site?.sections ?? {}) },
        },
        analytics: {
          ...DEFAULT_ANALYTICS,
          ...(parsed.analytics ?? {}),
        },
      };
    }
  } catch (err) {
    console.error('Failed to read store, initializing defaults:', err);
  }
  const initial: ServerStore = {
    adminAuth: null,
    site: structuredClone(DEFAULT_SITE_CONTENT),
    analytics: structuredClone(DEFAULT_ANALYTICS),
  };
  saveStore(initial);
  return initial;
}

function saveStore(nextStore: ServerStore): void {
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(nextStore, null, 2), 'utf-8');
  fs.renameSync(tmpPath, STORE_PATH);
}

let store = loadStore();

function getEnvAdminCreds(): { username: string; password: string } | null {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (!envPass || envPass === 'MY_ADMIN_PASSWORD') {
    return null;
  }
  const envUser = process.env.ADMIN_USERNAME?.trim() || 'admin';
  return { username: envUser, password: envPass };
}

function getAuthMode(): 'env' | 'claimed' | 'unclaimed' {
  if (getEnvAdminCreds()) return 'env';
  if (store.adminAuth) return 'claimed';
  return 'unclaimed';
}

function constantTimeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyScryptPassword(password: string, salt: string, storedHex: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(storedHex, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

interface TokenPayload {
  sub: string;
  jti: string;
  exp: number;
}

function issueSessionToken(username: string): string {
  const payload: TokenPayload = {
    sub: username,
    jti: crypto.randomUUID(),
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${signature}`;
}

function verifySessionToken(token: string | undefined): TokenPayload | null {
  if (!token || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, signature] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as TokenPayload;
    if (!parsed.sub || !parsed.jti || typeof parsed.exp !== 'number') return null;
    if (Date.now() > parsed.exp) return null;
    if (revokedTokenIds.has(parsed.jti)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return undefined;
  return header.slice(7).trim();
}

interface AuthedRequest extends Request {
  adminUser?: string;
  tokenPayload?: TokenPayload;
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Unauthorized. Please sign in to the Admin Portal.' });
    return;
  }
  req.adminUser = payload.sub;
  req.tokenPayload = payload;
  next();
}

function sanitizeImageUrl(value: unknown, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/src/assets/images/') || trimmed.startsWith('/uploads/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return fallback;
  }
  return fallback;
}

function sanitizeSocialValue(value: unknown, kind: 'instagram' | 'whatsapp' | 'email'): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim().slice(0, 200);
  if (!trimmed) return '';
  if (kind === 'email') {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) ? trimmed : '';
  }
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.toString();
      }
    } catch {
      return '';
    }
  }
  if (kind === 'instagram') {
    const handle = trimmed.replace(/^@/, '');
    if (/^[a-zA-Z0-9._]{1,40}$/.test(handle)) {
      return `https://instagram.com/${handle}`;
    }
    return '';
  }
  if (kind === 'whatsapp') {
    const digits = trimmed.replace(/[^\d]/g, '');
    if (digits.length >= 7 && digits.length <= 16) {
      return `https://wa.me/${digits}`;
    }
    return '';
  }
  return '';
}

function detectDeviceCategory(uaHeader: string | undefined): 'desktop' | 'mobile' | 'tablet' {
  const ua = (uaHeader || '').toLowerCase();
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/.test(ua)) {
    return 'tablet';
  }
  if (/mobi|iphone|ipod|android.*mobile|windows phone|blackberry/.test(ua)) {
    return 'mobile';
  }
  return 'desktop';
}

function recordActivity(event: Omit<ActivityEvent, 'id' | 'timestamp'>): void {
  const entry: ActivityEvent = {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    ...event,
  };
  store.analytics.recentActivity.unshift(entry);
  if (store.analytics.recentActivity.length > 40) {
    store.analytics.recentActivity = store.analytics.recentActivity.slice(0, 40);
  }
}

function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function buildAnalyticsSummary(): AnalyticsSummary {
  const now = Date.now();
  const fiveMinutesAgo = now - 5 * 60 * 1000;

  let activeVisitors = 0;
  const deviceCategories = { desktop: 0, mobile: 0, tablet: 0 };
  const sessionList = Object.values(store.analytics.sessions);

  for (const s of sessionList) {
    if (s.lastSeen >= fiveMinutesAgo) {
      activeVisitors += 1;
    }
    deviceCategories[s.device] += 1;
  }

  // Last 7 days daily series
  const dailySeries = [];
  for (let i = 6; i >= 0; i -= 1) {
    const dt = new Date(now - i * 86400000);
    const key = formatDateKey(dt);
    const bucket = store.analytics.dailyCounts[key];
    dailySeries.push({
      label: dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      visitors: bucket ? bucket.visitors.length : 0,
      pageViews: bucket ? bucket.pageViews : 0,
    });
  }

  // Last 4 weeks series (aggregating daily buckets)
  const weeklySeries = [];
  for (let w = 3; w >= 0; w -= 1) {
    const visitorSet = new Set<string>();
    let views = 0;
    for (let d = 0; d < 7; d += 1) {
      const dt = new Date(now - (w * 7 + d) * 86400000);
      const key = formatDateKey(dt);
      const bucket = store.analytics.dailyCounts[key];
      if (bucket) {
        views += bucket.pageViews;
        for (const vid of bucket.visitors) visitorSet.add(vid);
      }
    }
    weeklySeries.push({
      label: w === 0 ? 'This Week' : `${w}w Ago`,
      visitors: visitorSet.size,
      pageViews: views,
    });
  }

  // Last 6 months series
  const monthlySeries = [];
  const today = new Date(now);
  for (let m = 5; m >= 0; m -= 1) {
    const targetMonth = new Date(today.getFullYear(), today.getMonth() - m, 1);
    const ymPrefix = `${targetMonth.getFullYear()}-${String(targetMonth.getMonth() + 1).padStart(2, '0')}`;
    const visitorSet = new Set<string>();
    let views = 0;
    for (const [dateKey, bucket] of Object.entries(store.analytics.dailyCounts)) {
      if (dateKey.startsWith(ymPrefix)) {
        views += bucket.pageViews;
        for (const vid of bucket.visitors) visitorSet.add(vid);
      }
    }
    monthlySeries.push({
      label: targetMonth.toLocaleDateString('en-US', { month: 'short' }),
      visitors: visitorSet.size,
      pageViews: views,
    });
  }

  const PAGE_LABELS: Record<string, string> = {
    '/': 'Hero Showcase',
    '/#about': 'Personal Profile',
    '/#ai-chat': 'AI Chat',
    '/#interests': 'Interests & Hobbies',
    '/#anime-world': 'Anime World',
    '/#gallery': 'Visual Gallery',
    '/#contact': 'Contact Gateways',
    '/admin': 'Admin Portal',
  };

  const topPages = Object.entries(store.analytics.pageCounts)
    .map(([p, views]) => ({
      path: p,
      label: PAGE_LABELS[p] || p,
      views,
    }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 7);

  return {
    totalVisitors: store.analytics.visitorIds.length,
    activeVisitors,
    totalPageViews: store.analytics.totalPageViews,
    totalSessions: sessionList.length,
    deviceCategories,
    dailySeries,
    weeklySeries,
    monthlySeries,
    topPages,
    recentActivity: store.analytics.recentActivity.slice(0, 15),
  };
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = loginAttempts.get(ip);
  if (!record || now > record.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  if (record.count >= 15) {
    return false;
  }
  record.count += 1;
  return true;
}

function checkAiRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = aiChatAttempts.get(ip);
  if (!record || now > record.resetAt) {
    aiChatAttempts.set(ip, { count: 1, resetAt: now + 5 * 60 * 1000 });
    return true;
  }
  if (record.count >= 35) {
    return false;
  }
  record.count += 1;
  return true;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const app = express();
app.set('trust proxy', true);
app.use(express.json({ limit: '8mb' }));

// Security headers for uploaded files
app.get('/uploads/:filename', (req: Request, res: Response) => {
  const filename = req.params.filename;
  if (!/^[a-f0-9-]+\.(png|jpg|jpeg|webp)$/i.test(filename)) {
    res.status(400).json({ error: 'Invalid file name.' });
    return;
  }
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
    res.status(404).json({ error: 'File not found.' });
    return;
  }
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.sendFile(resolved);
});

// Public site payload
app.get('/api/public/site', (_req: Request, res: Response) => {
  res.json(store.site);
});

// Public analytics tracking endpoint
app.post('/api/analytics/track', (req: Request, res: Response) => {
  const body = req.body as {
    visitorId?: unknown;
    sessionId?: unknown;
    pagePath?: unknown;
    eventType?: unknown;
  };

  const visitorId =
    typeof body.visitorId === 'string' && /^[a-zA-Z0-9_-]{8,64}$/.test(body.visitorId)
      ? body.visitorId
      : crypto.randomUUID();

  const sessionId =
    typeof body.sessionId === 'string' && /^[a-zA-Z0-9_-]{8,64}$/.test(body.sessionId)
      ? body.sessionId
      : crypto.randomUUID();

  const rawPath = typeof body.pagePath === 'string' ? body.pagePath.trim().slice(0, 80) : '/';
  const pagePath = rawPath.startsWith('/') ? rawPath : '/';

  const device = detectDeviceCategory(req.headers['user-agent']);
  const now = Date.now();
  const dateKey = formatDateKey(new Date(now));

  if (!store.analytics.visitorIds.includes(visitorId)) {
    store.analytics.visitorIds.push(visitorId);
  }

  const isNewSession = !store.analytics.sessions[sessionId];
  store.analytics.sessions[sessionId] = {
    visitorId,
    device,
    lastSeen: now,
  };

  if (body.eventType !== 'heartbeat') {
    store.analytics.totalPageViews += 1;
    store.analytics.pageCounts[pagePath] = (store.analytics.pageCounts[pagePath] || 0) + 1;

    if (!store.analytics.dailyCounts[dateKey]) {
      store.analytics.dailyCounts[dateKey] = { visitors: [], pageViews: 0 };
    }
    store.analytics.dailyCounts[dateKey].pageViews += 1;
    if (!store.analytics.dailyCounts[dateKey].visitors.includes(visitorId)) {
      store.analytics.dailyCounts[dateKey].visitors.push(visitorId);
    }

    if (isNewSession || pagePath === '/') {
      recordActivity({
        type: 'visit',
        message: `Visitor viewed ${pagePath}`,
        device: device.charAt(0).toUpperCase() + device.slice(1),
      });
    }
  }

  saveStore(store);
  res.json({ ok: true });
});

// Auth Status
app.get('/api/auth/status', (req: Request, res: Response) => {
  const mode = getAuthMode();
  const token = extractBearerToken(req);
  const payload = verifySessionToken(token);
  res.json({
    mode,
    authenticated: Boolean(payload),
    username: payload ? payload.sub : null,
  });
});

// One-time Admin Setup (only active when no env password AND no claimed credential exists)
app.post('/api/auth/setup', (req: Request, res: Response) => {
  const ip = req.ip || 'unknown';
  if (!checkRateLimit(ip)) {
    res.status(429).json({ error: 'Too many attempts. Please wait a few minutes.' });
    return;
  }

  if (getAuthMode() !== 'unclaimed') {
    res.status(403).json({ error: 'Admin account has already been configured.' });
    return;
  }

  const body = req.body as { username?: unknown; password?: unknown };
  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!/^[a-zA-Z0-9._ -]{3,32}$/.test(username)) {
    res.status(400).json({
      error: 'Username must be 3–32 characters (letters, numbers, spaces, dot, underscore, or hyphen).',
    });
    return;
  }

  if (password.length < 8 || password.length > 128) {
    res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
    return;
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(password, salt);

  store.adminAuth = {
    username,
    salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  recordActivity({
    type: 'auth',
    message: `Admin credentials claimed for ${username}`,
  });

  saveStore(store);

  const token = issueSessionToken(username);
  res.status(201).json({ token, username });
});

// Admin Login
app.post('/api/auth/login', (req: Request, res: Response) => {
  const ip = req.ip || 'unknown';
  if (!checkRateLimit(ip)) {
    res.status(429).json({ error: 'Too many login attempts. Please wait 15 minutes.' });
    return;
  }

  const mode = getAuthMode();
  if (mode === 'unclaimed') {
    res.status(409).json({ error: 'Admin account not yet configured. Complete setup first.' });
    return;
  }

  const body = req.body as { username?: unknown; password?: unknown };
  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!username || !password) {
    res.status(400).json({ error: 'Username and password are required.' });
    return;
  }

  let valid = false;
  let resolvedUsername = username;

  const envCreds = getEnvAdminCreds();
  if (envCreds) {
    const userMatch = constantTimeStringEqual(username, envCreds.username);
    const passMatch = constantTimeStringEqual(password, envCreds.password);
    valid = userMatch && passMatch;
    resolvedUsername = envCreds.username;
  } else if (store.adminAuth) {
    const userMatch = constantTimeStringEqual(username, store.adminAuth.username);
    const passMatch = verifyScryptPassword(
      password,
      store.adminAuth.salt,
      store.adminAuth.passwordHash
    );
    valid = userMatch && passMatch;
    resolvedUsername = store.adminAuth.username;
  }

  if (!valid) {
    res.status(401).json({ error: 'Invalid username or password.' });
    return;
  }

  recordActivity({
    type: 'auth',
    message: `Admin signed in (${resolvedUsername})`,
  });
  saveStore(store);

  const token = issueSessionToken(resolvedUsername);
  res.json({ token, username: resolvedUsername });
});

// Admin Logout
app.post('/api/auth/logout', requireAdmin, (req: AuthedRequest, res: Response) => {
  if (req.tokenPayload) {
    revokedTokenIds.add(req.tokenPayload.jti);
  }
  recordActivity({
    type: 'auth',
    message: `Admin signed out (${req.adminUser || 'admin'})`,
  });
  saveStore(store);
  res.json({ ok: true });
});

// Protected Admin Password Change
app.post('/api/admin/change-password', requireAdmin, (req: AuthedRequest, res: Response) => {
  const ip = req.ip || 'unknown';
  if (!checkRateLimit(ip)) {
    res.status(429).json({ error: 'Too many password attempts. Please wait 15 minutes.' });
    return;
  }

  const mode = getAuthMode();
  if (mode === 'env') {
    res.status(400).json({
      error:
        'Admin credentials are currently managed via environment variables (ADMIN_PASSWORD). Update the secret in Settings -> Secrets to change the password.',
    });
    return;
  }

  if (!store.adminAuth) {
    res.status(400).json({ error: 'No local admin credential record found.' });
    return;
  }

  const body = req.body as {
    currentPassword?: unknown;
    newPassword?: unknown;
    confirmPassword?: unknown;
  };

  const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
  const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
  const confirmPassword = typeof body.confirmPassword === 'string' ? body.confirmPassword : '';

  if (!currentPassword || !newPassword || !confirmPassword) {
    res.status(400).json({ error: 'All password fields are required.' });
    return;
  }

  if (newPassword !== confirmPassword) {
    res.status(400).json({ error: 'New password and confirmation do not match.' });
    return;
  }

  if (newPassword.length < 8 || newPassword.length > 128) {
    res.status(400).json({ error: 'New password must be between 8 and 128 characters.' });
    return;
  }

  if (currentPassword === newPassword) {
    res.status(400).json({ error: 'New password must be different from your current password.' });
    return;
  }

  const validCurrent = verifyScryptPassword(
    currentPassword,
    store.adminAuth.salt,
    store.adminAuth.passwordHash
  );

  if (!validCurrent) {
    res.status(403).json({ error: 'Current password is incorrect.' });
    return;
  }

  const nextSalt = crypto.randomBytes(16).toString('hex');
  const nextHash = hashPassword(newPassword, nextSalt);

  store.adminAuth = {
    ...store.adminAuth,
    salt: nextSalt,
    passwordHash: nextHash,
  };

  if (req.tokenPayload) {
    revokedTokenIds.add(req.tokenPayload.jti);
  }

  recordActivity({
    type: 'auth',
    message: `Admin password rotated (${store.adminAuth.username})`,
  });
  saveStore(store);

  const nextToken = issueSessionToken(store.adminAuth.username);
  res.json({
    token: nextToken,
    username: store.adminAuth.username,
    message: 'Password updated securely.',
  });
});

// Real Gemini AI Chat (Streaming SSE)
app.post('/api/ai/chat', async (req: Request, res: Response) => {
  const ip = req.ip || 'unknown';
  if (!checkAiRateLimit(ip)) {
    res.status(429).json({ error: 'Rate limit exceeded. Please wait a moment before sending more messages.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        'AI service is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets to enable live AI chat.',
    });
    return;
  }

  const body = req.body as {
    messages?: unknown;
    mode?: unknown;
  };

  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    res.status(400).json({ error: 'At least one message is required.' });
    return;
  }

  const sanitizedMessages: Array<{ role: 'user' | 'model'; text: string }> = [];
  for (const item of body.messages.slice(-24)) {
    if (!item || typeof item !== 'object') continue;
    const msg = item as { role?: unknown; text?: unknown };
    if (msg.role !== 'user' && msg.role !== 'model') continue;
    if (typeof msg.text !== 'string') continue;
    const cleaned = msg.text.trim().slice(0, 4000);
    if (!cleaned) continue;
    sanitizedMessages.push({ role: msg.role, text: cleaned });
  }

  if (sanitizedMessages.length === 0 || sanitizedMessages[sanitizedMessages.length - 1].role !== 'user') {
    res.status(400).json({ error: 'The latest message must be from the user.' });
    return;
  }

  const mode =
    body.mode === 'strategic' || body.mode === 'creative' ? body.mode : 'balanced';

  const profile = store.site.profile;
  const interestSummary = store.site.interests
    .map((i) => `${i.title} (${i.subtitle})`)
    .join(', ');

  const modeDirective =
    mode === 'strategic'
      ? 'Respond with structured tactical precision, sharp reasoning, and step-by-step clarity.'
      : mode === 'creative'
      ? 'Respond with atmospheric, imaginative clarity, vivid creative direction, and bold originality.'
      : 'Respond clearly, concisely, and helpfully with balanced depth.';

  const systemInstruction = [
    `You are the intelligent AI companion inside the "${profile.name}" digital portfolio (${profile.tagline}).`,
    `Owner profile context: Name/Codename: ${profile.name}, Age: ${profile.age}, Location: ${profile.location}, School: ${profile.school}, Hobbies: ${profile.hobbies}.`,
    `Interests: ${interestSummary || 'Anime, Gaming, Technology, Creativity'}.`,
    `About: ${profile.aboutDescription}`,
    modeDirective,
    'Be genuinely helpful across technology, software, anime recommendations, gaming strategy, creative ideas, and general questions. Keep formatting clean (short paragraphs, concise bullet lists, or code blocks when useful). Never invent fake personal facts not provided above.',
  ].join('\n');

  const history = sanitizedMessages.slice(0, -1).map((m) => ({
    role: m.role,
    parts: [{ text: m.text }],
  }));
  const latestUserText = sanitizedMessages[sanitizedMessages.length - 1].text;

  try {
    const chat = ai.chats.create({
      model: 'gemini-4-hydrogen',
      history,
      config: {
        systemInstruction,
        thinkingConfig: {
          thinkingLevel: mode === 'strategic' ? ThinkingLevel.MEDIUM : ThinkingLevel.LOW,
        },
      },
    });

    const streamResponse = await chat.sendMessageStream({
      message: latestUserText,
    });

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    for await (const chunk of streamResponse) {
      const text = chunk.text;
      if (text) {
        res.write(`data: ${JSON.stringify({ text })}\n\n`);
      }
    }

    const device = detectDeviceCategory(req.headers['user-agent']);
    recordActivity({
      type: 'visit',
      message: 'Visitor used AI Chat',
      device: device.charAt(0).toUpperCase() + device.slice(1),
    });
    saveStore(store);

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Upstream AI service encountered an unexpected error.';
    console.error('Gemini AI Chat error:', err);

    if (!res.headersSent) {
      const lower = message.toLowerCase();
      const status =
        lower.includes('429') || lower.includes('resource_exhausted')
          ? 429
          : lower.includes('api_key_invalid') || lower.includes('permission_denied')
          ? 403
          : 500;
      res.status(status).json({ error: message });
      return;
    }

    res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
    res.end();
  }
});

// Protected Admin Analytics
app.get('/api/admin/analytics', requireAdmin, (_req: AuthedRequest, res: Response) => {
  res.json(buildAnalyticsSummary());
});

// Protected Admin Content Fetch
app.get('/api/admin/content', requireAdmin, (_req: AuthedRequest, res: Response) => {
  res.json(store.site);
});

// Protected Image Upload (Base64 PNG/JPEG/WEBP validated by magic bytes)
app.post('/api/admin/upload', requireAdmin, (req: AuthedRequest, res: Response) => {
  const body = req.body as { dataUrl?: unknown; label?: unknown };
  if (typeof body.dataUrl !== 'string') {
    res.status(400).json({ error: 'Image payload is required.' });
    return;
  }

  const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(body.dataUrl);
  if (!match) {
    res.status(400).json({ error: 'Only PNG, JPEG, or WEBP images are supported.' });
    return;
  }

  const mime = match[1];
  const base64Data = match[2];
  const buffer = Buffer.from(base64Data, 'base64');

  if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
    res.status(400).json({ error: 'Image file must be under 5 MB.' });
    return;
  }

  // Magic-byte verification
  const isPng =
    buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isWebp =
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';

  if (
    (mime === 'image/png' && !isPng) ||
    (mime === 'image/jpeg' && !isJpeg) ||
    (mime === 'image/webp' && !isWebp)
  ) {
    res.status(400).json({ error: 'Image file header does not match declared format.' });
    return;
  }

  const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
  const filename = `${crypto.randomUUID()}.${ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, filename);

  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(400).json({ error: 'Invalid storage path.' });
    return;
  }

  fs.writeFileSync(targetPath, buffer);
  const url = `/uploads/${filename}`;

  recordActivity({
    type: 'admin',
    message: `Uploaded media asset (${typeof body.label === 'string' && body.label ? body.label.slice(0, 40) : ext.toUpperCase()})`,
  });
  saveStore(store);

  res.status(201).json({ url });
});

// Protected Content Update
app.put('/api/admin/content', requireAdmin, (req: AuthedRequest, res: Response) => {
  const incoming = req.body as Partial<SiteContent>;
  if (!incoming || typeof incoming !== 'object') {
    res.status(400).json({ error: 'Invalid site payload.' });
    return;
  }

  const nextSite: SiteContent = structuredClone(store.site);

  if (incoming.profile && typeof incoming.profile === 'object') {
    const p = incoming.profile;
    if (typeof p.name === 'string' && p.name.trim()) nextSite.profile.name = p.name.trim().slice(0, 60);
    if (typeof p.age === 'string' && p.age.trim()) nextSite.profile.age = p.age.trim().slice(0, 12);
    if (typeof p.location === 'string' && p.location.trim())
      nextSite.profile.location = p.location.trim().slice(0, 80);
    if (typeof p.school === 'string' && p.school.trim())
      nextSite.profile.school = p.school.trim().slice(0, 100);
    if (typeof p.hobbies === 'string' && p.hobbies.trim())
      nextSite.profile.hobbies = p.hobbies.trim().slice(0, 100);
    if (typeof p.aboutDescription === 'string')
      nextSite.profile.aboutDescription = p.aboutDescription.trim().slice(0, 400);
    if (typeof p.tagline === 'string' && p.tagline.trim())
      nextSite.profile.tagline = p.tagline.trim().slice(0, 100);
    if (typeof p.profilePhoto === 'string')
      nextSite.profile.profilePhoto = sanitizeImageUrl(p.profilePhoto);
  }

  if (Array.isArray(incoming.interests)) {
    const allowedIcons = new Set<InterestIconKey>([
      'film',
      'gamepad',
      'cpu',
      'sparkles',
      'code',
      'compass',
    ]);
    const sanitizedInterests: InterestItemConfig[] = [];
    for (const item of incoming.interests.slice(0, 12)) {
      if (!item || typeof item !== 'object') continue;
      if (typeof item.title !== 'string' || !item.title.trim()) continue;
      sanitizedInterests.push({
        id:
          typeof item.id === 'string' && item.id.trim()
            ? item.id.trim().slice(0, 40)
            : crypto.randomUUID().slice(0, 8),
        title: item.title.trim().slice(0, 60),
        subtitle: typeof item.subtitle === 'string' ? item.subtitle.trim().slice(0, 80) : '',
        description:
          typeof item.description === 'string' ? item.description.trim().slice(0, 320) : '',
        animationLabel:
          typeof item.animationLabel === 'string' && item.animationLabel.trim()
            ? item.animationLabel.trim().slice(0, 50)
            : 'Custom Signal',
        iconKey: allowedIcons.has(item.iconKey) ? item.iconKey : 'sparkles',
      });
    }
    nextSite.interests = sanitizedInterests;
  }

  if (Array.isArray(incoming.animeWorld)) {
    const allowedCategories = new Set<AnimeCategory>(['citadel', 'metropolis', 'sanctum']);
    const CATEGORY_LABELS: Record<AnimeCategory, string> = {
      citadel: 'Night Watch',
      metropolis: 'Noir City',
      sanctum: 'Obsidian Hall',
    };
    const sanitizedAnime: AnimeSceneConfig[] = [];
    for (const scene of incoming.animeWorld.slice(0, 24)) {
      if (!scene || typeof scene !== 'object') continue;
      if (typeof scene.title !== 'string' || !scene.title.trim()) continue;
      const cat = allowedCategories.has(scene.category) ? scene.category : 'citadel';
      sanitizedAnime.push({
        id:
          typeof scene.id === 'string' && scene.id.trim()
            ? scene.id.trim().slice(0, 40)
            : crypto.randomUUID().slice(0, 8),
        title: scene.title.trim().slice(0, 80),
        category: cat,
        categoryLabel:
          typeof scene.categoryLabel === 'string' && scene.categoryLabel.trim()
            ? scene.categoryLabel.trim().slice(0, 40)
            : CATEGORY_LABELS[cat],
        aspectNote:
          typeof scene.aspectNote === 'string' ? scene.aspectNote.trim().slice(0, 40) : 'Key Visual',
        caption: typeof scene.caption === 'string' ? scene.caption.trim().slice(0, 280) : '',
        imageSrc: sanitizeImageUrl(scene.imageSrc),
      });
    }
    nextSite.animeWorld = sanitizedAnime;
  }

  if (Array.isArray(incoming.gallery)) {
    const sanitizedGallery: GalleryItemConfig[] = [];
    for (const item of incoming.gallery.slice(0, 30)) {
      if (!item || typeof item !== 'object') continue;
      if (typeof item.title !== 'string' || !item.title.trim()) continue;
      const variant =
        item.variant === 'crest' || item.variant === 'monograph' ? item.variant : 'photo';
      const spanClass = item.spanClass === 'md:col-span-2' ? 'md:col-span-2' : 'md:col-span-1';
      sanitizedGallery.push({
        id:
          typeof item.id === 'string' && item.id.trim()
            ? item.id.trim().slice(0, 40)
            : crypto.randomUUID().slice(0, 8),
        title: item.title.trim().slice(0, 80),
        subtitle: typeof item.subtitle === 'string' ? item.subtitle.trim().slice(0, 80) : '',
        aspectNote:
          typeof item.aspectNote === 'string' ? item.aspectNote.trim().slice(0, 40) : 'Frame',
        caption: typeof item.caption === 'string' ? item.caption.trim().slice(0, 280) : '',
        imageSrc: sanitizeImageUrl(item.imageSrc),
        spanClass,
        variant,
      });
    }
    nextSite.gallery = sanitizedGallery;
  }

  if (incoming.theme && typeof incoming.theme === 'object') {
    const allowedPresets = new Set<AccentPreset>(['cobalt', 'crimson', 'silver', 'emerald']);
    const allowedGlow = new Set<GlowIntensity>(['subtle', 'balanced', 'intense']);
    if (allowedPresets.has(incoming.theme.accentPreset)) {
      nextSite.theme.accentPreset = incoming.theme.accentPreset;
    }
    if (allowedGlow.has(incoming.theme.glowIntensity)) {
      nextSite.theme.glowIntensity = incoming.theme.glowIntensity;
    }
    if (typeof incoming.theme.smokeEnabled === 'boolean') {
      nextSite.theme.smokeEnabled = incoming.theme.smokeEnabled;
    }
    if (typeof incoming.theme.backgroundImage === 'string') {
      const cleaned = sanitizeImageUrl(incoming.theme.backgroundImage);
      nextSite.theme.backgroundImage =
        cleaned || DEFAULT_SITE_CONTENT.theme.backgroundImage;
    }
  }

  if (incoming.social && typeof incoming.social === 'object') {
    nextSite.social = {
      instagram: sanitizeSocialValue(incoming.social.instagram, 'instagram'),
      whatsapp: sanitizeSocialValue(incoming.social.whatsapp, 'whatsapp'),
      email: sanitizeSocialValue(incoming.social.email, 'email'),
    };
  }

  if (incoming.sections && typeof incoming.sections === 'object') {
    const s = incoming.sections;
    nextSite.sections = {
      about: typeof s.about === 'boolean' ? s.about : nextSite.sections.about,
      aiChat: typeof s.aiChat === 'boolean' ? s.aiChat : nextSite.sections.aiChat,
      interests: typeof s.interests === 'boolean' ? s.interests : nextSite.sections.interests,
      animeWorld: typeof s.animeWorld === 'boolean' ? s.animeWorld : nextSite.sections.animeWorld,
      gallery: typeof s.gallery === 'boolean' ? s.gallery : nextSite.sections.gallery,
      contact: typeof s.contact === 'boolean' ? s.contact : nextSite.sections.contact,
    };
  }

  nextSite.updatedAt = new Date().toISOString();
  store.site = nextSite;

  recordActivity({
    type: 'admin',
    message: `Updated public site configuration (${req.adminUser || 'admin'})`,
  });

  saveStore(store);
  res.json(store.site);
});

async function startServer(): Promise<void> {
  if (!IS_PROD) {
    const viteModule = await import('vite');
    const vite = await viteModule.createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response, next: NextFunction) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
        next();
        return;
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
