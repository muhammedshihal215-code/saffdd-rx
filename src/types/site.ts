export type AccentPreset = 'cobalt' | 'crimson' | 'silver' | 'emerald';
export type GlowIntensity = 'subtle' | 'balanced' | 'intense';
export type InterestIconKey = 'film' | 'gamepad' | 'cpu' | 'sparkles' | 'code' | 'compass';
export type AnimeCategory = 'citadel' | 'metropolis' | 'sanctum';

export interface ProfileDetails {
  name: string;
  age: string;
  location: string;
  school: string;
  hobbies: string;
  profilePhoto: string;
  aboutDescription: string;
  tagline: string;
}

export interface InterestItemConfig {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  animationLabel: string;
  iconKey: InterestIconKey;
}

export interface AnimeSceneConfig {
  id: string;
  title: string;
  category: AnimeCategory;
  categoryLabel: string;
  aspectNote: string;
  caption: string;
  imageSrc: string;
}

export interface GalleryItemConfig {
  id: string;
  title: string;
  subtitle: string;
  aspectNote: string;
  caption: string;
  imageSrc: string;
  spanClass: 'md:col-span-1' | 'md:col-span-2';
  variant: 'photo' | 'crest' | 'monograph';
}

export interface ThemeConfig {
  accentPreset: AccentPreset;
  backgroundImage: string;
  smokeEnabled: boolean;
  glowIntensity: GlowIntensity;
}

export interface SocialLinksConfig {
  instagram: string;
  whatsapp: string;
  email: string;
}

export interface SectionVisibility {
  about: boolean;
  aiChat: boolean;
  interests: boolean;
  animeWorld: boolean;
  gallery: boolean;
  contact: boolean;
}

export interface SiteContent {
  profile: ProfileDetails;
  interests: InterestItemConfig[];
  animeWorld: AnimeSceneConfig[];
  gallery: GalleryItemConfig[];
  theme: ThemeConfig;
  social: SocialLinksConfig;
  sections: SectionVisibility;
  updatedAt: string;
}

export interface ChatMessageItem {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  error?: boolean;
}

export interface ChatSessionItem {
  id: string;
  title: string;
  mode: 'balanced' | 'strategic' | 'creative';
  messages: ChatMessageItem[];
  updatedAt: string;
}

export interface TimeSeriesPoint {
  label: string;
  visitors: number;
  pageViews: number;
}

export interface PageMetric {
  path: string;
  label: string;
  views: number;
}

export interface ActivityEvent {
  id: string;
  type: 'visit' | 'admin' | 'auth';
  message: string;
  device?: string;
  timestamp: string;
}

export interface AnalyticsSummary {
  totalVisitors: number;
  activeVisitors: number;
  totalPageViews: number;
  totalSessions: number;
  deviceCategories: {
    desktop: number;
    mobile: number;
    tablet: number;
  };
  dailySeries: TimeSeriesPoint[];
  weeklySeries: TimeSeriesPoint[];
  monthlySeries: TimeSeriesPoint[];
  topPages: PageMetric[];
  recentActivity: ActivityEvent[];
}

export interface AuthStatusResponse {
  mode: 'env' | 'claimed' | 'unclaimed';
  authenticated: boolean;
  username: string | null;
}
