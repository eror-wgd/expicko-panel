import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import {
  Activity,
  Bot,
  FileText,
  Globe,
  HelpCircle,
  LayoutDashboard,
  Link2,
  Menu,
  Moon,
  Rocket,
  Send,
  Settings,
  Sliders,
  Sun,
  Users,
  X,
} from 'lucide-react';
import type {
  AppWorkspace,
  DashTab,
  Lang,
  LogEntry,
  SubscriberUser,
  SysConfig,
  Theme,
} from './types';
import {
  SUPPORT_TG_LABEL,
  SUPPORT_TG_URL,
  initialLogs,
  initialSysConfig,
  initialUsers,
} from './data/seed';
import {
  AddNodeModal,
  CodePreviewModal,
  ConfirmDialog,
  PromptDialog,
  QrModal,
  VersionModal,
} from './components/GlassModals';
import { OverviewView } from './components/admin/OverviewView';
import { InfoView, NetworkView } from './components/admin/NetworkInfoViews';
import { UsersView } from './components/admin/UsersView';
import {
  AdvancedView,
  HelpView,
  LogsView,
  SettingsView,
} from './components/admin/SettingsAdvancedViews';
import { SubscriptionPortal } from './components/SubscriptionPortal';
import { TelegramBotPreview } from './components/TelegramBotPreview';
import { DeployerView } from './components/DeployerView';

const STORAGE_KEY = 'expicko_panel_state_v4';

export default function App() {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });
  const [lang, setLang] = useState<Lang>('fa');
  const [theme, setTheme] = useState<Theme>('dark');
  const [workspace, setWorkspace] = useState<AppWorkspace>('admin');
  const [dashTab, setDashTab] = useState<DashTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [config, setConfig] = useState<SysConfig>(initialSysConfig);
  const [users, setUsers] = useState<SubscriberUser[]>(initialUsers);
  const [logs, setLogs] = useState<LogEntry[]>(initialLogs);
  const [editingUser, setEditingUser] = useState<SubscriberUser | null>(null);
  const [subUserId, setSubUserId] = useState<string>(initialUsers[0].id);

  // Modals & Toast
  const [toast, setToast] = useState<string | null>(null);
  const [qrState, setQrState] = useState<{ open: boolean; title: string; value: string }>({
    open: false,
    title: '',
    value: '',
  });
  const [codeState, setCodeState] = useState<{ open: boolean; title: string; content: string }>({
    open: false,
    title: '',
    content: '',
  });
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    message: string;
    confirmText?: string;
    tone?: 'danger' | 'amber' | 'primary';
    onConfirm: () => void;
  }>({ open: false, title: '', message: '', onConfirm: () => {} });
  const [promptState, setPromptState] = useState<{
    open: boolean;
    title: string;
    message: string;
    placeholder?: string;
    onSubmit: (v: string) => void;
  }>({ open: false, title: '', message: '', onSubmit: () => {} });
  const [addNodeOpen, setAddNodeOpen] = useState(false);
  const [versionOpen, setVersionOpen] = useState(false);

  // Hydrate from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.lang) setLang(parsed.lang);
      if (parsed.theme) setTheme(parsed.theme);
      if (parsed.config) setConfig({ ...initialSysConfig, ...parsed.config });
      if (Array.isArray(parsed.users) && parsed.users.length > 0) setUsers(parsed.users);
      if (Array.isArray(parsed.logs)) setLogs(parsed.logs);
    } catch {
      // ignore corrupted storage
    }
  }, []);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ lang, theme, config, users, logs }));
    } catch {
      // ignore quota error
    }
  }, [lang, theme, config, users, logs]);

  // Sync html attributes for RTL/LTR & Tailwind dark variant
  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'fa' ? 'rtl' : 'ltr';
    if (theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  }, [lang, theme]);

  const isFa = lang === 'fa';

  const notify = (msg: string) => {
    if (config.silentAlerts) return;
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const addLog = (level: LogEntry['level'], source: string, messageFa: string, messageEn: string) => {
    const time = new Date().toLocaleTimeString('en-GB', { hour12: false });
    setLogs((prev) => [
      { id: 'l-' + Date.now(), time, level, source, messageFa, messageEn },
      ...prev.slice(0, 49),
    ]);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    notify(isFa ? 'در کلیپ‌بورد کپی شد.' : 'Copied to clipboard.');
  };

  const handleToggleKillSwitch = () => {
    const enabling = !config.killSwitch;
    setConfirmState({
      open: true,
      title: enabling
        ? isFa
          ? 'توقف اضطراری کل پنل'
          : 'Pause the entire panel'
        : isFa
          ? 'فعال‌سازی مجدد سرویس'
          : 'Restore panel service',
      message: enabling
        ? isFa
          ? 'همه‌ی اتصال‌های فعال روی این ورکر تا وقتی دوباره فعالش نکنی قطع می‌شن. کاربران و تنظیمات دست‌نخورده می‌مونن.'
          : 'Active connections on this Worker will stop until you restore it. Users and settings remain untouched.'
        : isFa
          ? 'با تایید، سرویس‌دهی به همه‌ی کاربران فعال دوباره برقرار می‌شه.'
          : 'Active subscribers will immediately regain access.',
      confirmText: enabling
        ? isFa
          ? 'متوقف کن'
          : 'Pause Panel'
        : isFa
          ? 'فعال کن'
          : 'Restore Service',
      tone: enabling ? 'danger' : 'primary',
      onConfirm: () => {
        setConfig((c) => ({ ...c, killSwitch: enabling }));
        addLog(
          enabling ? 'warn' : 'info',
          'Kill Switch',
          enabling ? 'حالت توقف اضطراری فعال شد.' : 'سرویس‌دهی پنل دوباره فعال شد.',
          enabling ? 'Kill Switch engaged.' : 'Panel service restored.'
        );
        notify(
          enabling
            ? isFa
              ? 'پنل موقتاً متوقف شد.'
              : 'Panel paused.'
            : isFa
              ? 'پنل دوباره فعال شد.'
              : 'Panel restored.'
        );
      },
    });
  };

  const handleSaveUser = (user: SubscriberUser, isEdit: boolean) => {
    if (isEdit) {
      setUsers((prev) => prev.map((u) => (u.id === user.id ? user : u)));
      addLog('info', 'Subscribers', `اطلاعات «${user.name}» ویرایش شد.`, `Updated subscriber "${user.name}".`);
      notify(isFa ? `تغییرات «${user.name}» ذخیره شد.` : `Saved changes for ${user.name}.`);
    } else {
      setUsers((prev) => [user, ...prev]);
      addLog('info', 'Subscribers', `کاربر جدید «${user.name}» ساخته شد.`, `Created subscriber "${user.name}".`);
      notify(isFa ? `اشتراک «${user.name}» ایجاد شد.` : `Created subscriber ${user.name}.`);
    }
    setDashTab('users');
    setEditingUser(null);
  };

  const handleDeleteUser = (user: SubscriberUser) => {
    setConfirmState({
      open: true,
      title: isFa ? `حذف اشتراک «${user.name}»` : `Delete "${user.name}"`,
      message: isFa
        ? 'لینک‌های این کاربر بلافاصله از کار می‌افتن و سابقه‌ی مصرفش هم پاک می‌شه. اگر فقط موقت می‌خوای قطعش کنی، بهتره به‌جای حذف، اشتراک رو متوقف کنی.'
        : 'All links for this subscriber stop working immediately and usage history is removed. Consider pausing instead if this is temporary.',
      confirmText: isFa ? 'حذف اشتراک' : 'Delete',
      tone: 'danger',
      onConfirm: () => {
        setUsers((prev) => prev.filter((u) => u.id !== user.id));
        addLog('warn', 'Subscribers', `اشتراک «${user.name}» حذف شد.`, `Deleted subscriber "${user.name}".`);
        notify(isFa ? 'اشتراک حذف شد.' : 'Subscriber deleted.');
      },
    });
  };

  const handleAddApiKey = () => {
    setPromptState({
      open: true,
      title: isFa ? 'ساخت کلید API جدید' : 'Create API Key',
      message: isFa ? 'یک نام کوتاه برای شناسایی این کلید وارد کنید:' : 'Enter a short label to identify this key:',
      placeholder: isFa ? 'مثلاً ربات مانیتورینگ' : 'e.g. Monitor Bot',
      onSubmit: (label) => {
        const keyVal = 'ex_' + Math.random().toString(36).slice(2, 14);
        setConfig((c) => ({
          ...c,
          apiKeys: [
            { id: 'ak-' + Date.now(), label: label.trim() || 'API Key', value: keyVal, createdAt: new Date().toISOString().slice(0, 10) },
            ...c.apiKeys,
          ],
        }));
        notify(isFa ? 'کلید API ساخته شد.' : 'API key created.');
      },
    });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify({ config, users }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expicko-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify(isFa ? 'فایل بکاپ دانلود شد.' : 'Backup JSON exported.');
  };

  const handleImportJson = (text: string) => {
    try {
      const parsed = JSON.parse(text);
      if (parsed.config) setConfig((c) => ({ ...c, ...parsed.config }));
      if (Array.isArray(parsed.users)) setUsers(parsed.users);
      notify(isFa ? 'پیکربندی با موفقیت بازیابی شد.' : 'Configuration imported.');
    } catch {
      notify(isFa ? 'ساختار فایل JSON معتبر نیست.' : 'Invalid JSON backup file.');
    }
  };

  const navWorkspaces: { id: AppWorkspace; labelFa: string; labelEn: string; icon: React.ElementType }[] = [
    { id: 'admin', labelFa: 'پنل مدیریت', labelEn: 'Admin', icon: LayoutDashboard },
    { id: 'subscription', labelFa: 'اشتراک کاربر', labelEn: 'Subscription', icon: Activity },
    { id: 'bot', labelFa: 'ربات تلگرام', labelEn: 'Telegram Bot', icon: Bot },
    { id: 'deployer', labelFa: 'استقرار', labelEn: 'Deploy', icon: Rocket },
  ];

  const adminMenu: { id: DashTab; fa: string; en: string; icon: React.ElementType }[] = [
    { id: 'overview', fa: 'نمای کلی', en: 'Overview', icon: LayoutDashboard },
    { id: 'info', fa: 'پروفایل‌ها', en: 'Profiles', icon: Link2 },
    { id: 'network', fa: 'شبکه و تست', en: 'Network', icon: Globe },
    { id: 'users', fa: 'کاربران', en: 'Users', icon: Users },
    { id: 'settings', fa: 'تنظیمات', en: 'Settings', icon: Settings },
    { id: 'advanced', fa: 'پیشرفته', en: 'Advanced', icon: Sliders },
    { id: 'logs', fa: 'گزارش‌ها', en: 'Logs', icon: FileText },
    { id: 'help', fa: 'راهنما و پشتیبانی', en: 'Help & Support', icon: HelpCircle },
  ];

  const activeNavTab = dashTab === 'add-user' || dashTab === 'edit-user' ? 'users' : dashTab;

  return (
    <div className="relative min-h-screen">
      <div className="ambient-canvas" />
      <div className="ambient-grid" />

      <div className="relative z-10 flex min-h-screen flex-col">
        {/* Clean 3-Zone Top Bar */}
        <header className="sticky top-0 z-30 glass-panel border-b border-[var(--glass-border)] px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8 relative">
          <motion.div
            style={{ scaleX: smoothProgress, transformOrigin: isFa ? '100% 50%' : '0% 50%' }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 shadow-[0_0_12px_rgba(56,189,248,0.65)]"
          />
          <div className="flex items-center gap-3 shrink-0">
            {workspace === 'admin' && (
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden rounded-xl p-2 glass-subtle text-[var(--text-primary)]"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            )}
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                setWorkspace('admin');
                setDashTab('overview');
              }}
              className="text-lg font-extrabold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0"
            >
              ExPICKO Panel
            </a>
          </div>

          <nav className="hidden md:flex items-center gap-6">
            {navWorkspaces.map((w) => {
              const active = workspace === w.id;
              return (
                <button
                  key={w.id}
                  onClick={() => setWorkspace(w.id)}
                  className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active ? 'text-[var(--text-primary)] font-semibold' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {isFa ? w.labelFa : w.labelEn}
                  {active && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-blue-500 rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setLang(isFa ? 'en' : 'fa')}
              className="btn-frost rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap"
            >
              {isFa ? 'EN' : 'FA'}
            </button>
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="btn-frost rounded-xl p-2"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-700" />}
            </button>
          </div>
        </header>

        {/* Mobile Workspace Switcher */}
        <div className="md:hidden px-4 pt-3 flex gap-1.5 overflow-x-auto pb-1">
          {navWorkspaces.map((w) => (
            <button
              key={w.id}
              onClick={() => {
                setWorkspace(w.id);
                setMobileMenuOpen(false);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 ${
                workspace === w.id ? 'btn-sapphire' : 'btn-frost'
              }`}
            >
              {isFa ? w.labelFa : w.labelEn}
            </button>
          ))}
        </div>

        {/* Main Workspace Body */}
        {workspace === 'admin' ? (
          <div className="flex flex-1 max-w-[1600px] w-full mx-auto">
            {/* Desktop Sidebar */}
            <aside className="hidden lg:flex flex-col w-64 shrink-0 p-4 border-e border-[var(--glass-border)] justify-between">
              <div className="space-y-1.5">
                {adminMenu.map((item) => {
                  const Icon = item.icon;
                  const active = activeNavTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setDashTab(item.id)}
                      className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                        active
                          ? 'btn-sapphire'
                          : 'text-[var(--text-secondary)] hover:bg-white/[0.06] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{isFa ? item.fa : item.en}</span>
                    </button>
                  );
                })}
              </div>

              {/* Preserved Support & Telegram Link */}
              <div className="glass-subtle rounded-2xl p-4 space-y-2.5">
                <div className="text-xs font-semibold text-[var(--text-primary)]">
                  {isFa ? 'پشتیبانی تلگرام' : 'Telegram Support'}
                </div>
                <a
                  href={SUPPORT_TG_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-indigo w-full rounded-xl py-2 px-3 text-[11px] font-mono-num font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <Send className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{SUPPORT_TG_LABEL}</span>
                </a>
              </div>
            </aside>

            {/* Mobile Drawer */}
            <AnimatePresence>
              {mobileMenuOpen && (
                <div className="fixed inset-0 z-40 lg:hidden flex">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setMobileMenuOpen(false)}
                    className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
                  />
                  <motion.div
                    initial={{ x: isFa ? 280 : -280 }}
                    animate={{ x: 0 }}
                    exit={{ x: isFa ? 280 : -280 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="relative z-10 w-64 max-w-[80vw] glass-panel-strong p-4 flex flex-col justify-between h-full"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between pb-3 mb-2 border-b border-[var(--glass-border)]">
                        <span className="font-bold text-sm">ExPICKO Panel</span>
                        <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 rounded-lg hover:bg-white/10">
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      {adminMenu.map((item) => {
                        const Icon = item.icon;
                        const active = activeNavTab === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => {
                              setDashTab(item.id);
                              setMobileMenuOpen(false);
                            }}
                            className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                              active ? 'btn-sapphire' : 'text-[var(--text-secondary)] hover:bg-white/[0.06]'
                            }`}
                          >
                            <Icon className="h-4 w-4 shrink-0" />
                            <span>{isFa ? item.fa : item.en}</span>
                          </button>
                        );
                      })}
                    </div>
                    <a
                      href={SUPPORT_TG_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-indigo rounded-xl py-2.5 px-3 text-xs font-mono-num font-semibold flex items-center justify-center gap-1.5"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{SUPPORT_TG_LABEL}</span>
                    </a>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* Admin Content Viewport */}
            <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={dashTab}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                >
                  {dashTab === 'overview' && (
                    <OverviewView
                      lang={lang}
                      users={users}
                      config={config}
                      onNavigate={setDashTab}
                      onOpenVersionModal={() => setVersionOpen(true)}
                      onToggleKillSwitch={handleToggleKillSwitch}
                    />
                  )}
                  {dashTab === 'info' && (
                    <InfoView
                      lang={lang}
                      users={users}
                      config={config}
                      onCopy={handleCopy}
                      onOpenQr={(title, value) => setQrState({ open: true, title, value })}
                    />
                  )}
                  {dashTab === 'network' && (
                    <NetworkView lang={lang} config={config} onNotify={notify} />
                  )}
                  {(dashTab === 'users' || dashTab === 'add-user' || dashTab === 'edit-user') && (
                    <UsersView
                      lang={lang}
                      mode={dashTab}
                      users={users}
                      editingUser={editingUser}
                      config={config}
                      onSetMode={(m, u) => {
                        setEditingUser(u || null);
                        setDashTab(m);
                      }}
                      onSaveUser={handleSaveUser}
                      onTogglePause={(id) => {
                        setUsers((prev) =>
                          prev.map((u) =>
                            u.id === id ? { ...u, isPaused: !u.isPaused, disabledReason: u.isPaused ? '' : u.disabledReason } : u
                          )
                        );
                        notify(isFa ? 'وضعیت کاربر تغییر کرد.' : 'Subscriber status updated.');
                      }}
                      onResetTraffic={(id) => {
                        setUsers((prev) =>
                          prev.map((u) =>
                            u.id === id
                              ? { ...u, usedTotalGb: 0, usedTodayGb: 0, isPaused: false, disabledReason: '' }
                              : u
                          )
                        );
                        notify(isFa ? 'ترافیک کاربر صفر شد.' : 'Traffic counters reset.');
                      }}
                      onExtendDays={(id) => {
                        setUsers((prev) =>
                          prev.map((u) =>
                            u.id === id
                              ? {
                                  ...u,
                                  expiryDays: Math.max(0, u.expiryDays) + 30,
                                  isPaused: u.disabledReason === 'expired' ? false : u.isPaused,
                                  disabledReason: u.disabledReason === 'expired' ? '' : u.disabledReason,
                                }
                              : u
                          )
                        );
                        notify(isFa ? '۳۰ روز به اعتبار کاربر اضافه شد.' : 'Added 30 days.');
                      }}
                      onDeleteRequest={handleDeleteUser}
                      onCopy={handleCopy}
                      onOpenQr={(title, value) => setQrState({ open: true, title, value })}
                      onOpenSubForUser={(u) => {
                        setSubUserId(u.id);
                        setWorkspace('subscription');
                      }}
                    />
                  )}
                  {dashTab === 'settings' && (
                    <SettingsView
                      lang={lang}
                      theme={theme}
                      config={config}
                      onSetTheme={setTheme}
                      onUpdateConfig={(patch) => setConfig((c) => ({ ...c, ...patch }))}
                      onAddApiKey={handleAddApiKey}
                      onDeleteApiKey={(id) =>
                        setConfig((c) => ({ ...c, apiKeys: c.apiKeys.filter((k) => k.id !== id) }))
                      }
                      onExportJson={handleExportJson}
                      onImportJson={handleImportJson}
                      onNotify={notify}
                      onCopy={handleCopy}
                    />
                  )}
                  {dashTab === 'advanced' && (
                    <AdvancedView
                      lang={lang}
                      config={config}
                      onUpdateConfig={(patch) => setConfig((c) => ({ ...c, ...patch }))}
                      onOpenAddNode={() => setAddNodeOpen(true)}
                      onDeleteNode={(id) => {
                        setConfig((c) => ({ ...c, linkedNodes: c.linkedNodes.filter((n) => n.id !== id) }));
                        notify(isFa ? 'نود حذف شد.' : 'Node removed.');
                      }}
                      onNotify={notify}
                    />
                  )}
                  {dashTab === 'logs' && (
                    <LogsView
                      lang={lang}
                      logs={logs}
                      onClearLogs={() => {
                        setLogs([]);
                        notify(isFa ? 'گزارش‌ها پاکسازی شدند.' : 'Logs cleared.');
                      }}
                    />
                  )}
                  {dashTab === 'help' && <HelpView lang={lang} />}
                </motion.div>
              </AnimatePresence>
            </main>
          </div>
        ) : (
          <main className="flex-1 max-w-[1440px] w-full mx-auto p-4 sm:p-6 lg:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={workspace}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              >
                {workspace === 'subscription' && (
                  <SubscriptionPortal
                    lang={lang}
                    users={users}
                    selectedUserId={subUserId}
                    config={config}
                    onSelectUser={setSubUserId}
                    onCopy={handleCopy}
                    onOpenQr={(title, value) => setQrState({ open: true, title, value })}
                    onOpenCode={(title, content) => setCodeState({ open: true, title, content })}
                  />
                )}
                {workspace === 'bot' && (
                  <TelegramBotPreview
                    lang={lang}
                    users={users}
                    config={config}
                    onCopy={handleCopy}
                    onToggleKillSwitch={handleToggleKillSwitch}
                  />
                )}
                {workspace === 'deployer' && (
                  <DeployerView lang={lang} config={config} onCopy={handleCopy} onNotify={notify} />
                )}
              </motion.div>
            </AnimatePresence>
          </main>
        )}
      </div>

      {/* Modals */}
      <ConfirmDialog
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmText={confirmState.confirmText}
        cancelText={isFa ? 'انصراف' : 'Cancel'}
        tone={confirmState.tone}
        onConfirm={confirmState.onConfirm}
        onClose={() => setConfirmState((s) => ({ ...s, open: false }))}
      />
      <PromptDialog
        open={promptState.open}
        title={promptState.title}
        message={promptState.message}
        placeholder={promptState.placeholder}
        confirmText={isFa ? 'ثبت' : 'Save'}
        cancelText={isFa ? 'انصراف' : 'Cancel'}
        onSubmit={promptState.onSubmit}
        onClose={() => setPromptState((s) => ({ ...s, open: false }))}
      />
      <QrModal
        open={qrState.open}
        title={qrState.title}
        value={qrState.value}
        lang={lang}
        onCopy={handleCopy}
        onClose={() => setQrState((s) => ({ ...s, open: false }))}
      />
      <CodePreviewModal
        open={codeState.open}
        title={codeState.title}
        content={codeState.content}
        lang={lang}
        onCopy={handleCopy}
        onClose={() => setCodeState((s) => ({ ...s, open: false }))}
      />
      <AddNodeModal
        open={addNodeOpen}
        lang={lang}
        onAdd={(name, url, apiKey, region) => {
          setConfig((c) => ({
            ...c,
            linkedNodes: [
              ...c.linkedNodes,
              {
                id: 'node-' + Date.now(),
                name,
                url,
                apiKey,
                region,
                colo: region.slice(0, 3).toUpperCase(),
                pingMs: 76,
                usersCount: 0,
                online: true,
              },
            ],
          }));
          notify(isFa ? `نود «${name}» متصل شد.` : `Node "${name}" linked.`);
        }}
        onClose={() => setAddNodeOpen(false)}
      />
      <VersionModal open={versionOpen} lang={lang} onClose={() => setVersionOpen(false)} />

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 glass-panel-strong rounded-xl px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] shadow-2xl whitespace-nowrap"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
