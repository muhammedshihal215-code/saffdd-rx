import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Info, Instagram, Mail, MessageCircle, X } from 'lucide-react';
import type { SocialLinksConfig } from '../types/site';

type ChannelKey = 'instagram' | 'whatsapp' | 'email';

interface ChannelInfo {
  id: ChannelKey;
  label: string;
  href: string;
  hasLiveLink: boolean;
  actionText: string;
  placeholderNote: string;
  icon: typeof Instagram;
}

interface ContactSectionProps {
  social: SocialLinksConfig;
  ownerName: string;
}

export function ContactSection({ social, ownerName }: ContactSectionProps) {
  const [selectedChannel, setSelectedChannel] = useState<ChannelInfo | null>(null);

  const channels: ChannelInfo[] = [
    {
      id: 'instagram',
      label: 'Instagram',
      href: social.instagram || '#contact-instagram',
      hasLiveLink: Boolean(social.instagram),
      actionText: social.instagram ? 'Open Profile' : 'Placeholder Account',
      placeholderNote:
        'Instagram link is currently a placeholder. Update it anytime from the Admin Portal.',
      icon: Instagram,
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      href: social.whatsapp || '#contact-whatsapp',
      hasLiveLink: Boolean(social.whatsapp),
      actionText: social.whatsapp ? 'Start Chat' : 'Placeholder Channel',
      placeholderNote:
        'WhatsApp button is currently a placeholder. Add your WhatsApp link from the Admin Portal.',
      icon: MessageCircle,
    },
    {
      id: 'email',
      label: 'Email',
      href: social.email ? `mailto:${social.email}` : '#contact-email',
      hasLiveLink: Boolean(social.email),
      actionText: social.email || 'Placeholder Inbox',
      placeholderNote:
        'Email button is currently a placeholder. Add your email address from the Admin Portal.',
      icon: Mail,
    },
  ];

  return (
    <section
      id="contact"
      className="relative z-20 mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="cyber-panel cyber-reticle cyber-data-grid relative overflow-hidden rounded-xl p-8 sm:p-12 lg:p-16"
      >
        <div
          aria-hidden="true"
          style={{ backgroundColor: 'rgba(var(--empire-accent-soft-rgb), 0.14)' }}
          className="pointer-events-none absolute -top-24 left-1/2 h-60 w-96 -translate-x-1/2 rounded-full blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <p className="font-mono text-xs tracking-[0.26em] text-[var(--empire-accent-light)] uppercase">
            06. DIRECT CHANNELS
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-semibold tracking-wide text-white text-balance">
            Enter Contact
          </h2>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-300">
            Official social and messaging gateways for {ownerName}.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {channels.map((channel) => {
              const Icon = channel.icon;
              const isSelected = selectedChannel?.id === channel.id;

              return (
                <a
                  key={channel.id}
                  href={channel.href}
                  target={channel.hasLiveLink && channel.id !== 'email' ? '_blank' : undefined}
                  rel={
                    channel.hasLiveLink && channel.id !== 'email'
                      ? 'noopener noreferrer'
                      : undefined
                  }
                  onClick={(e) => {
                    if (!channel.hasLiveLink) {
                      e.preventDefault();
                      setSelectedChannel(isSelected ? null : channel);
                    }
                  }}
                  style={
                    isSelected
                      ? {
                          borderColor: 'var(--empire-accent-light)',
                          backgroundColor: 'rgba(var(--empire-accent-soft-rgb), 0.2)',
                        }
                      : undefined
                  }
                  className={`group flex min-h-[60px] items-center justify-between gap-3 rounded-lg border px-5 py-4 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[var(--empire-accent-light)] ${
                    isSelected
                      ? 'shadow-[0_0_24px_rgba(var(--empire-accent-soft-rgb),0.22)]'
                      : 'border-white/12 bg-[#07080A] hover:-translate-y-0.5 hover:border-[var(--empire-accent-light)]/70 hover:bg-[#13080A]'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-red-500/25 bg-[#12080A] text-[var(--empire-accent-light)] transition-colors group-hover:text-white">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="block font-mono text-xs font-semibold tracking-wider text-white uppercase whitespace-nowrap">
                        {channel.label}
                      </span>
                      <span className="block font-mono text-[11px] text-slate-400 truncate mt-0.5">
                        {channel.actionText}
                      </span>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--empire-accent-light)]" />
                </a>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {selectedChannel && (
              <motion.div
                key={selectedChannel.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="mx-auto mt-6 flex max-w-2xl items-start justify-between gap-4 rounded-lg border border-red-500/35 bg-[#0C090B] p-5 text-left"
              >
                <div className="flex items-start gap-3">
                  <Info className="mt-0.5 h-5 w-5 shrink-0 text-[var(--empire-accent-light)]" />
                  <div>
                    <p className="font-mono text-xs font-semibold tracking-wider text-white uppercase">
                      {selectedChannel.label} Placeholder
                    </p>
                    <p className="mt-1 text-xs sm:text-sm leading-relaxed text-slate-300">
                      {selectedChannel.placeholderNote}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedChannel(null)}
                  aria-label="Dismiss placeholder notice"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </section>
  );
}
