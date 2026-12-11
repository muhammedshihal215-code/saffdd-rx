import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  Calendar,
  Compass,
  GraduationCap,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Tv,
  User,
} from 'lucide-react';
import { TiltCard } from './TiltCard';
import type { InterestItemConfig, ProfileDetails, SocialLinksConfig } from '../types/site';

interface AboutSectionProps {
  profile: ProfileDetails;
  social: SocialLinksConfig;
  interests: InterestItemConfig[];
}

export function AboutSection({ profile, social, interests }: AboutSectionProps) {
  const [photoFailed, setPhotoFailed] = useState(false);

  const dossierItems = [
    {
      index: '01',
      label: 'CODENAME',
      value: profile.name,
      detail: 'Architect of a quiet digital domain built on precision, focus, and ambition.',
      icon: User,
    },
    {
      index: '02',
      label: 'AGE',
      value: profile.age,
      detail: 'Young vision, sharp discipline, and relentless curiosity ahead.',
      icon: Calendar,
    },
    {
      index: '03',
      label: 'LOCATION',
      value: profile.location,
      detail: `Rooted in ${profile.location} while reaching toward global horizons.`,
      icon: MapPin,
    },
    {
      index: '04',
      label: 'SCHOOL',
      value: profile.school,
      detail: 'Balancing academics, core principles, and creative technical growth.',
      icon: GraduationCap,
    },
    {
      index: '05',
      label: 'HOBBIES',
      value: profile.hobbies,
      detail: 'Inspired by dark storytelling, atmosphere, and iconic characters.',
      icon: Tv,
    },
    {
      index: '06',
      label: 'CORE INTERESTS',
      value:
        interests.length > 0
          ? interests.map((i) => i.title).slice(0, 3).join(' · ')
          : 'Anime · Gaming · Technology',
      detail: 'Merging technical precision, competitive strategy, and cyber visual design.',
      icon: Compass,
    },
  ];

  const socialButtons = [
    {
      id: 'instagram',
      label: 'Instagram',
      href: social.instagram || '#contact',
      external: Boolean(social.instagram),
      icon: Instagram,
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      href: social.whatsapp || '#contact',
      external: Boolean(social.whatsapp),
      icon: MessageCircle,
    },
    {
      id: 'email',
      label: 'Email',
      href: social.email ? `mailto:${social.email}` : '#contact',
      external: false,
      icon: Mail,
    },
  ];

  const hasPhoto = Boolean(profile.profilePhoto) && !photoFailed;

  const handleSocialClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    external: boolean
  ) => {
    if (!external && href.startsWith('#')) {
      e.preventDefault();
      const target = document.getElementById(href.slice(1));
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="about"
      className="relative z-20 mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32"
    >
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="mb-14 flex flex-col gap-5 border-b border-white/10 pb-8 md:flex-row md:items-end md:justify-between"
      >
        <div>
          <p className="font-mono text-xs tracking-[0.24em] text-[var(--empire-accent-light)]">
            01. PERSONAL PROFILE
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-wide text-white text-balance">
            Inside The Shadows
          </h2>
        </div>
        <p className="max-w-lg text-sm sm:text-base leading-relaxed text-slate-400">
          {profile.aboutDescription}
        </p>
      </motion.div>

      {/* Balanced 2-Column Cyber Dossier Architecture */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-stretch">
        {/* Left: Profile Photograph + Identity Plate + Social Channels */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5"
        >
          <TiltCard
            intensity={5}
            className="cyber-panel cyber-panel-hover cyber-reticle group flex h-full flex-col justify-between overflow-hidden rounded-xl"
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#060709] lg:flex-1 lg:min-h-[380px]">
              {hasPhoto ? (
                <img
                  src={profile.profilePhoto}
                  alt={`${profile.name} portrait`}
                  referrerPolicy="no-referrer"
                  onError={() => setPhotoFailed(true)}
                  className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              ) : (
                <div className="cyber-data-grid flex h-full w-full flex-col items-center justify-center bg-[#07080B] p-8 text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-xl border border-red-500/35 bg-[#12080A] font-display text-2xl font-bold text-[var(--empire-accent-light)]">
                    {profile.name.slice(0, 2)}
                  </div>
                  <p className="mt-4 font-display text-lg tracking-widest text-white">
                    {profile.name}
                  </p>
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

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/30 to-transparent" />

              <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-7">
                <p className="font-mono text-[11px] tracking-[0.22em] text-[var(--empire-accent-light)] uppercase">
                  {profile.location} · Age {profile.age}
                </p>
                <h3 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold tracking-wide text-white">
                  {profile.name}
                </h3>
                <p className="mt-2 font-mono text-[11px] tracking-[0.16em] text-slate-300">
                  {profile.tagline}
                </p>
              </div>
            </div>

            {/* Social Media Channels Bar */}
            <div className="border-t border-white/10 bg-[#07080A] p-5 sm:p-6">
              <p className="mb-3 font-mono text-[11px] tracking-[0.2em] text-slate-400 uppercase">
                Direct Social Links
              </p>
              <div className="grid grid-cols-3 gap-2.5">
                {socialButtons.map((btn) => {
                  const Icon = btn.icon;
                  return (
                    <a
                      key={btn.id}
                      href={btn.href}
                      target={btn.external ? '_blank' : undefined}
                      rel={btn.external ? 'noopener noreferrer' : undefined}
                      onClick={(e) => handleSocialClick(e, btn.href, btn.external)}
                      className="group/link flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-[#0D0E13] px-3 py-2 font-mono text-xs text-slate-200 transition-all hover:border-[var(--empire-accent)]/60 hover:bg-[#14090C] hover:text-white"
                    >
                      <Icon className="h-3.5 w-3.5 text-[var(--empire-accent-light)] shrink-0" />
                      <span className="truncate">{btn.label}</span>
                      {btn.external && (
                        <ArrowUpRight className="h-3 w-3 text-slate-500 group-hover/link:text-white shrink-0" />
                      )}
                    </a>
                  );
                })}
              </div>
            </div>
          </TiltCard>
        </motion.div>

        {/* Right: Structured Cyber Dossier Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
          {dossierItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <TiltCard className="cyber-panel cyber-panel-hover cyber-reticle h-full rounded-xl p-6 sm:p-7">
                  <div className="relative z-10 flex h-full flex-col justify-between gap-6">
                    <div className="flex items-start justify-between gap-4">
                      <span className="font-mono text-[11px] tracking-[0.2em] text-slate-400">
                        <span className="text-[var(--empire-accent-light)]">{item.index}</span>
                        {' · '}
                        {item.label}
                      </span>
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-500/25 bg-[#12080A] text-[var(--empire-accent-light)]">
                        <Icon className="h-4 w-4" />
                      </div>
                    </div>

                    <div>
                      <h3 className="font-display text-lg sm:text-xl font-semibold tracking-wide text-white text-balance">
                        {item.value}
                      </h3>
                      <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-slate-400">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
