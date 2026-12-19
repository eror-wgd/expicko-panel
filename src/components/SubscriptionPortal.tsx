import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Copy,
  ExternalLink,
  Eye,
  QrCode,
  Search,
  Send,
  Smartphone,
} from 'lucide-react';
import type { Lang, SubscriberUser, SysConfig } from '../types';
import {
  SUPPORT_TG_LABEL,
  SUPPORT_TG_URL,
  hourlyActivitySeries,
  sampleClashYaml,
  sampleConfigs,
  sampleSingboxJson,
} from '../data/seed';

interface SubscriptionPortalProps {
  lang: Lang;
  users: SubscriberUser[];
  selectedUserId: string;
  config: SysConfig;
  onSelectUser: (id: string) => void;
  onCopy: (text: string) => void;
  onOpenQr: (title: string, value: string) => void;
  onOpenCode: (title: string, content: string) => void;
}

export function SubscriptionPortal({
  lang,
  users,
  selectedUserId,
  config,
  onSelectUser,
  onCopy,
  onOpenQr,
  onOpenCode,
}: SubscriptionPortalProps) {
  const isFa = lang === 'fa';
  const user = users.find((u) => u.id === selectedUserId) || users[0];

  const [heroChartMode, setHeroChartMode] = useState<'cumulative' | 'daily' | 'requests'>('cumulative');
  const [cfgMode, setCfgMode] = useState<'all' | 'relay' | 'direct' | 'gaming'>('all');
  const [cfgProto, setCfgProto] = useState<'all' | 'vless' | 'trojan'>('all');
  const [cfgSearch, setCfgSearch] = useState('');

  const baseHost = config.customPanelUrl || 'edge.expicko-net.workers.dev';
  const normalLink = `https://${baseHost}/${config.apiRoute}/sub/${user.id}`;
  const rawLink = `${normalLink}?target=raw`;

  const totalPct =
    user.totalLimitGb > 0 ? Math.min(100, Math.round((user.usedTotalGb / user.totalLimitGb) * 100)) : 24;
  const dailyPct =
    user.dailyLimitGb > 0 ? Math.min(100, Math.round((user.usedTodayGb / user.dailyLimitGb) * 100)) : 18;
  const remainingGb =
    user.totalLimitGb > 0 ? Math.max(0, user.totalLimitGb - user.usedTotalGb).toFixed(1) : '∞';

  const cumulativeSeries = useMemo(() => {
    let running = Math.max(0, user.usedTotalGb - user.dailyHistory.reduce((s, d) => s + d.downloadGb + d.uploadGb, 0));
    return user.dailyHistory.map((d) => {
      const total = Number((d.downloadGb + d.uploadGb).toFixed(2));
      running = Number((running + total).toFixed(2));
      return {
        day: d.day,
        cumulativeGb: user.totalLimitGb > 0 ? Math.min(user.totalLimitGb, running) : running,
        downloadGb: d.downloadGb,
        uploadGb: d.uploadGb,
        requests: d.requests,
      };
    });
  }, [user]);

  const totalRingData = [
    { name: isFa ? 'مصرف‌شده' : 'Used', value: Number(user.usedTotalGb.toFixed(1)), color: totalPct > 85 ? '#f43f5e' : '#3b82f6' },
    {
      name: isFa ? 'باقی‌مانده' : 'Remaining',
      value: user.totalLimitGb > 0 ? Math.max(0.1, Number((user.totalLimitGb - user.usedTotalGb).toFixed(1))) : 100,
      color: 'rgba(148,163,184,0.2)',
    },
  ];

  const protoSplit = [
    { name: 'VLESS', value: 64, color: '#3b82f6' },
    { name: 'Trojan', value: 24, color: '#10b981' },
    { name: 'Direct', value: 12, color: '#6366f1' },
  ];

  const filteredConfigs = sampleConfigs.filter((c) => {
    if (cfgMode !== 'all' && c.mode !== cfgMode) return false;
    if (cfgProto !== 'all' && c.proto !== cfgProto) return false;
    if (cfgSearch.trim() && !`${c.name} ${c.region} ${c.host}`.toLowerCase().includes(cfgSearch.trim().toLowerCase())) {
      return false;
    }
    return true;
  });

  const formats = [
    { id: 'raw', title: 'Raw URI', desc: isFa ? 'لینک‌های مستقیم متنی' : 'Plain URI list', link: `${normalLink}?target=raw`, preview: sampleConfigs.map((c) => c.uri).join('\n') },
    { id: 'b64', title: 'Base64', desc: isFa ? 'استاندارد v2rayNG / Streisand' : 'Standard encoded feed', link: `${normalLink}?target=b64`, preview: btoa(unescape(encodeURIComponent(sampleConfigs[0].uri))) },
    { id: 'singbox', title: 'Sing-box JSON', desc: isFa ? 'پروفایل کامل با DoH' : 'Full JSON with DoH', link: `${normalLink}?target=singbox`, preview: sampleSingboxJson },
    { id: 'clash', title: 'Clash Meta YAML', desc: isFa ? 'سلکتور هوشمند کمترین پینگ' : 'YAML with auto url-test', link: `${normalLink}?target=clash`, preview: sampleClashYaml },
    { id: 'v2rayn', title: 'v2rayN JSON', desc: isFa ? 'مناسب ویندوز و فرگمنت' : 'Desktop JSON output', link: `${normalLink}?target=v2rayn`, preview: sampleSingboxJson },
    { id: 'gaming', title: 'Gaming Low-Ping', desc: isFa ? 'مسیرهای بهینه بازی' : 'Low-latency tuned feed', link: `${normalLink}?target=gaming`, preview: sampleConfigs.filter((c) => c.mode === 'gaming').map((c) => c.uri).join('\n') },
  ];

  const launchClients = [
    { name: 'v2rayNG', platform: 'Android', href: `v2rayng://install-sub?url=${encodeURIComponent(normalLink)}&name=${encodeURIComponent(user.customConfigName || 'ExPICKO')}`, cls: 'btn-sapphire' },
    { name: 'Hiddify', platform: 'All', href: `hiddify://import/${normalLink}#ExPICKO`, cls: 'btn-emerald' },
    { name: 'Streisand', platform: 'iOS', href: `streisand://import/${normalLink}`, cls: 'btn-indigo' },
    { name: 'Clash Meta', platform: 'Desktop/Android', href: `clash://install-config?url=${encodeURIComponent(normalLink + '?target=clash')}`, cls: 'btn-amber' },
    { name: 'Sing-box', platform: 'All', href: `sing-box://import-remote-profile?url=${encodeURIComponent(normalLink + '?target=singbox')}#ExPICKO`, cls: 'btn-sapphire' },
    { name: 'Shadowrocket', platform: 'iOS', href: `shadowrocket://add/sub://${btoa(normalLink)}`, cls: 'btn-frost' },
  ];

  const statusMeta = user.disabledReason
    ? { label: isFa ? 'متوقف خودکار' : 'Auto-Disabled', cls: 'text-rose-400' }
    : user.isPaused
      ? { label: isFa ? 'متوقف' : 'Paused', cls: 'text-amber-400' }
      : { label: isFa ? 'فعال' : 'Active', cls: 'text-emerald-400' };

  return (
    <div className="space-y-6">
      {/* Subscriber Header & Switcher */}
      <div className="glass-panel rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
            <span className="font-semibold text-[var(--text-primary)]">{user.name}</span>
            <span>·</span>
            <span className={`font-semibold ${statusMeta.cls}`}>{statusMeta.label}</span>
            <span>·</span>
            <span className="font-mono-num">IP 185.143.233.42</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            {isFa ? 'گزارش مصرف و لینک اشتراک من' : 'Subscription Usage & Configs'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={user.id}
            onChange={(e) => onSelectUser(e.target.value)}
            aria-label="Select subscriber"
            className="glass-input rounded-xl px-3.5 py-2 text-xs font-medium"
          >
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.customConfigName || u.id})
              </option>
            ))}
          </select>
          <a
            href={SUPPORT_TG_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-sapphire rounded-xl px-4 py-2 text-xs font-mono-num font-semibold flex items-center gap-1.5 whitespace-nowrap"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{SUPPORT_TG_LABEL}</span>
          </a>
        </div>
      </div>

      {/* LARGE HERO USAGE CHART (Requested explicitly by user) */}
      <div className="glass-panel-strong rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-5">
          <div className="space-y-1">
            <div className="text-xs text-[var(--text-muted)]">
              {isFa ? 'مصرف کل از سقف اشتراک' : 'Cumulative Subscription Consumption'}
            </div>
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-3xl sm:text-4xl font-bold font-mono-num text-[var(--text-primary)]">
                {user.usedTotalGb.toFixed(1)} GB
              </span>
              <span className="text-sm font-mono-num text-[var(--text-secondary)]">
                / {user.totalLimitGb > 0 ? `${user.totalLimitGb} GB` : isFa ? 'نامحدود' : 'Unlimited'}
              </span>
              <span className="text-xs font-mono-num text-blue-400">
                {totalPct}% {isFa ? 'مصرف شده' : 'used'} · {isFa ? `باقی‌مانده ${remainingGb} GB` : `${remainingGb} GB left`}
              </span>
            </div>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl glass-subtle self-start">
            {(
              [
                { id: 'cumulative', fa: 'مصرف تجمعی', en: 'Cumulative' },
                { id: 'daily', fa: 'روزانه', en: 'Daily' },
                { id: 'requests', fa: 'درخواست‌ها', en: 'Requests' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                onClick={() => setHeroChartMode(m.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  heroChartMode === m.id
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {isFa ? m.fa : m.en}
              </button>
            ))}
          </div>
        </div>

        <div className="h-[340px] sm:h-[380px] w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            {heroChartMode === 'daily' ? (
              <BarChart data={cumulativeSeries} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: 'var(--chart-text)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--chart-text)', fontSize: 11 }} axisLine={false} tickLine={false} unit="G" />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(15, 23, 42, 0.94)',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: 12,
                    color: '#f8fafc',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="downloadGb" name="Download (GB)" stackId="d" fill="#3b82f6" />
                <Bar dataKey="uploadGb" name="Upload (GB)" stackId="d" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            ) : heroChartMode === 'requests' ? (
              <AreaChart data={cumulativeSeries} margin={{ top: 10, right: 16, left: -4, bottom: 0 }}>
                <defs>
                  <linearGradient id="subReqGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: 'var(--chart-text)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--chart-text)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(15, 23, 42, 0.94)',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: 12,
                    color: '#f8fafc',
                    fontSize: 12,
                  }}
                />
                <Area type="monotone" dataKey="requests" name="Requests" stroke="#818cf8" strokeWidth={2.5} fill="url(#subReqGrad)" />
              </AreaChart>
            ) : (
              <AreaChart data={cumulativeSeries} margin={{ top: 16, right: 18, left: -8, bottom: 0 }}>
                <defs>
                  <linearGradient id="heroUseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.46} />
                    <stop offset="65%" stopColor="#0ea5e9" stopOpacity={0.14} />
                    <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0.01} />
                  </linearGradient>
                  <filter id="heroGlow" x="-15%" y="-35%" width="130%" height="170%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <CartesianGrid strokeDasharray="3 4" stroke="rgba(148, 163, 184, 0.1)" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: 'rgba(148, 163, 184, 0.42)', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: 'rgba(148, 163, 184, 0.36)', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  unit="G"
                  domain={[0, user.totalLimitGb > 0 ? Math.max(user.totalLimitGb, user.usedTotalGb) : 'auto']}
                />
                <Tooltip
                  cursor={{ stroke: 'rgba(148,163,184,0.22)', strokeDasharray: '3 3' }}
                  contentStyle={{
                    background: 'rgba(15, 23, 42, 0.94)',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: 12,
                    color: '#f8fafc',
                    fontSize: 12,
                  }}
                />
                {user.totalLimitGb > 0 && (
                  <ReferenceLine
                    y={user.totalLimitGb}
                    stroke="rgba(244, 63, 94, 0.55)"
                    strokeDasharray="6 4"
                    label={{
                      value: `Limit ${user.totalLimitGb} GB`,
                      position: 'insideTopRight',
                      fill: 'rgba(251, 113, 133, 0.72)',
                      fontSize: 10,
                    }}
                  />
                )}
                <Area
                  type="monotone"
                  dataKey="cumulativeGb"
                  name="Total Used (GB)"
                  stroke="#38bdf8"
                  strokeWidth={3.25}
                  fill="url(#heroUseGrad)"
                  filter="url(#heroGlow)"
                  activeDot={{ r: 5, fill: '#38bdf8', stroke: '#ffffff', strokeWidth: 2 }}
                />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Secondary Charts Row (3 compact analytics cards) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Quota Ring */}
        <div className="glass-panel rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              {isFa ? 'سهمیه کل و امروز' : 'Total & Daily Quota'}
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {isFa ? `اعتبار باقی‌مانده: ${user.expiryDays === 0 ? 'نامحدود' : `${user.expiryDays} روز`}` : `Expiry: ${user.expiryDays === 0 ? 'Unlimited' : `${user.expiryDays} days`}`}
            </p>
          </div>
          <div className="relative h-[160px] my-1" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={totalRingData} innerRadius={52} outerRadius={68} startAngle={90} endAngle={-270} dataKey="value" stroke="none">
                  {totalRingData.map((d, i) => (
                    <Cell key={i} fill={d.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold font-mono-num text-[var(--text-primary)]">{totalPct}%</span>
              <span className="text-[11px] text-[var(--text-muted)]">{isFa ? 'حجم کل' : 'Total'}</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono-num">
              <span className="text-[var(--text-secondary)]">{isFa ? 'مصرف امروز' : 'Today'}</span>
              <span className="text-[var(--text-primary)]">
                {user.usedTodayGb.toFixed(2)} / {user.dailyLimitGb > 0 ? `${user.dailyLimitGb} GB` : '∞'}
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-500/15 overflow-hidden">
              <div className="h-full rounded-full bg-emerald-500" style={{ width: `${dailyPct}%` }} />
            </div>
          </div>
        </div>

        {/* Protocol Split */}
        <div className="glass-panel rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              {isFa ? 'سهم پروتکل‌های استفاده‌شده' : 'Protocol Breakdown'}
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {isFa ? 'بر اساس بایت‌های مصرفی این اشتراک' : 'Share of bytes across connection modes'}
            </p>
          </div>
          <div className="h-[160px]" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={protoSplit} innerRadius={42} outerRadius={66} paddingAngle={4} dataKey="value" stroke="none">
                  {protoSplit.map((d, i) => (
                    <Cell key={i} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: 'rgba(15, 23, 42, 0.94)',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: 12,
                    color: '#f8fafc',
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-between text-xs pt-2 border-t border-[var(--glass-border)]">
            {protoSplit.map((p) => (
              <span key={p.name} className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: p.color }} />
                {p.name} {p.value}%
              </span>
            ))}
          </div>
        </div>

        {/* Peak Hourly Usage */}
        <div className="glass-panel rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              {isFa ? 'ساعات اوج مصرف' : 'Peak Usage Hours'}
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {isFa ? 'میانگین مصرف ساعتی در ۷ روز گذشته' : 'Hourly load profile over the past week'}
            </p>
          </div>
          <div className="h-[185px] w-full mt-2" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyActivitySeries} margin={{ top: 6, right: 0, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="hour" tick={{ fill: 'var(--chart-text)', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--chart-text)', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(15, 23, 42, 0.94)',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: 12,
                    color: '#f8fafc',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="gb" name="GB" fill="#6366f1" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Endpoint Vault */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <h3 className="text-base font-bold text-[var(--text-primary)]">
          {isFa ? 'لینک اشتراک (Endpoint Vault)' : 'Endpoint Vault'}
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {[
            { label: isFa ? 'لینک هوشمند اصلی' : 'Smart Subscription Link', url: normalLink },
            { label: isFa ? 'لینک خام (Raw URI)' : 'Raw Config Feed', url: rawLink },
          ].map((item) => (
            <div key={item.label} className="glass-subtle rounded-xl p-4 space-y-3">
              <div className="text-xs font-semibold text-[var(--text-secondary)]">{item.label}</div>
              <div dir="ltr" className="text-xs font-mono-num text-[var(--text-primary)] break-all text-left">
                {item.url}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onCopy(item.url)}
                  className="btn-sapphire flex-1 rounded-xl py-2 text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>{isFa ? 'کپی لینک' : 'Copy'}</span>
                </button>
                <button
                  onClick={() => onOpenQr(item.label, item.url)}
                  className="btn-indigo rounded-xl px-4 py-2 text-xs font-semibold flex items-center gap-1.5"
                >
                  <QrCode className="h-3.5 w-3.5" />
                  <span>QR</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Configs Browser */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              {isFa ? 'مرورگر کانفیگ‌ها' : 'Configs Browser'}
              <span className="ms-2 text-xs font-mono-num text-[var(--text-muted)]">({filteredConfigs.length})</span>
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-1 rounded-xl glass-subtle gap-1">
              {(['all', 'relay', 'direct', 'gaming'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setCfgMode(m)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize ${
                    cfgMode === m ? 'bg-blue-600 text-white' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <div className="inline-flex p-1 rounded-xl glass-subtle gap-1">
              {(['all', 'vless', 'trojan'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setCfgProto(p)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium uppercase ${
                    cfgProto === p ? 'bg-emerald-600 text-white' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="relative max-w-sm">
          <Search className="h-4 w-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <input
            value={cfgSearch}
            onChange={(e) => setCfgSearch(e.target.value)}
            placeholder={isFa ? 'فیلتر کشور، آی‌پی یا نام…' : 'Filter by region, IP, or name…'}
            className="glass-input w-full rounded-xl ps-10 pe-4 py-2 text-xs"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredConfigs.map((c) => (
            <div key={c.id} className="glass-subtle rounded-xl p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[var(--text-primary)] truncate">{c.name}</div>
                <div className="text-xs text-[var(--text-muted)] font-mono-num mt-0.5">
                  {c.flag} · {c.proto.toUpperCase()} · {c.port} · {c.pingMs}ms
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button onClick={() => onCopy(c.uri)} className="btn-sapphire rounded-lg p-2" title="Copy URI">
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => onOpenQr(c.name, c.uri)} className="btn-frost rounded-lg p-2" title="QR">
                  <QrCode className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Client Formats & Quick Import */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <h3 className="text-base font-bold text-[var(--text-primary)]">
            {isFa ? 'فرمت‌های آماده کلاینت‌ها' : 'Client Output Formats'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {formats.map((f) => (
              <div key={f.id} className="glass-subtle rounded-xl p-3.5 flex flex-col justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-[var(--text-primary)]">{f.title}</div>
                  <div className="text-xs text-[var(--text-muted)] mt-0.5">{f.desc}</div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button onClick={() => onCopy(f.link)} className="btn-emerald flex-1 rounded-lg py-1.5 text-xs font-semibold">
                    {isFa ? 'کپی' : 'Copy'}
                  </button>
                  <button
                    onClick={() => onOpenCode(f.title, f.preview)}
                    className="btn-frost rounded-lg px-2.5 py-1.5 text-xs font-medium flex items-center gap-1"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-emerald-400" />
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              {isFa ? 'افزودن سریع به اپلیکیشن' : 'Quick Import Launch'}
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {launchClients.map((cl) => (
              <a
                key={cl.name}
                href={cl.href}
                className={`${cl.cls} rounded-xl p-3.5 flex items-center justify-between gap-2 text-xs font-semibold`}
              >
                <div>
                  <div>{cl.name}</div>
                  <div className="text-[10px] opacity-80 font-normal">{cl.platform}</div>
                </div>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
            ))}
          </div>
          <div className="pt-3 border-t border-[var(--glass-border)] text-xs text-[var(--text-muted)] flex items-center justify-between">
            <span>{isFa ? 'نیاز به راهنمایی دارید؟' : 'Need setup help?'}</span>
            <a
              href={SUPPORT_TG_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-num text-blue-400 hover:underline font-semibold"
            >
              {SUPPORT_TG_LABEL}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
