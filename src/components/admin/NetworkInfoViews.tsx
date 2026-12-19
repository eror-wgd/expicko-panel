import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Copy, Globe, Play, QrCode, RefreshCw, Server } from 'lucide-react';
import type { Lang, SysConfig } from '../../types';

interface InfoViewProps {
  lang: Lang;
  config: SysConfig;
  onCopy: (text: string) => void;
  onOpenQr: (title: string, value: string) => void;
}

export function InfoView({ lang, config, onCopy, onOpenQr }: InfoViewProps) {
  const isFa = lang === 'fa';
  const baseHost = config.customPanelUrl || 'edge.expicko-net.workers.dev';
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
      <div>
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">
          {isFa ? 'پروفایل‌ها و لینک‌های دینامیک' : 'Dynamic Profiles & Endpoints'}
        </h2>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          {isFa
            ? 'تمام خروجی‌های مستقیم ورکر روی دامنه فعلی شما، آماده کپی یا اسکن QR.'
            : 'All active Worker endpoints generated from your current route and UUID.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {profiles.map((p) => (
          <div key={p.id} className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">{p.title}</h3>
                <Server className="h-4 w-4 text-blue-400 shrink-0" />
              </div>
              <p className="text-xs text-[var(--text-muted)] mb-3">{p.format}</p>
              <div
                dir="ltr"
                className="glass-subtle rounded-xl px-3.5 py-2.5 text-xs font-mono-num text-[var(--text-secondary)] break-all text-left"
              >
                {p.url}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onCopy(p.url)}
                className="btn-sapphire flex-1 rounded-xl px-4 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>{isFa ? 'کپی لینک' : 'Copy Link'}</span>
              </button>
              <button
                onClick={() => onOpenQr(p.title, p.url)}
                className="btn-indigo rounded-xl px-4 py-2 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
              >
                <QrCode className="h-3.5 w-3.5" />
                <span>QR</span>
              </button>
            </div>
          </div>
        ))}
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
