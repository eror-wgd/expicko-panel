import React, { useState } from 'react';
import { Copy, RotateCcw, Send } from 'lucide-react';
import type { Lang, SubscriberUser, SysConfig } from '../types';
import { SUPPORT_TG_LABEL, SUPPORT_TG_URL, upgradedTelegramWorkerSnippet } from '../data/seed';

type BotScreen =
  | 'main'
  | 'dashboard'
  | 'users'
  | 'detail'
  | 'disabled'
  | 'settings'
  | 'advanced'
  | 'logs'
  | 'panic';

interface BotButton {
  text: string;
  style?: 'primary' | 'success' | 'danger';
  onClick?: () => void;
  href?: string;
}

interface TelegramBotPreviewProps {
  lang: Lang;
  users: SubscriberUser[];
  config: SysConfig;
  onCopy: (text: string) => void;
  onToggleKillSwitch: () => void;
}

const makeBar = (used: number, total: number, size = 10) => {
  if (!total || total <= 0) return '━━━━━━━━━━  ∞';
  const ratio = Math.min(1, Math.max(0, used / total));
  const filled = Math.round(ratio * size);
  return '▰'.repeat(filled) + '▱'.repeat(size - filled) + `  ${Math.round(ratio * 100)}%`;
};

export function TelegramBotPreview({
  lang,
  users,
  config,
  onCopy,
  onToggleKillSwitch,
}: TelegramBotPreviewProps) {
  const [botLang, setBotLang] = useState<Lang>(lang);
  const [screen, setScreen] = useState<BotScreen>('main');
  const [selectedUserId, setSelectedUserId] = useState<string>(users[0]?.id || 'u-101');
  const isFa = botLang === 'fa';

  const activeUsers = users.filter((u) => !u.isPaused && u.expiryDays >= 0);
  const disabledUsers = users.filter((u) => u.isPaused && u.disabledReason);
  const selectedUser = users.find((u) => u.id === selectedUserId) || users[0];
  const totalUsed = users.reduce((s, u) => s + u.usedTotalGb, 0);
  const todayUsed = users.reduce((s, u) => s + u.usedTodayGb, 0);

  const btnStyleClass = (style?: 'primary' | 'success' | 'danger') => {
    if (style === 'primary') {
      return 'bg-[#2b6ef2]/85 hover:bg-[#2b6ef2] text-white border border-blue-300/30';
    }
    if (style === 'success') {
      return 'bg-[#179d65]/85 hover:bg-[#179d65] text-white border border-emerald-300/30';
    }
    if (style === 'danger') {
      return 'bg-[#d9364f]/85 hover:bg-[#d9364f] text-white border border-rose-300/30';
    }
    return 'bg-white/12 hover:bg-white/20 text-white border border-white/15';
  };

  let messageTitle = '';
  let messageLines: string[] = [];
  let rows: BotButton[][] = [];

  if (screen === 'main') {
    messageTitle = isFa ? 'ExPICKO Panel  ·  مدیریت لبه کلودفلر' : 'ExPICKO Panel  ·  Cloudflare Edge Control';
    messageLines = isFa
      ? [
          `نود فعال: ${config.name}`,
          `وضعیت سرویس: ${config.killSwitch ? 'متوقف اضطراری' : 'در حال سرویس‌دهی'}`,
          `کاربران: ${users.length} نفر (${activeUsers.length} فعال · ${disabledUsers.length} متوقف خودکار)`,
          `مصرف امروز: ${todayUsed.toFixed(2)} GB`,
        ]
      : [
          `Active Node: ${config.name}`,
          `Status: ${config.killSwitch ? 'Paused (Kill Switch)' : 'Operational'}`,
          `Subscribers: ${users.length} (${activeUsers.length} active · ${disabledUsers.length} auto-disabled)`,
          `Today Traffic: ${todayUsed.toFixed(2)} GB`,
        ];
    rows = [
      [
        { text: isFa ? 'فهرست کاربران' : 'Subscribers', style: 'primary', onClick: () => setScreen('users') },
        { text: isFa ? 'آمار و نمودار' : 'Live Stats', style: 'success', onClick: () => setScreen('dashboard') },
      ],
      [
        { text: isFa ? 'متوقف‌شده‌ها' : 'Disabled Users', style: disabledUsers.length > 0 ? 'danger' : undefined, onClick: () => setScreen('disabled') },
        { text: isFa ? 'تنظیمات' : 'Settings', onClick: () => setScreen('settings') },
      ],
      [
        { text: isFa ? 'پیشرفته' : 'Advanced', onClick: () => setScreen('advanced') },
        { text: isFa ? 'گزارش‌ها' : 'Logs', onClick: () => setScreen('logs') },
      ],
      [
        { text: isFa ? 'English' : 'فارسی', onClick: () => setBotLang(isFa ? 'en' : 'fa') },
        {
          text: config.killSwitch
            ? isFa
              ? 'از سرگیری پنل'
              : 'Resume Panel'
            : isFa
              ? 'توقف اضطراری'
              : 'Kill Switch',
          style: config.killSwitch ? 'success' : 'danger',
          onClick: () => setScreen('panic'),
        },
      ],
      [
        { text: SUPPORT_TG_LABEL, style: 'primary', href: SUPPORT_TG_URL },
      ],
    ];
  } else if (screen === 'dashboard') {
    messageTitle = isFa ? 'آمار زنده ExPICKO Panel' : 'ExPICKO Live Telemetry';
    messageLines = isFa
      ? [
          `ترافیک کل: ${totalUsed.toFixed(1)} GB`,
          `ترافیک امروز: ${todayUsed.toFixed(2)} GB`,
          `کاربران فعال: ${makeBar(activeUsers.length, users.length, 10)}`,
          `نودهای آنلاین: ${config.linkedNodes.filter((n) => n.online).length}/${config.linkedNodes.length}`,
        ]
      : [
          `Total Traffic: ${totalUsed.toFixed(1)} GB`,
          `Today Traffic: ${todayUsed.toFixed(2)} GB`,
          `Active Ratio: ${makeBar(activeUsers.length, users.length, 10)}`,
          `Online Nodes: ${config.linkedNodes.filter((n) => n.online).length}/${config.linkedNodes.length}`,
        ];
    rows = [
      [{ text: isFa ? 'به‌روزرسانی آمار' : 'Refresh', style: 'success', onClick: () => setScreen('dashboard') }],
      [{ text: isFa ? 'بازگشت به منوی اصلی' : 'Back to Menu', style: 'primary', onClick: () => setScreen('main') }],
    ];
  } else if (screen === 'users') {
    messageTitle = isFa ? `فهرست کاربران (${users.length})` : `Subscribers (${users.length})`;
    messageLines = isFa
      ? ['برای مشاهده نمودار مصرف، ریست حجم یا تمدید، روی نام هر کاربر بزنید:']
      : ['Tap any subscriber to inspect usage, reset quota, or extend expiry:'];
    rows = [
      ...users.slice(0, 5).map((u) => [
        {
          text: `${u.name} · ${u.usedTotalGb.toFixed(1)}/${u.totalLimitGb || '∞'} GB`,
          style: (u.isPaused ? 'danger' : 'primary') as 'danger' | 'primary',
          onClick: () => {
            setSelectedUserId(u.id);
            setScreen('detail');
          },
        },
      ]),
      [{ text: isFa ? 'بازگشت' : 'Back', onClick: () => setScreen('main') }],
    ];
  } else if (screen === 'detail') {
    messageTitle = `${selectedUser.name}  (${selectedUser.customConfigName || selectedUser.id})`;
    messageLines = isFa
      ? [
          `وضعیت: ${selectedUser.isPaused ? 'متوقف' : 'فعال'}`,
          `حجم کل: ${selectedUser.usedTotalGb.toFixed(1)} / ${selectedUser.totalLimitGb || '∞'} GB`,
          `${makeBar(selectedUser.usedTotalGb, selectedUser.totalLimitGb, 12)}`,
          `مصرف امروز: ${selectedUser.usedTodayGb.toFixed(2)} / ${selectedUser.dailyLimitGb || '∞'} GB`,
          `انقضا: ${selectedUser.expiryDays === 0 ? 'نامحدود' : `${selectedUser.expiryDays} روز`}`,
        ]
      : [
          `Status: ${selectedUser.isPaused ? 'Paused' : 'Active'}`,
          `Total: ${selectedUser.usedTotalGb.toFixed(1)} / ${selectedUser.totalLimitGb || '∞'} GB`,
          `${makeBar(selectedUser.usedTotalGb, selectedUser.totalLimitGb, 12)}`,
          `Today: ${selectedUser.usedTodayGb.toFixed(2)} / ${selectedUser.dailyLimitGb || '∞'} GB`,
          `Expiry: ${selectedUser.expiryDays === 0 ? 'Unlimited' : `${selectedUser.expiryDays} days`}`,
        ];
    rows = [
      [
        { text: isFa ? 'کپی لینک اشتراک' : 'Copy Sub Link', style: 'primary', onClick: () => onCopy(`https://${config.customPanelUrl}/${config.apiRoute}/sub/${selectedUser.id}`) },
        { text: isFa ? 'تمدید +30 روز' : 'Extend +30d', style: 'success', onClick: () => setScreen('detail') },
      ],
      [
        { text: isFa ? 'بازگشت به لیست' : 'Back to List', onClick: () => setScreen('users') },
        { text: isFa ? 'منوی اصلی' : 'Main Menu', onClick: () => setScreen('main') },
      ],
    ];
  } else if (screen === 'disabled') {
    messageTitle = isFa ? `کاربران متوقف خودکار (${disabledUsers.length})` : `Auto-Disabled (${disabledUsers.length})`;
    messageLines = disabledUsers.map(
      (u) => `• ${u.name} — ${u.disabledReason === 'quota' ? (isFa ? 'پایان حجم' : 'Quota') : u.disabledReason === 'daily_quota' ? (isFa ? 'سقف روزانه' : 'Daily Limit') : isFa ? 'منقضی' : 'Expired'}`
    );
    if (messageLines.length === 0) messageLines = [isFa ? 'همه کاربران در وضعیت نرمال هستند.' : 'No disabled users.'];
    rows = [[{ text: isFa ? 'بازگشت' : 'Back', style: 'primary', onClick: () => setScreen('main') }]];
  } else if (screen === 'settings') {
    messageTitle = isFa ? 'تنظیمات سریع ربات' : 'Quick Settings';
    messageLines = [
      `Protocol: ${config.protocolMode.toUpperCase()}`,
      `Active Ports: ${config.activePorts.join(', ')}`,
      `Auto-Update: ${config.autoUpdate ? 'ON' : 'OFF'} (${config.updateFormat})`,
      `Repo: ${config.githubRepo}`,
    ];
    rows = [
      [
        { text: 'VLESS', style: config.protocolMode === 'vless' ? 'success' : undefined, onClick: () => {} },
        { text: 'Trojan', style: config.protocolMode === 'trojan' ? 'success' : undefined, onClick: () => {} },
        { text: 'Both', style: config.protocolMode === 'both' ? 'primary' : undefined, onClick: () => {} },
      ],
      [{ text: isFa ? 'بازگشت' : 'Back', style: 'primary', onClick: () => setScreen('main') }],
    ];
  } else if (screen === 'advanced') {
    messageTitle = isFa ? 'ماژول‌های پیشرفته' : 'Advanced Controls';
    messageLines = [
      `TLS FP: ${config.tlsFingerprint} · TFO: ${config.tfoEnabled ? 'ON' : 'OFF'} · ECH: ${config.echEnabled ? 'ON' : 'OFF'}`,
      `Clean IPs: ${config.cleanIps.split('\n').filter(Boolean).length}`,
      `Linked Nodes: ${config.linkedNodes.length}`,
    ];
    rows = [[{ text: isFa ? 'بازگشت' : 'Back', style: 'primary', onClick: () => setScreen('main') }]];
  } else if (screen === 'logs') {
    messageTitle = isFa ? 'آخرین رویدادها' : 'Recent Logs';
    messageLines = isFa
      ? [
          '22:28 · دریافت آمار پنل از طریق دکمه تعاملی',
          '22:19 · توقف خودکار کاربر به علت سقف روزانه',
          '21:54 · قرنطینه هوشمند ترافیک AI روی نود HEL',
        ]
      : [
          '22:28 · Stats fetched via inline button',
          '22:19 · Auto-pause triggered (daily quota)',
          '21:54 · AI quarantine enabled on HEL node',
        ];
    rows = [[{ text: isFa ? 'بازگشت' : 'Back', style: 'primary', onClick: () => setScreen('main') }]];
  } else {
    messageTitle = isFa ? 'تایید توقف اضطراری پنل' : 'Confirm Emergency Pause';
    messageLines = isFa
      ? ['آیا مطمئن هستید؟ با تایید این گزینه، تمام اتصال‌های فعال ورکر تا زمان فعال‌سازی دوباره قطع می‌شوند.']
      : ['Are you sure? Active connections will be paused until you restore service.'];
    rows = [
      [
        {
          text: config.killSwitch
            ? isFa
              ? 'بله، فعال کن'
              : 'Yes, Resume'
            : isFa
              ? 'بله، متوقف کن'
              : 'Yes, Pause',
          style: config.killSwitch ? 'success' : 'danger',
          onClick: () => {
            onToggleKillSwitch();
            setScreen('main');
          },
        },
        { text: isFa ? 'انصراف' : 'Cancel', onClick: () => setScreen('main') },
      ],
    ];
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            {isFa ? 'پیش‌نمایش و کد آپدیت‌شده ربات تلگرام' : 'Upgraded Telegram Bot & Code'}
          </h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {isFa
              ? 'دیالوگ‌های تمیز، نوار پیشرفت متنی و دکمه‌های رنگی پیشرفته (primary / success / danger).'
              : 'Refined HTML dialogs, progress bars, and colored Telegram Bot API inline buttons.'}
          </p>
        </div>
        <button
          onClick={() => setScreen('main')}
          className="btn-frost rounded-xl px-4 py-2 text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{isFa ? 'بازنشانی شبیه‌ساز' : 'Reset Simulator'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Interactive Telegram Phone Simulator */}
        <div className="xl:col-span-5 glass-panel rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-[var(--glass-border)]">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white font-bold text-sm">
                EP
              </div>
              <div>
                <div className="text-sm font-bold text-[var(--text-primary)]">ExPICKO Bot</div>
                <div className="text-[11px] text-emerald-400">bot · interactive preview</div>
              </div>
            </div>
            <button
              onClick={() => setBotLang(isFa ? 'en' : 'fa')}
              className="btn-frost rounded-lg px-2.5 py-1 text-[11px] font-semibold"
            >
              {isFa ? 'EN' : 'FA'}
            </button>
          </div>

          {/* Chat Canvas */}
          <div className="rounded-2xl p-4 bg-gradient-to-br from-[#0e1b2d] via-[#132238] to-[#0f172a] border border-white/10 space-y-2.5">
            <div
              dir={isFa ? 'rtl' : 'ltr'}
              className="rounded-2xl bg-[#1a2c44]/90 border border-white/12 p-4 text-slate-100 shadow-md"
            >
              <div className="text-sm font-bold mb-2">{messageTitle}</div>
              <div className="h-px bg-white/12 mb-2.5" />
              <div className="space-y-1.5 text-xs leading-relaxed text-slate-200 font-mono-num">
                {messageLines.map((line, i) => (
                  <div key={i}>{line}</div>
                ))}
              </div>
              <div className="mt-3 pt-2 border-t border-white/10 text-[10px] text-slate-400 flex items-center justify-between">
                <span>ExPICKO v{config.version}</span>
                <span className="font-mono-num">22:31</span>
              </div>
            </div>

            {/* Colored Inline Keyboard */}
            <div dir={isFa ? 'rtl' : 'ltr'} className="space-y-1.5">
              {rows.map((row, rIdx) => (
                <div key={rIdx} className="flex gap-1.5">
                  {row.map((b, bIdx) =>
                    b.href ? (
                      <a
                        key={bIdx}
                        href={b.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex-1 rounded-xl px-2.5 py-2 text-xs font-semibold text-center transition-all flex items-center justify-center gap-1.5 ${btnStyleClass(b.style)}`}
                      >
                        <Send className="h-3 w-3" />
                        <span className="truncate">{b.text}</span>
                      </a>
                    ) : (
                      <button
                        key={bIdx}
                        onClick={b.onClick}
                        className={`flex-1 rounded-xl px-2.5 py-2 text-xs font-semibold text-center transition-all truncate ${btnStyleClass(b.style)}`}
                      >
                        {b.text}
                      </button>
                    )
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Ready-to-copy worker.js snippet */}
        <div className="xl:col-span-7 glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {isFa ? 'کد آماده برای قرارگیری در worker.js' : 'Updated worker.js Bot Module'}
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {isFa
                  ? 'جایگزین مستقیم تابع buildMainMenu با پشتیبانی کامل از دکمه‌های رنگی تلگرام.'
                  : 'Drop-in replacement for buildMainMenu with colored button styles.'}
              </p>
            </div>
            <button
              onClick={() => onCopy(upgradedTelegramWorkerSnippet)}
              className="btn-sapphire rounded-xl px-4 py-2 text-xs font-semibold flex items-center gap-1.5"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>{isFa ? 'کپی کد ربات' : 'Copy Bot Code'}</span>
            </button>
          </div>
          <pre
            dir="ltr"
            className="glass-subtle rounded-xl p-4 text-[11px] font-mono-num text-[var(--text-secondary)] max-h-[460px] overflow-auto text-left leading-relaxed whitespace-pre"
          >
            {upgradedTelegramWorkerSnippet}
          </pre>
        </div>
      </div>
    </div>
  );
}
