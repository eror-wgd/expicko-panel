import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ChevronDown,
  Copy,
  Edit3,
  ExternalLink,
  Pause,
  Play,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  Trash2,
  UserPlus,
  CalendarPlus,
} from 'lucide-react';
import type { Lang, ProtocolMode, SegMode, SubscriberUser, SysConfig } from '../../types';
import { ALL_PORTS } from '../../data/seed';

interface UsersViewProps {
  lang: Lang;
  mode: 'users' | 'add-user' | 'edit-user';
  users: SubscriberUser[];
  editingUser: SubscriberUser | null;
  config: SysConfig;
  onSetMode: (mode: 'users' | 'add-user' | 'edit-user', user?: SubscriberUser) => void;
  onSaveUser: (user: SubscriberUser, isEdit: boolean) => void;
  onTogglePause: (id: string) => void;
  onResetTraffic: (id: string) => void;
  onExtendDays: (id: string) => void;
  onDeleteRequest: (user: SubscriberUser) => void;
  onCopy: (text: string) => void;
  onOpenQr: (title: string, value: string) => void;
  onOpenSubForUser: (user: SubscriberUser) => void;
}

const emptyUser = (): SubscriberUser => ({
  id: 'u-' + Math.floor(100 + Math.random() * 900),
  name: '',
  customConfigName: '',
  totalLimitGb: 50,
  dailyLimitGb: 5,
  usedTotalGb: 0,
  usedTodayGb: 0,
  totalRequests: 0,
  todayRequests: 0,
  activeConnections: 0,
  connLimit: 3,
  expiryDays: 30,
  createdAt: new Date().toISOString().slice(0, 10),
  lastActive: 'just now',
  isPaused: false,
  disabledReason: '',
  customCleanIps: '',
  customProxyIps: '',
  assignedNodes: '',
  mainPanelUrl: '',
  nat64Prefix: '',
  protocolMode: 'both',
  customPorts: [443, 2053, 8443],
  maxConfigs: 20,
  segMode: 'off',
  segPackets: 'tlshello',
  segMaxSplit: '3',
  segLengths: '10-25,40-80',
  segDelays: '10-20',
  segManual: '',
  tlsMask: '',
  notes: '',
  dailyHistory: [
    { day: '12/12', downloadGb: 0, uploadGb: 0, requests: 0 },
    { day: '12/13', downloadGb: 0, uploadGb: 0, requests: 0 },
    { day: '12/14', downloadGb: 0, uploadGb: 0, requests: 0 },
    { day: '12/15', downloadGb: 0, uploadGb: 0, requests: 0 },
    { day: '12/16', downloadGb: 0, uploadGb: 0, requests: 0 },
    { day: '12/17', downloadGb: 0, uploadGb: 0, requests: 0 },
    { day: '12/18', downloadGb: 0, uploadGb: 0, requests: 0 },
  ],
});

export function UsersView({
  lang,
  mode,
  users,
  editingUser,
  config,
  onSetMode,
  onSaveUser,
  onTogglePause,
  onResetTraffic,
  onExtendDays,
  onDeleteRequest,
  onCopy,
  onOpenQr,
  onOpenSubForUser,
}: UsersViewProps) {
  const isFa = lang === 'fa';
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'paused' | 'disabled'>('all');

  if (mode === 'add-user' || mode === 'edit-user') {
    return (
      <UserFormView
        lang={lang}
        isEdit={mode === 'edit-user'}
        initial={mode === 'edit-user' && editingUser ? editingUser : emptyUser()}
        config={config}
        onCancel={() => onSetMode('users')}
        onSubmit={(u) => onSaveUser(u, mode === 'edit-user')}
      />
    );
  }

  const disabledUsers = users.filter((u) => u.isPaused && u.disabledReason);
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.customConfigName.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (statusFilter === 'active') return !u.isPaused && u.expiryDays >= 0;
      if (statusFilter === 'paused') return u.isPaused && !u.disabledReason;
      if (statusFilter === 'disabled') return Boolean(u.disabledReason) || u.expiryDays < 0;
      return true;
    });
  }, [users, search, statusFilter]);

  const totalTraffic = users.reduce((s, u) => s + u.usedTotalGb, 0);
  const activeCount = users.filter((u) => !u.isPaused && u.expiryDays >= 0).length;

  const getSubUrl = (u: SubscriberUser) =>
    `https://${config.customPanelUrl || 'edge.expicko-net.workers.dev'}/${config.apiRoute}/sub/${u.id}`;

  const getStatusLabel = (u: SubscriberUser) => {
    if (u.disabledReason === 'quota') return { text: isFa ? 'پایان حجم' : 'Quota Hit', cls: 'text-rose-400' };
    if (u.disabledReason === 'daily_quota') return { text: isFa ? 'سقف روزانه' : 'Daily Limit', cls: 'text-amber-400' };
    if (u.disabledReason === 'expired' || u.expiryDays < 0) return { text: isFa ? 'منقضی' : 'Expired', cls: 'text-rose-400' };
    if (u.disabledReason === 'devices') return { text: isFa ? 'محدودیت دستگاه' : 'Device Cap', cls: 'text-amber-400' };
    if (u.isPaused) return { text: isFa ? 'متوقف' : 'Paused', cls: 'text-amber-400' };
    return { text: isFa ? 'فعال' : 'Active', cls: 'text-emerald-400' };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            {isFa ? 'مدیریت کاربران و اشتراک‌ها' : 'Subscriber Directory'}
          </h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {isFa
              ? 'کنترل دقیق حجم کل، سقف روزانه، تاریخ انقضا، اتصال هم‌زمان و تنظیمات اختصاصی هر کاربر.'
              : 'Manage quotas, daily caps, expirations, connection limits, and per-user overrides.'}
          </p>
        </div>
        <button
          onClick={() => onSetMode('add-user')}
          className="btn-emerald rounded-xl px-4 py-2.5 text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <UserPlus className="h-4 w-4" />
          <span>{isFa ? 'افزودن کاربر' : 'Add User'}</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: isFa ? 'کل کاربران' : 'Total', val: users.length },
          { label: isFa ? 'فعال' : 'Active', val: activeCount },
          { label: isFa ? 'ترافیک کل' : 'Total Traffic', val: `${totalTraffic.toFixed(1)} GB` },
          { label: isFa ? 'متوقف خودکار' : 'Auto-Disabled', val: disabledUsers.length },
        ].map((k) => (
          <div key={k.label} className="glass-panel rounded-2xl p-4">
            <div className="text-xs text-[var(--text-muted)] mb-1">{k.label}</div>
            <div className="text-xl font-bold font-mono-num text-[var(--text-primary)]">{k.val}</div>
          </div>
        ))}
      </div>

      {/* Recently Disabled Users Panel */}
      {disabledUsers.length > 0 && (
        <div className="glass-panel rounded-2xl p-5 border border-rose-500/20">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              {isFa ? 'کاربران متوقف‌شده خودکار' : 'Recently Disabled Users'}
            </h3>
            <span className="text-xs font-mono-num text-rose-400">
              {disabledUsers.length} {isFa ? 'مورد' : 'items'}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {disabledUsers.map((u) => {
              const st = getStatusLabel(u);
              return (
                <div key={u.id} className="glass-subtle rounded-xl p-3.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] truncate">{u.name}</div>
                    <div className={`text-xs mt-0.5 ${st.cls}`}>{st.text}</div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => onResetTraffic(u.id)}
                      className="btn-amber rounded-lg px-2.5 py-1.5 text-[11px] font-semibold"
                    >
                      {isFa ? 'ریست' : 'Reset'}
                    </button>
                    <button
                      onClick={() => onExtendDays(u.id)}
                      className="btn-sapphire rounded-lg px-2.5 py-1.5 text-[11px] font-semibold"
                    >
                      +30d
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Search & Status Filter */}
      <div className="glass-panel rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isFa ? 'جستجو با نام، تگ یا شناسه…' : 'Search by name, alias, or ID…'}
            className="glass-input w-full rounded-xl ps-10 pe-4 py-2 text-sm"
          />
        </div>
        <div className="inline-flex items-center gap-1 p-1 rounded-xl glass-subtle overflow-x-auto">
          {(
            [
              { id: 'all', fa: 'همه', en: 'All' },
              { id: 'active', fa: 'فعال', en: 'Active' },
              { id: 'paused', fa: 'متوقف', en: 'Paused' },
              { id: 'disabled', fa: 'سقف/منقضی', en: 'Disabled' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              onClick={() => setStatusFilter(f.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                statusFilter === f.id
                  ? 'bg-blue-600 text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {isFa ? f.fa : f.en}
            </button>
          ))}
        </div>
      </div>

      {/* Subscriber Cards Grid with Glowing Area Usage Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredUsers.map((u, idx) => {
          const st = getStatusLabel(u);
          const totalPct =
            u.totalLimitGb > 0 ? Math.min(100, Math.round((u.usedTotalGb / u.totalLimitGb) * 100)) : 24;
          const remainingGb =
            u.totalLimitGb > 0 ? Math.max(0, u.totalLimitGb - u.usedTotalGb).toFixed(1) : '∞';
          const dailyPct =
            u.dailyLimitGb > 0 ? Math.min(100, Math.round((u.usedTodayGb / u.dailyLimitGb) * 100)) : 16;

          const chartColor =
            u.disabledReason === 'quota' || u.disabledReason === 'expired' || totalPct > 90
              ? '#fb7185'
              : u.isPaused || totalPct > 70
                ? '#fbbf24'
                : '#38bdf8';
          const glowColor =
            u.disabledReason === 'quota' || u.disabledReason === 'expired' || totalPct > 90
              ? '#f43f5e'
              : u.isPaused || totalPct > 70
                ? '#f59e0b'
                : '#0ea5e9';
          const safeId = u.id.replace(/[^a-zA-Z0-9_-]/g, '');
          const gradId = `u-grad-${safeId}`;
          const glowId = `u-glow-${safeId}`;

          const chartData = u.dailyHistory.map((d) => ({
            day: d.day,
            total: Number((d.downloadGb + d.uploadGb).toFixed(2)),
            dl: d.downloadGb,
            ul: d.uploadGb,
          }));

          return (
            <motion.div
              key={u.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.32, delay: Math.min(idx * 0.05, 0.25), ease: [0.16, 1, 0.3, 1] }}
              className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-white/25 transition-colors"
            >
              {/* Card Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-base font-bold text-[var(--text-primary)] truncate">{u.name}</div>
                  <div className="text-xs text-[var(--text-muted)] font-mono-num mt-0.5 truncate">
                    {u.customConfigName || u.id} · {u.activeConnections}/{u.connLimit || '∞'} ·{' '}
                    {u.expiryDays === 0 ? '∞' : `${u.expiryDays}d`}
                  </div>
                </div>
                <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${st.cls}`}>{st.text}</span>
              </div>

              {/* Glowing Area Chart (dimmed axes & grid, vivid glowing primary curve) */}
              <div className="glass-subtle rounded-xl p-3.5 space-y-2.5">
                <div className="flex items-baseline justify-between gap-2 text-xs px-0.5">
                  <span className="font-medium text-[var(--text-muted)]">
                    {isFa ? 'روند مصرف (۱۴ روزه)' : '14-Day Usage Flow'}
                  </span>
                  <span className="font-mono-num text-[var(--text-primary)] font-bold">
                    {u.usedTotalGb.toFixed(1)}
                    <span className="text-[var(--text-muted)] font-normal">
                      {' '}
                      / {u.totalLimitGb > 0 ? `${u.totalLimitGb} GB` : '∞'}
                    </span>
                  </span>
                </div>

                <div className="h-[118px] w-full" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 8, right: 6, left: -26, bottom: 0 }}>
                      <defs>
                        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={chartColor} stopOpacity={0.38} />
                          <stop offset="85%" stopColor={glowColor} stopOpacity={0.04} />
                          <stop offset="100%" stopColor={glowColor} stopOpacity={0} />
                        </linearGradient>
                        <filter id={glowId} x="-15%" y="-35%" width="130%" height="170%">
                          <feGaussianBlur stdDeviation="3.2" result="blur" />
                          <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                          </feMerge>
                        </filter>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 4"
                        stroke="rgba(148, 163, 184, 0.1)"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="day"
                        tick={{ fill: 'rgba(148, 163, 184, 0.4)', fontSize: 9 }}
                        axisLine={false}
                        tickLine={false}
                        interval="preserveStartEnd"
                        minTickGap={28}
                      />
                      <YAxis
                        tick={{ fill: 'rgba(148, 163, 184, 0.34)', fontSize: 9 }}
                        axisLine={false}
                        tickLine={false}
                        width={36}
                      />
                      <Tooltip
                        cursor={{ stroke: 'rgba(148,163,184,0.22)', strokeDasharray: '3 3' }}
                        contentStyle={{
                          background: 'rgba(9, 14, 26, 0.92)',
                          border: '1px solid rgba(255,255,255,0.12)',
                          borderRadius: 10,
                          color: '#f8fafc',
                          fontSize: 11,
                          padding: '6px 10px',
                        }}
                        formatter={(val) => [`${val} GB`, isFa ? 'مصرف' : 'Usage']}
                      />
                      <Area
                        type="monotone"
                        dataKey="total"
                        stroke={chartColor}
                        strokeWidth={2.75}
                        fill={`url(#${gradId})`}
                        filter={`url(#${glowId})`}
                        isAnimationActive={true}
                        animationDuration={700}
                        activeDot={{ r: 4, fill: chartColor, stroke: '#ffffff', strokeWidth: 1.5 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono-num text-[var(--text-muted)] pt-1.5 border-t border-[var(--glass-border)]">
                  <span>
                    {totalPct}% · {isFa ? `باقی ${remainingGb} GB` : `${remainingGb} GB left`}
                  </span>
                  <span>
                    {isFa ? 'امروز' : 'Today'} {u.usedTodayGb.toFixed(1)}/{u.dailyLimitGb || '∞'}G ({dailyPct}%)
                  </span>
                </div>
              </div>

              {/* Action Buttons Directly Underneath the Usage Chart */}
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => onCopy(getSubUrl(u))}
                    className="btn-sapphire rounded-xl py-2 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Copy className="h-3.5 w-3.5 shrink-0" />
                    <span>{isFa ? 'کپی ساب' : 'Copy Sub'}</span>
                  </button>
                  <button
                    onClick={() => onOpenSubForUser(u)}
                    className="btn-indigo rounded-xl py-2 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    <span>{isFa ? 'نمودار و ساب' : 'Usage Page'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-6 gap-1.5">
                  <button
                    onClick={() => onOpenQr(u.name, getSubUrl(u))}
                    title="QR"
                    className="btn-frost rounded-lg py-2 flex items-center justify-center"
                  >
                    <QrCode className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => onTogglePause(u.id)}
                    title={u.isPaused ? (isFa ? 'فعال‌سازی' : 'Resume') : isFa ? 'توقف' : 'Pause'}
                    className={`${u.isPaused ? 'btn-emerald' : 'btn-amber'} rounded-lg py-2 flex items-center justify-center`}
                  >
                    {u.isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    onClick={() => onExtendDays(u.id)}
                    title={isFa ? 'تمدید ۳۰ روز' : 'Extend 30d'}
                    className="btn-frost rounded-lg py-2 flex items-center justify-center"
                  >
                    <CalendarPlus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => onResetTraffic(u.id)}
                    title={isFa ? 'ریست ترافیک' : 'Reset traffic'}
                    className="btn-frost rounded-lg py-2 flex items-center justify-center"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => onSetMode('edit-user', u)}
                    title={isFa ? 'ویرایش' : 'Edit'}
                    className="btn-frost rounded-lg py-2 flex items-center justify-center"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteRequest(u)}
                    title={isFa ? 'حذف' : 'Delete'}
                    className="btn-rose rounded-lg py-2 flex items-center justify-center"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}

        {filteredUsers.length === 0 && (
          <div className="md:col-span-2 xl:col-span-3 glass-panel rounded-2xl p-10 text-center text-sm text-[var(--text-muted)]">
            {isFa ? 'کاربری با این فیلتر پیدا نشد.' : 'No subscribers match your filter.'}
          </div>
        )}
      </div>
    </div>
  );
}

function UserFormView({
  lang,
  isEdit,
  initial,
  config,
  onCancel,
  onSubmit,
}: {
  lang: Lang;
  isEdit: boolean;
  initial: SubscriberUser;
  config: SysConfig;
  onCancel: () => void;
  onSubmit: (u: SubscriberUser) => void;
}) {
  const isFa = lang === 'fa';
  const [form, setForm] = useState<SubscriberUser>(initial);
  const [openNet, setOpenNet] = useState(false);
  const [openAdv, setOpenAdv] = useState(false);
  const [openSeg, setOpenSeg] = useState(false);
  const [helperIp, setHelperIp] = useState('');
  const [helperName, setHelperName] = useState('');

  const addHelperIp = () => {
    if (!helperIp.trim()) return;
    const line = helperName.trim() ? `${helperIp.trim()}#${helperName.trim()}` : helperIp.trim();
    setForm((prev) => ({
      ...prev,
      customCleanIps: prev.customCleanIps ? `${prev.customCleanIps}\n${line}` : line,
    }));
    setHelperIp('');
    setHelperName('');
  };

  const togglePort = (port: number) => {
    setForm((prev) => ({
      ...prev,
      customPorts: prev.customPorts.includes(port)
        ? prev.customPorts.filter((p) => p !== port)
        : [...prev.customPorts, port],
    }));
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!form.name.trim()) return;
        onSubmit(form);
      }}
      className="space-y-6 max-w-4xl"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            {isEdit
              ? isFa
                ? `ویرایش اشتراک «${initial.name}»`
                : `Edit Subscriber: ${initial.name}`
              : isFa
                ? 'ساخت کاربر جدید'
                : 'Add New User'}
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            {isFa
              ? 'مقدار ۰ برای حجم، سقف روزانه، انقضا یا تعداد اتصال به معنای نامحدود است.'
              : 'Set 0 for traffic, daily cap, expiration, or connection limit for unlimited access.'}
          </p>
        </div>
        <button type="button" onClick={onCancel} className="btn-frost rounded-xl px-4 py-2 text-xs font-medium">
          {isFa ? 'بازگشت' : 'Back'}
        </button>
      </div>

      {/* 01. Basic Info */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <h3 className="text-sm font-bold text-[var(--text-primary)]">
          {isFa ? '01. اطلاعات پایه' : '01. Basic Info'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
              {isFa ? 'نام کاربر *' : 'Name *'}
            </label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder={isFa ? 'مثلاً محمد رضایی' : 'e.g. Ali Rezaei'}
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
              {isFa ? 'نام اختصاصی کانفیگ' : 'Custom Config Name'}
            </label>
            <input
              dir="ltr"
              value={form.customConfigName}
              onChange={(e) => setForm({ ...form, customConfigName: e.target.value })}
              placeholder="Ali-VIP"
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm font-mono-num"
            />
          </div>
        </div>
      </div>

      {/* 02. Limits */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <h3 className="text-sm font-bold text-[var(--text-primary)]">
          {isFa ? '02. محدودیت‌ها و سهمیه' : '02. Limits'}
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
              {isFa ? 'حجم کل (GB)' : 'Traffic Limit (GB)'}
            </label>
            <input
              dir="ltr"
              type="number"
              min={0}
              value={form.totalLimitGb}
              onChange={(e) => setForm({ ...form, totalLimitGb: Number(e.target.value) })}
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm font-mono-num"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
              {isFa ? 'سقف روزانه (GB)' : 'Daily Limit (GB)'}
            </label>
            <input
              dir="ltr"
              type="number"
              min={0}
              value={form.dailyLimitGb}
              onChange={(e) => setForm({ ...form, dailyLimitGb: Number(e.target.value) })}
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm font-mono-num"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
              {isFa ? 'انقضا (روز)' : 'Expiration (Days)'}
            </label>
            <input
              dir="ltr"
              type="number"
              min={0}
              value={form.expiryDays}
              onChange={(e) => setForm({ ...form, expiryDays: Number(e.target.value) })}
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm font-mono-num"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
              {isFa ? 'محدودیت اتصال' : 'Connection Limit'}
            </label>
            <input
              dir="ltr"
              type="number"
              min={0}
              value={form.connLimit}
              onChange={(e) => setForm({ ...form, connLimit: Number(e.target.value) })}
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm font-mono-num"
            />
          </div>
        </div>
      </div>

      {/* Network Overrides Accordion */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setOpenNet(!openNet)}
          className="w-full px-5 py-4 flex items-center justify-between text-sm font-bold text-[var(--text-primary)]"
        >
          <span>{isFa ? 'تنظیمات شبکه اختصاصی (اختیاری)' : 'Network Overrides (Optional)'}</span>
          <ChevronDown className={`h-4 w-4 transition-transform ${openNet ? 'rotate-180' : ''}`} />
        </button>
        {openNet && (
          <div className="px-5 pb-5 space-y-4 border-t border-[var(--glass-border)] pt-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5" dir="ltr">
              <input
                value={helperIp}
                onChange={(e) => setHelperIp(e.target.value)}
                placeholder="Clean IP (e.g. 104.16.132.229)"
                className="glass-input rounded-xl px-3 py-2 text-xs font-mono-num"
              />
              <input
                value={helperName}
                onChange={(e) => setHelperName(e.target.value)}
                placeholder="Label (e.g. DE-Fast)"
                className="glass-input rounded-xl px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={addHelperIp}
                className="btn-sapphire rounded-xl px-3 py-2 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{isFa ? 'افزودن IP' : 'Add Clean IP'}</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
                  {isFa ? 'آی‌پی‌های تمیز' : 'Clean IPs'}
                </label>
                <textarea
                  dir="ltr"
                  rows={3}
                  value={form.customCleanIps}
                  onChange={(e) => setForm({ ...form, customCleanIps: e.target.value })}
                  className="glass-input w-full rounded-xl px-3.5 py-2 text-xs font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
                  {isFa ? 'پراکسی آی‌پی‌ها' : 'Proxy IPs'}
                </label>
                <textarea
                  dir="ltr"
                  rows={3}
                  value={form.customProxyIps}
                  onChange={(e) => setForm({ ...form, customProxyIps: e.target.value })}
                  className="glass-input w-full rounded-xl px-3.5 py-2 text-xs font-mono-num"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
                  {isFa ? 'نودهای تخصیص‌یافته' : 'Assigned Nodes'}
                </label>
                <input
                  value={form.assignedNodes}
                  onChange={(e) => setForm({ ...form, assignedNodes: e.target.value })}
                  placeholder={config.linkedNodes.map((n) => n.name).join(', ')}
                  className="glass-input w-full rounded-xl px-3.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
                  {isFa ? 'آدرس پنل اصلی' : 'Main Panel URL'}
                </label>
                <input
                  dir="ltr"
                  value={form.mainPanelUrl}
                  onChange={(e) => setForm({ ...form, mainPanelUrl: e.target.value })}
                  placeholder={config.customPanelUrl}
                  className="glass-input w-full rounded-xl px-3.5 py-2 text-xs font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
                  {isFa ? 'پیشوند NAT64' : 'NAT64 Prefix'}
                </label>
                <input
                  dir="ltr"
                  value={form.nat64Prefix}
                  onChange={(e) => setForm({ ...form, nat64Prefix: e.target.value })}
                  placeholder={config.nat64Prefix}
                  className="glass-input w-full rounded-xl px-3.5 py-2 text-xs font-mono-num"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Advanced Overrides Accordion */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setOpenAdv(!openAdv)}
          className="w-full px-5 py-4 flex items-center justify-between text-sm font-bold text-[var(--text-primary)]"
        >
          <span>{isFa ? 'پروتکل، پورت‌ها و سقف کانفیگ' : 'Protocol, Ports & Max Configs'}</span>
          <ChevronDown className={`h-4 w-4 transition-transform ${openAdv ? 'rotate-180' : ''}`} />
        </button>
        {openAdv && (
          <div className="px-5 pb-5 space-y-4 border-t border-[var(--glass-border)] pt-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
                  {isFa ? 'حالت پروتکل' : 'Protocol Mode'}
                </label>
                <select
                  value={form.protocolMode}
                  onChange={(e) => setForm({ ...form, protocolMode: e.target.value as ProtocolMode })}
                  className="glass-input w-full rounded-xl px-3.5 py-2 text-xs"
                >
                  <option value="both">VLESS + Trojan</option>
                  <option value="vless">VLESS</option>
                  <option value="trojan">Trojan</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
                  {isFa ? 'حداکثر تعداد کانفیگ' : 'Max Configs'}
                </label>
                <input
                  dir="ltr"
                  type="number"
                  min={1}
                  value={form.maxConfigs}
                  onChange={(e) => setForm({ ...form, maxConfigs: Number(e.target.value) })}
                  className="glass-input w-full rounded-xl px-3.5 py-2 text-xs font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
                  {isFa ? 'ماسک TLS (اختیاری)' : 'TLS Mask (Optional)'}
                </label>
                <input
                  dir="ltr"
                  value={form.tlsMask}
                  onChange={(e) => setForm({ ...form, tlsMask: e.target.value })}
                  placeholder="speed.cloudflare.com"
                  className="glass-input w-full rounded-xl px-3.5 py-2 text-xs font-mono-num"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-2">
                {isFa ? 'پورت‌های فعال' : 'Custom Ports'}
              </label>
              <div className="flex flex-wrap gap-2" dir="ltr">
                {ALL_PORTS.map((port) => {
                  const active = form.customPorts.includes(port);
                  return (
                    <button
                      key={port}
                      type="button"
                      onClick={() => togglePort(port)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-mono-num font-semibold border transition-colors ${
                        active
                          ? 'bg-blue-600/25 border-blue-500/60 text-blue-300'
                          : 'glass-subtle text-[var(--text-muted)]'
                      }`}
                    >
                      {port}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Fragment / Segmentation Builder */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setOpenSeg(!openSeg)}
          className="w-full px-5 py-4 flex items-center justify-between text-sm font-bold text-[var(--text-primary)]"
        >
          <span>{isFa ? 'تنظیمات فرگمنت (Segmentation Builder)' : 'Fragment / Segmentation Builder'}</span>
          <ChevronDown className={`h-4 w-4 transition-transform ${openSeg ? 'rotate-180' : ''}`} />
        </button>
        {openSeg && (
          <div className="px-5 pb-5 space-y-4 border-t border-[var(--glass-border)] pt-4">
            <select
              value={form.segMode}
              onChange={(e) => setForm({ ...form, segMode: e.target.value as SegMode })}
              className="glass-input rounded-xl px-3.5 py-2 text-xs"
            >
              <option value="off">{isFa ? 'خاموش (پیش‌فرض)' : 'Disabled (Default)'}</option>
              <option value="builder">{isFa ? 'سازنده هوشمند' : 'Smart Builder'}</option>
              <option value="manual">{isFa ? 'دستی (Classic / JSON)' : 'Classic / JSON Manual'}</option>
            </select>
            {form.segMode === 'builder' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" dir="ltr">
                <div>
                  <label className="block text-[11px] text-[var(--text-muted)] mb-1">packets</label>
                  <input
                    value={form.segPackets}
                    onChange={(e) => setForm({ ...form, segPackets: e.target.value })}
                    className="glass-input w-full rounded-xl px-3 py-2 text-xs font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[var(--text-muted)] mb-1">maxSplit</label>
                  <input
                    value={form.segMaxSplit}
                    onChange={(e) => setForm({ ...form, segMaxSplit: e.target.value })}
                    className="glass-input w-full rounded-xl px-3 py-2 text-xs font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[var(--text-muted)] mb-1">lengths (comma)</label>
                  <input
                    value={form.segLengths}
                    onChange={(e) => setForm({ ...form, segLengths: e.target.value })}
                    className="glass-input w-full rounded-xl px-3 py-2 text-xs font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[var(--text-muted)] mb-1">delays (comma)</label>
                  <input
                    value={form.segDelays}
                    onChange={(e) => setForm({ ...form, segDelays: e.target.value })}
                    className="glass-input w-full rounded-xl px-3 py-2 text-xs font-mono-num"
                  />
                </div>
              </div>
            )}
            {form.segMode === 'manual' && (
              <textarea
                dir="ltr"
                rows={3}
                value={form.segManual}
                onChange={(e) => setForm({ ...form, segManual: e.target.value })}
                placeholder='{"packets":"tlshello","length":"10-20","interval":"10-20"}'
                className="glass-input w-full rounded-xl px-3.5 py-2 text-xs font-mono-num"
              />
            )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-3">
        <button type="button" onClick={onCancel} className="btn-frost rounded-xl px-5 py-2.5 text-sm font-medium">
          {isFa ? 'انصراف' : 'Cancel'}
        </button>
        <button type="submit" className="btn-emerald rounded-xl px-6 py-2.5 text-sm font-semibold">
          {isEdit ? (isFa ? 'ذخیره تغییرات' : 'Save Changes') : isFa ? 'ایجاد کاربر' : 'Create User'}
        </button>
      </div>
    </form>
  );
}
