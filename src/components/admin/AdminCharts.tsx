import { useState } from 'react';
import { motion } from 'motion/react';
import { Laptop, Smartphone, Tablet } from 'lucide-react';
import type { AnalyticsSummary } from '../../types/site';

interface AdminChartsProps {
  analytics: AnalyticsSummary;
}

type RangeKey = 'daily' | 'weekly' | 'monthly';

export function AdminCharts({ analytics }: AdminChartsProps) {
  const [range, setRange] = useState<RangeKey>('daily');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const series =
    range === 'daily'
      ? analytics.dailySeries
      : range === 'weekly'
      ? analytics.weeklySeries
      : analytics.monthlySeries;

  const maxVal = Math.max(
    1,
    ...series.map((pt) => Math.max(pt.pageViews, pt.visitors))
  );

  const totalDevices = Math.max(
    1,
    analytics.deviceCategories.desktop +
      analytics.deviceCategories.mobile +
      analytics.deviceCategories.tablet
  );

  const deviceList = [
    {
      label: 'Desktop',
      count: analytics.deviceCategories.desktop,
      pct: Math.round((analytics.deviceCategories.desktop / totalDevices) * 100),
      icon: Laptop,
    },
    {
      label: 'Mobile',
      count: analytics.deviceCategories.mobile,
      pct: Math.round((analytics.deviceCategories.mobile / totalDevices) * 100),
      icon: Smartphone,
    },
    {
      label: 'Tablet',
      count: analytics.deviceCategories.tablet,
      pct: Math.round((analytics.deviceCategories.tablet / totalDevices) * 100),
      icon: Tablet,
    },
  ];

  const maxPageViews = Math.max(1, ...analytics.topPages.map((p) => p.views));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Usage Analytics Bar + Trend Chart */}
      <div className="cyber-reticle rounded-xl border border-white/10 bg-[#0A0B0E] p-6 lg:col-span-2">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-white/10 pb-5">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              Usage Analytics
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Page views and unique visitors across selected intervals
            </p>
          </div>

          <div
            role="group"
            aria-label="Analytics interval"
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#050507] p-1 self-start sm:self-auto"
          >
            {(['daily', 'weekly', 'monthly'] as const).map((tab) => {
              const active = range === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setRange(tab);
                    setHoveredIdx(null);
                  }}
                  style={
                    active
                      ? { backgroundColor: 'rgba(var(--empire-accent-soft-rgb), 0.35)' }
                      : undefined
                  }
                  className={`rounded-md px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="mt-4 flex items-center gap-6 font-mono text-[11px] uppercase tracking-wider text-slate-400">
          <div className="flex items-center gap-2">
            <span
              style={{ backgroundColor: 'var(--empire-accent-light)' }}
              className="h-2.5 w-2.5 rounded-xs"
            />
            <span>Page Views</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-xs bg-slate-300/70" />
            <span>Unique Visitors</span>
          </div>
        </div>

        {/* Animated Bar Columns */}
        <div className="mt-6 grid h-60 grid-cols-7 items-end gap-2 sm:gap-4 pt-6">
          {series.map((point, idx) => {
            const viewHeight = Math.max(4, Math.round((point.pageViews / maxVal) * 100));
            const visitorHeight = Math.max(4, Math.round((point.visitors / maxVal) * 100));
            const isHovered = hoveredIdx === idx;

            return (
              <div
                key={`${range}-${point.label}`}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="relative flex h-full flex-col items-center justify-end gap-2"
                style={{
                  gridColumn:
                    series.length === 4
                      ? 'span 1 / span 1'
                      : undefined,
                }}
              >
                {isHovered && (
                  <div className="pointer-events-none absolute -top-9 z-20 whitespace-nowrap rounded-lg border border-red-500/35 bg-[#050507] px-2.5 py-1 font-mono text-[11px] text-white shadow-lg tabular-nums">
                    {point.pageViews} views · {point.visitors} visitors
                  </div>
                )}

                <div className="flex h-44 w-full items-end justify-center gap-1.5">
                  <motion.div
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 0.45, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                    style={{
                      height: `${viewHeight}%`,
                      background:
                        'linear-gradient(to top, rgba(var(--empire-accent-soft-rgb), 0.72), var(--empire-accent-light))',
                      transformOrigin: 'bottom',
                    }}
                    className="w-3 sm:w-4 rounded-t-sm opacity-90 transition-opacity hover:opacity-100"
                  />
                  <motion.div
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{
                      duration: 0.45,
                      delay: idx * 0.04 + 0.06,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    style={{
                      height: `${visitorHeight}%`,
                      transformOrigin: 'bottom',
                    }}
                    className="w-2.5 sm:w-3.5 rounded-t-sm bg-slate-300/65"
                  />
                </div>

                <span className="font-mono text-[11px] text-slate-400 tabular-nums whitespace-nowrap">
                  {point.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Device Categories + Most Visited Pages */}
      <div className="flex flex-col gap-6">
        <div className="rounded-xl border border-white/10 bg-[#0A0B0E] p-6">
          <h3 className="font-display text-lg font-semibold text-white">
            Device Categories
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Session distribution across hardware
          </p>

          <div className="mt-5 flex flex-col gap-4">
            {deviceList.map((dev) => {
              const Icon = dev.icon;
              return (
                <div key={dev.label}>
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 text-slate-200">
                      <Icon className="h-4 w-4 text-[var(--empire-accent-light)]" />
                      <span>{dev.label}</span>
                    </div>
                    <span className="font-mono text-slate-400 tabular-nums">
                      {dev.count} ({dev.pct}%)
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-xs bg-white/10">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: dev.pct / 100 }}
                      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                      style={{
                        backgroundColor: 'var(--empire-accent-light)',
                        transformOrigin: 'left',
                      }}
                      className="h-full w-full"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex-1 rounded-xl border border-white/10 bg-[#0A0B0E] p-6">
          <h3 className="font-display text-lg font-semibold text-white">
            Most Visited Pages
          </h3>
          <div className="mt-4 flex flex-col gap-3">
            {analytics.topPages.length === 0 ? (
              <p className="text-xs text-slate-500">
                Page view metrics will appear as visitors explore your portfolio.
              </p>
            ) : (
              analytics.topPages.map((pg) => (
                <div key={pg.path} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-200 truncate">{pg.label}</span>
                    <span className="font-mono text-slate-400 tabular-nums shrink-0">
                      {pg.views} views
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-xs bg-white/5">
                    <div
                      style={{
                        width: `${Math.round((pg.views / maxPageViews) * 100)}%`,
                        backgroundColor: 'var(--empire-accent)',
                      }}
                      className="h-full"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
