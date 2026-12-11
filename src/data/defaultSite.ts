import type { SiteContent } from '../types/site';

export const DEFAULT_SITE: SiteContent = {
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
        'Neon reflections across rain-soaked pavement where silent stories unfold after midnight.',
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
        'Matte black silhouette inside a brutalist vault, sculpted by precision architectural lighting.',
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
  updatedAt: '',
};
