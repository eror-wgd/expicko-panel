import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, ArrowUpRight, HardDrive, PauseCircle, ShieldCheck, UserCheck, UserX, Users } from 'lucide-react';
import type { DashTab, Lang, SubscriberUser, SysConfig } from '../../types';
import { hourlyActivitySeries, panelTrafficSeries } from '../../data/seed';

interface OverviewViewProps {
  lang: Lang;
  users: SubscriberUser[];
  config: SysConfig;
  onNavigate: (tab: DashTab) => void;
  onOpenVersionModal: () => void;
  onToggleKillSwitch: () => void;
}

export function OverviewView({
  lang,
  users,
  config,
  onNavigate,
  onOpenVersionModal,
  onToggleKillSwitch,
}: OverviewViewProps) {
  const [metricMode, setMetricMode] = useState<'traffic' | 'requests' | 'proto'>('traffic');
  const isFa = lang === 'fa';

  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => !u.isPaused && u.expiryDays >= 0).length;
    const paused = users.filter((u) => u.isPaused && !u.disabledReason).length;
    const autoDisabled = users.filter((u) => u.isPaused && u.disabledReason && u.disabledReason !== 'expired').length;
    const expired = users.filter((u) => u.disabledReason === 'expired' || u.expiryDays < 0).length;
    const totalTraffic = users.reduce((s, u) => s + u.usedTotalGb, 0);
    const todayTraffic = users.reduce((s, u) => s + u.usedTodayGb, 0);
    const totalReqs = users.reduce((s, u) => s + u.totalRequests, 0);
    const todayReqs = users.reduce((s, u) => s + u.todayRequests, 0);
    const activeConns = users.reduce((s, u) => s + u.activeConnections, 0);
    return {
      total,
      active,
      paused,
      autoDisabled,
      expired,
      totalTraffic,
      todayTraffic,
      totalReqs,
      todayReqs,
      activeConns,
    };
  }, [users]);

  const statusData = [
    { name: isFa ? 'فعال' : 'Active', value: stats.active, color: '#10b981' },
    { name: isFa ? 'متوقف دستی' : 'Paused', value: stats.paused, color: '#f59e0b' },
    { name: isFa ? 'سقف حجم' : 'Auto-Disabled', value: stats.autoDisabled, color: '#3b82f6' },
    { name: isFa ? 'منقضی' : 'Expired', value: stats.expired, color: '#f43f5e' },
  ].filter((d) => d.value > 0);

  const topUsers = useMemo(
    () =>
      [...users]
        .sort((a, b) => b.usedTotalGb - a.usedTotalGb)
        .slice(0, 5)
        .map((u) => ({
          name: u.customConfigName || u.name,
          used: Number(u.usedTotalGb.toFixed(1)),
          limit: u.totalLimitGb || 250,
        })),
    [users]
  );

  const kpis = [
    {
      label: isFa ? 'کل کاربران' : 'Total Users',
      value: stats.total.toLocaleString(),
      sub: isFa ? `${stats.active} فعال · ${stats.paused} متوقف` : `${stats.active} active · ${stats.paused} paused`,
      icon: Users,
      accent: 'text-blue-400',
    },
    {
      label: isFa ? 'ترافیک کل' : 'Total Traffic',
      value: `${stats.totalTraffic.toFixed(1)} GB`,
      sub: isFa ? `امروز ${stats.todayTraffic.toFixed(2)} GB` : `Today ${stats.todayTraffic.toFixed(2)} GB`,
      icon: HardDrive,
      accent: 'text-emerald-400',
    },
    {
      label: isFa ? 'درخواست‌ها' : 'Total Requests',
      value: stats.totalReqs.toLocaleString(),
      sub: isFa ? `امروز ${stats.todayReqs.toLocaleString()}` : `Today ${stats.todayReqs.toLocaleString()}`,
      icon: Activity,
      accent: 'text-indigo-400',
    },
    {
      label: isFa ? 'اتصال‌های فعال' : 'Live Connections',
      value: stats.activeConns.toLocaleString(),
      sub: isFa ? `${stats.autoDisabled} سقف حجم · ${stats.expired} منقضی` : `${stats.autoDisabled} quota · ${stats.expired} expired`,
      icon: ShieldCheck,
      accent: 'text-cyan-400',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Compact Header Strip */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs text-[var(--text-muted)] mb-1 flex items-center gap-2">
            <span>{config.name}</span>
            <span>·</span>
            <button onClick={onOpenVersionModal} className="font-mono-num text-blue-400 hover:underline">
              v{config.version}
            </button>
            <span>·</span>
            <span className="font-mono-num">{config.customPanelUrl}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            {isFa ? 'نمای کلی و نمودارهای پنل' : 'Panel Overview & Live Charts'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={onToggleKillSwitch}
            className={`${config.killSwitch ? 'btn-emerald' : 'btn-rose'} rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0`}
          >
            <PauseCircle className="h-4 w-4" />
            <span>
              {config.killSwitch
                ? isFa
                  ? 'فعال‌سازی مجدد پنل'
                  : 'Resume Panel'
                : isFa
                  ? 'توقف اضطراری'
                  : 'Kill Switch'}
            </span>
          </button>
          <button
            onClick={() => onNavigate('add-user')}
            className="btn-sapphire rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <UserCheck className="h-4 w-4" />
            <span>{isFa ? 'ساخت کاربر جدید' : 'Add User'}</span>
          </button>
        </div>
      </div>

      {/* Kill switch banner if active */}
      {config.killSwitch && (
        <div className="glass-panel rounded-2xl p-4 border border-rose-500/35 bg-rose-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <UserX className="h-5 w-5 text-rose-400 shrink-0" />
            <p className="text-sm text-[var(--text-primary)]">
              {isFa
                ? 'حالت توقف اضطراری روشنه — همه اتصال‌های فعال موقتاً بسته شدن، ولی اطلاعات کاربران محفوظه.'
                : 'Kill Switch is active — live connections are paused while subscriber data stays intact.'}
            </p>
          </div>
          <button onClick={onToggleKillSwitch} className="btn-emerald rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap">
            {isFa ? 'برگرداندن سرویس' : 'Restore Service'}
          </button>
        </div>
      )}

      {/* 4-Column KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.3, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-muted)]">{item.label}</span>
                <Icon className={`h-4 w-4 ${item.accent}`} />
              </div>
              <div>
                <div className="text-2xl font-bold font-mono-num tracking-tight text-[var(--text-primary)]">
                  {item.value}
                </div>
                <div className="text-xs text-[var(--text-secondary)] mt-1">{item.sub}</div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Main Analytics Split: Traffic Trend + User Status Donut */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
          className="glass-panel rounded-2xl p-5 xl:col-span-2 flex flex-col"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {isFa ? 'روند ۱۴ روزه ترافیک و درخواست‌ها' : '14-Day Traffic & Request Flow'}
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {isFa ? 'مقایسه آپلود، دانلود و سهم پروتکل‌ها روی ورکر اصلی' : 'Download, upload, and protocol split across your Worker edge'}
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 rounded-xl glass-subtle self-start">
              {(
                [
                  { id: 'traffic', fa: 'ترافیک', en: 'Traffic' },
                  { id: 'requests', fa: 'درخواست‌ها', en: 'Requests' },
                  { id: 'proto', fa: 'پروتکل‌ها', en: 'Protocols' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  onClick={() => setMetricMode(t.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                    metricMode === t.id
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {isFa ? t.fa : t.en}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[300px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              {metricMode === 'proto' ? (
                <BarChart data={panelTrafficSeries} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="date" tick={{ fill: 'var(--chart-text)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--chart-text)', fontSize: 11 }} axisLine={false} tickLine={false} unit="G" />
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(15, 23, 42, 0.92)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: 12,
                      color: '#f8fafc',
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="vless" name="VLESS (GB)" stackId="a" fill="#3b82f6" radius={[0, 0, 4, 4]} />
                  <Bar dataKey="trojan" name="Trojan (GB)" stackId="a" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              ) : metricMode === 'requests' ? (
                <AreaChart data={panelTrafficSeries} margin={{ top: 8, right: 12, left: -6, bottom: 0 }}>
                  <defs>
                    <linearGradient id="reqGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="date" tick={{ fill: 'var(--chart-text)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--chart-text)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(15, 23, 42, 0.92)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: 12,
                      color: '#f8fafc',
                      fontSize: 12,
                    }}
                  />
                  <Area type="monotone" dataKey="requests" name="Requests" stroke="#818cf8" strokeWidth={2.5} fill="url(#reqGrad)" />
                </AreaChart>
              ) : (
                <AreaChart data={panelTrafficSeries} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="dlGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.42} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="ulGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="date" tick={{ fill: 'var(--chart-text)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--chart-text)', fontSize: 11 }} axisLine={false} tickLine={false} unit="G" />
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(15, 23, 42, 0.92)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: 12,
                      color: '#f8fafc',
                      fontSize: 12,
                    }}
                  />
                  <Area type="monotone" dataKey="downloadGb" name="Download (GB)" stroke="#38bdf8" strokeWidth={2.75} fill="url(#dlGrad)" style={{ filter: 'drop-shadow(0 0 8px rgba(56,189,248,0.55))' }} />
                  <Area type="monotone" dataKey="uploadGb" name="Upload (GB)" stroke="#34d399" strokeWidth={2.25} fill="url(#ulGrad)" style={{ filter: 'drop-shadow(0 0 6px rgba(52,211,153,0.45))' }} />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Status Distribution Donut */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.38, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="glass-panel rounded-2xl p-5 flex flex-col justify-between"
        >
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              {isFa ? 'وضعیت کاربران' : 'Subscriber Status'}
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {isFa ? 'تفکیک فعال، متوقف و منقضی' : 'Breakdown of active, paused & expired'}
            </p>
          </div>

          <div className="h-[210px] w-full my-2" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={84}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="none"
                >
                  {statusData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: 'rgba(15, 23, 42, 0.92)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: 12,
                    color: '#f8fafc',
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[var(--glass-border)]">
            {statusData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                  <span className="h-2.5 w-2.5 rounded-sm shrink-0" style={{ backgroundColor: item.color }} />
                  <span>{item.name}</span>
                </div>
                <span className="font-mono-num font-semibold text-[var(--text-primary)]">{item.value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bottom Row: Top Consumers + Hourly Load */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
          className="glass-panel rounded-2xl p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              {isFa ? 'پرمصرف‌ترین کاربران' : 'Top Consumers'}
            </h3>
            <button
              onClick={() => onNavigate('users')}
              className="text-xs font-medium text-blue-400 hover:underline flex items-center gap-1"
            >
              <span>{isFa ? 'همه کاربران' : 'All Users'}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-3.5">
            {topUsers.map((u) => {
              const pct = Math.min(100, Math.round((u.used / u.limit) * 100));
              return (
                <div key={u.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--text-primary)]">{u.name}</span>
                    <span className="font-mono-num text-[var(--text-secondary)]">
                      {u.used} GB / {u.limit} GB ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-500/15 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        pct > 90 ? 'bg-rose-500' : pct > 70 ? 'bg-amber-500' : 'bg-blue-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.36, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="glass-panel rounded-2xl p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {isFa ? 'الگوی مصرف ساعتی' : 'Hourly Bandwidth Curve'}
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {isFa ? 'توزیع بار ۲۴ ساعت گذشته (گیگابایت)' : 'Last 24 hours traffic load (GB)'}
              </p>
            </div>
            <button
              onClick={() => onNavigate('network')}
              className="text-xs font-medium text-emerald-400 hover:underline flex items-center gap-1"
            >
              <span>{isFa ? 'تست شبکه' : 'Diagnostics'}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="h-[190px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyActivitySeries} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="hour" tick={{ fill: 'var(--chart-text)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--chart-text)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(15, 23, 42, 0.92)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: 12,
                    color: '#f8fafc',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="gb" name="Traffic (GB)" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
