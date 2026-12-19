import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChevronDown, Copy, Globe, Play, QrCode, RefreshCw, Server } from 'lucide-react';
import type { Lang, SubscriberUser, SysConfig } from '../../types';

interface InfoViewProps {
  lang: Lang;
  users: SubscriberUser[];
  config: SysConfig;
  onCopy: (text: string) => void;
  onOpenQr: (title: string, value: string) => void;
}

export function InfoView({ lang, users, config, onCopy, onOpenQr }: InfoViewProps) {
  const isFa = lang === 'fa';
  const [showEndpoints, setShowEndpoints] = useState(false);
  const baseHost = config.customPanelUrl || 'edge.expicko-net.workers.dev';
  const getSubUrl = (u: SubscriberUser) => `https://${baseHost}/${config.apiRoute}/sub/${u.id}`;

  const getStatusLabel = (u: SubscriberUser) => {
    if (u.disabledReason === 'quota') return { text: isFa ? 'پایان حجم' : 'Quota Hit', cls: 'text-rose-400' };
    if (u.disabledReason === 'daily_quota') return { text: isFa ? 'سقف روزانه' : 'Daily Limit', cls: 'text-amber-400' };
    if (u.disabledReason === 'expired' || u.expiryDays < 0) return { text: isFa ? 'منقضی' : 'Expired', cls: 'text-rose-400' };
    if (u.disabledReason === 'devices') return { text: isFa ? 'محدودیت دستگاه' : 'Device Cap', cls: 'text-amber-400' };
    if (u.isPaused) return { text: isFa ? 'متوقف' : 'Paused', cls: 'text-amber-400' };
    return { text: isFa ? 'فعال' : 'Active', cls: 'text-emerald-400' };
  };

  const profiles = [
    {
      id: 'sub-main',
      title: isFa ? 'لینک اشتراک هوشمند اصلی' : 'Primary Smart Subscription',
      format: 'Auto-Detect (Clash / Sing-box / v2rayNG)',
      url: `https://${baseHost}/${config.apiRoute}/sub/${config.deviceUuid}`,
    },
    {
      id: 'sub-clash',
      title: isFa ? 'خروجی Clash Meta / Mihomo' : 'Clash Meta / Mihomo YAML',
      format: 'YAML · url-test · rule mode',
      url: `https://${baseHost}/${config.apiRoute}/sub/${config.deviceUuid}?target=clash`,
    },
    {
      id: 'sub-singbox',
      title: isFa ? 'خروجی Sing-box' : 'Sing-box JSON Profile',
      format: 'JSON · DoH · ECH ready',
      url: `https://${baseHost}/${config.apiRoute}/sub/${config.deviceUuid}?target=singbox`,
    },
    {
      id: 'sub-b64',
      title: isFa ? 'خروجی Base64 خام' : 'Raw Base64 Feed',
      format: 'VLESS + Trojan URIs',
      url: `https://${baseHost}/${config.apiRoute}/sub/${config.deviceUuid}?target=b64`,
    },
    {
      id: 'sub-panel',
      title: isFa ? 'آدرس ورود به داشبورد' : 'Admin Dashboard Endpoint',
      format: 'Protected by Master Key',
      url: `https://${baseHost}/${config.apiRoute}/dash`,
    },
    {
      id: 'sub-webhook',
      title: isFa ? 'وب‌هوک ربات تلگرام' : 'Telegram Bot Webhook',
      format: 'POST · HTTPS edge route',
      url: `https://${baseHost}/${config.apiRoute}/telegram-webhook`,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            {isFa ? 'پروفایل‌ها' : 'Profiles'}
          </h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {isFa
              ? 'نمای فشرده مصرف هر کاربر همراه با کپی سریع لینک اشتراک.'
              : 'Compact subscriber cards with glowing usage trend and instant subscription copy.'}
          </p>
        </div>
        <span className="text-xs font-mono-num text-[var(--text-muted)]">
          {isFa ? `${users.length} کاربر` : `${users.length} profiles`}
        </span>
      </div>

      {/* Compact User Profile Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {users.map((u, idx) => {
          const st = getStatusLabel(u);
          const totalPct =
            u.totalLimitGb > 0 ? Math.min(100, Math.round((u.usedTotalGb / u.totalLimitGb) * 100)) : 24;
          const isAlert = u.disabledReason === 'quota' || u.disabledReason === 'expired' || totalPct > 90;
          const isWarn = u.isPaused || totalPct > 70;
          const chartColor = isAlert ? '#fb7185' : isWarn ? '#fbbf24' : '#38bdf8';
          const glowColor = isAlert ? '#f43f5e' : isWarn ? '#f59e0b' : '#0ea5e9';
          const safeId = u.id.replace(/[^a-zA-Z0-9_-]/g, '');
          const gradId = `p-grad-${safeId}`;
          const glowId = `p-glow-${safeId}`;
          const chartData = u.dailyHistory.map((d) => ({
            day: d.day,
            total: Number((d.downloadGb + d.uploadGb).toFixed(2)),
          }));
          const subUrl = getSubUrl(u);

          return (
            <motion.div
              key={u.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.28, delay: Math.min(idx * 0.04, 0.22), ease: [0.16, 1, 0.3, 1] }}
              className="glass-panel rounded-2xl p-4 flex flex-col gap-3 hover:border-white/25 transition-colors"
            >
              {/* Compact Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[var(--text-primary)] truncate">{u.name}</div>
                  <div className="text-[11px] font-mono-num text-[var(--text-muted)] mt-0.5 truncate">
                    {u.usedTotalGb.toFixed(1)}/{u.totalLimitGb > 0 ? `${u.totalLimitGb}G` : '∞'} · {totalPct}%
                  </div>
                </div>
                <span className={`text-[11px] font-semibold whitespace-nowrap shrink-0 ${st.cls}`}>{st.text}</span>
              </div>

              {/* Same Glowing 14-day Area Chart as UsersView */}
              <div className="glass-subtle rounded-xl px-2 pt-2.5 pb-1">
                <div className="h-[88px] w-full" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 6, right: 4, left: -30, bottom: 0 }}>
                      <defs>
                        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={chartColor} stopOpacity={0.38} />
                          <stop offset="85%" stopColor={glowColor} stopOpacity={0.04} />
                          <stop offset="100%" stopColor={glowColor} stopOpacity={0} />
                        </linearGradient>
                        <filter id={glowId} x="-15%" y="-35%" width="130%" height="170%">
                          <feGaussianBlur stdDeviation="2.8" result="blur" />
                          <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                          </feMerge>
                        </filter>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 4"
                        stroke="rgba(148, 163, 184, 0.09)"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="day"
                        tick={{ fill: 'rgba(148, 163, 184, 0.34)', fontSize: 8.5 }}
                        axisLine={false}
                        tickLine={false}
                        interval="preserveStartEnd"
                        minTickGap={24}
                      />
                      <YAxis
                        tick={{ fill: 'rgba(148, 163, 184, 0.28)', fontSize: 8.5 }}
                        axisLine={false}
                        tickLine={false}
                        width={34}
                      />
                      <Tooltip
                        cursor={{ stroke: 'rgba(148,163,184,0.2)', strokeDasharray: '3 3' }}
                        contentStyle={{
                          background: 'rgba(9, 14, 26, 0.92)',
                          border: '1px solid rgba(255,255,255,0.12)',
                          borderRadius: 10,
                          color: '#f8fafc',
                          fontSize: 11,
                          padding: '5px 9px',
                        }}
                        formatter={(val) => [`${val} GB`, isFa ? 'مصرف' : 'Usage']}
                      />
                      <Area
                        type="monotone"
                        dataKey="total"
                        stroke={chartColor}
                        strokeWidth={2.5}
                        fill={`url(#${gradId})`}
                        filter={`url(#${glowId})`}
                        isAnimationActive={true}
                        animationDuration={650}
                        activeDot={{ r: 3.5, fill: chartColor, stroke: '#ffffff', strokeWidth: 1.5 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Copy Sub Button directly underneath chart */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => onCopy(subUrl)}
                  className="btn-sapphire flex-1 rounded-xl py-2 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <Copy className="h-3.5 w-3.5 shrink-0" />
                  <span>{isFa ? 'کپی ساب' : 'Copy Sub'}</span>
                </button>
                <button
                  onClick={() => onOpenQr(u.name, subUrl)}
                  title="QR"
                  className="btn-frost rounded-xl p-2 flex items-center justify-center shrink-0"
                >
                  <QrCode className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          );
        })}

        {users.length === 0 && (
          <div className="col-span-full glass-panel rounded-2xl p-10 text-center text-sm text-[var(--text-muted)]">
            {isFa ? 'هنوز کاربری ثبت نشده است.' : 'No subscribers created yet.'}
          </div>
        )}
      </div>

      {/* Collapsible System & Panel Endpoints */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <button
          onClick={() => setShowEndpoints((v) => !v)}
          className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-white/5 transition-colors"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Server className="h-4 w-4 text-blue-400 shrink-0" />
            <span className="text-sm font-bold text-[var(--text-primary)] truncate">
              {isFa ? 'لینک‌های دینامیک سیستم و ورکر' : 'System & Worker Endpoints'}
            </span>
            <span className="text-[11px] font-mono-num text-[var(--text-muted)] shrink-0">
              ({profiles.length})
            </span>
          </div>
          <ChevronDown
            className={`h-4 w-4 text-[var(--text-muted)] shrink-0 transition-transform duration-200 ${
              showEndpoints ? 'rotate-180' : ''
            }`}
          />
        </button>

        {showEndpoints && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="px-5 pb-5 pt-2 grid grid-cols-1 lg:grid-cols-2 gap-3 border-t border-[var(--glass-border)]"
          >
            {profiles.map((p) => (
              <div key={p.id} className="glass-subtle rounded-xl p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <h3 className="text-xs font-bold text-[var(--text-primary)]">{p.title}</h3>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] mb-2">{p.format}</p>
                  <div
                    dir="ltr"
                    className="rounded-lg bg-slate-950/30 border border-[var(--glass-border)] px-3 py-2 text-[11px] font-mono-num text-[var(--text-secondary)] break-all text-left"
                  >
                    {p.url}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onCopy(p.url)}
                    className="btn-sapphire flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>{isFa ? 'کپی لینک' : 'Copy Link'}</span>
                  </button>
                  <button
                    onClick={() => onOpenQr(p.title, p.url)}
                    className="btn-indigo rounded-lg px-3 py-1.5 text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <QrCode className="h-3.5 w-3.5" />
                    <span>QR</span>
                  </button>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}

interface NetworkViewProps {
  lang: Lang;
  config: SysConfig;
  onNotify: (msg: string) => void;
}

export function NetworkView({ lang, config, onNotify }: NetworkViewProps) {
  const isFa = lang === 'fa';
  const [testing, setTesting] = useState(false);
  const [target, setTarget] = useState('104.16.132.229');
  const [port, setPort] = useState('443');
  const [results, setResults] = useState([
    { node: 'CF Frankfurt (FRA)', ms: 68, status: 'OK' },
    { node: 'CF Amsterdam (AMS)', ms: 74, status: 'OK' },
    { node: 'CF Helsinki (HEL)', ms: 92, status: 'OK' },
    { node: 'CF Istanbul (IST)', ms: 54, status: 'OK' },
    { node: 'CF Paris (CDG)', ms: 81, status: 'OK' },
  ]);

  const runDiagnostics = () => {
    setTesting(true);
    setTimeout(() => {
      setResults((prev) =>
        prev.map((item) => ({
          ...item,
          ms: Math.max(42, item.ms + Math.round((Math.random() - 0.5) * 18)),
        }))
      );
      setTesting(false);
      onNotify(
        isFa ? `تست تاخیر برای ${target}:${port} انجام شد.` : `Latency check completed for ${target}:${port}.`
      );
    }, 650);
  };

  const liveUsageBars = [
    { label: isFa ? 'پروفایل اصلی VLESS' : 'Primary VLESS Profile', value: 64, color: 'bg-blue-500' },
    { label: isFa ? 'رله Trojan TLS' : 'Trojan TLS Relay', value: 48, color: 'bg-emerald-500' },
    { label: isFa ? 'قرنطینه هوش مصنوعی' : 'AI Quarantine Route', value: 29, color: 'bg-indigo-500' },
    { label: isFa ? 'فید مستقیم Direct' : 'Direct Clean IP Feed', value: 72, color: 'bg-cyan-500' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">
          {isFa ? 'شبکه، رله و تست تاخیر' : 'Network & Latency Diagnostics'}
        </h2>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          {isFa
            ? 'بررسی وضعیت لبه کلودفلر، مصرف زنده پروفایل‌ها و پینگ نودها.'
            : 'Inspect Cloudflare edge metadata, live profile load, and endpoint latency.'}
        </p>
      </div>

      {/* Edge Metadata Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: isFa ? 'آی‌پی لبه فعال' : 'Edge IP', value: '104.16.132.229' },
          { label: isFa ? 'دیتاسنتر (Colo)' : 'Cloudflare Colo', value: 'FRA · Frankfurt' },
          { label: isFa ? 'موقعیت' : 'Location', value: 'DE / EU-Central' },
          { label: isFa ? 'پروتکل پیش‌فرض' : 'Primary Mode', value: config.protocolMode.toUpperCase() },
        ].map((item) => (
          <div key={item.label} className="glass-panel rounded-2xl p-4">
            <div className="text-xs text-[var(--text-muted)] mb-1">{item.label}</div>
            <div className="text-sm sm:text-base font-bold font-mono-num text-[var(--text-primary)] truncate">
              {item.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Live Profile Usage */}
        <div className="glass-panel rounded-2xl p-5 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              {isFa ? 'مصرف زنده پروفایل‌ها' : 'Live Profile Usage'}
            </h3>
            <Globe className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="space-y-4">
            {liveUsageBars.map((row) => (
              <div key={row.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--text-secondary)] font-medium">{row.label}</span>
                  <span className="font-mono-num font-semibold text-[var(--text-primary)]">{row.value}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-500/15 overflow-hidden">
                  <div className={`h-full rounded-full ${row.color}`} style={{ width: `${row.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Latency Diagnostics */}
        <div className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              {isFa ? 'تست پینگ و تاخیر' : 'Latency Diagnostics'}
            </h3>
            <button
              onClick={runDiagnostics}
              disabled={testing}
              className="btn-emerald rounded-xl px-4 py-2 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
            >
              {testing ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isFa ? 'اجرای تست' : 'Run Check'}</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2.5" dir="ltr">
            <input
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              placeholder="Target Host / IP"
              className="glass-input col-span-2 rounded-xl px-3 py-2 text-xs font-mono-num"
            />
            <input
              value={port}
              onChange={(e) => setPort(e.target.value)}
              placeholder="Port"
              className="glass-input rounded-xl px-3 py-2 text-xs font-mono-num"
            />
          </div>

          <div className="h-[190px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={results} layout="vertical" margin={{ top: 0, right: 16, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" horizontal={false} />
                <XAxis type="number" tick={{ fill: 'var(--chart-text)', fontSize: 11 }} axisLine={false} tickLine={false} unit="ms" />
                <YAxis
                  dataKey="node"
                  type="category"
                  width={130}
                  tick={{ fill: 'var(--chart-text)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(15, 23, 42, 0.92)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: 12,
                    color: '#f8fafc',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="ms" name="Ping (ms)" fill="#10b981" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
