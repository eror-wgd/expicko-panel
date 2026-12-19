import React, { useState } from 'react';
import {
  ChevronDown,
  Copy,
  Download,
  KeyRound,
  Plus,
  RefreshCw,
  Save,
  Search,
  Send,
  Server,
  Trash2,
  Upload,
} from 'lucide-react';
import type { Lang, LogEntry, NameStrategy, ProtocolMode, SysConfig, Theme, UpdateFormat } from '../../types';
import { ALL_PORTS, SUPPORT_TG_LABEL, SUPPORT_TG_URL, faqItems } from '../../data/seed';

/* -------------------- SETTINGS VIEW -------------------- */
interface SettingsViewProps {
  lang: Lang;
  theme: Theme;
  config: SysConfig;
  onSetTheme: (t: Theme) => void;
  onUpdateConfig: (patch: Partial<SysConfig>) => void;
  onAddApiKey: () => void;
  onDeleteApiKey: (id: string) => void;
  onExportJson: () => void;
  onImportJson: (jsonText: string) => void;
  onNotify: (msg: string) => void;
  onCopy: (text: string) => void;
}

export function SettingsView({
  lang,
  theme,
  config,
  onSetTheme,
  onUpdateConfig,
  onAddApiKey,
  onDeleteApiKey,
  onExportJson,
  onImportJson,
  onNotify,
  onCopy,
}: SettingsViewProps) {
  const isFa = lang === 'fa';

  const togglePort = (port: number) => {
    const exists = config.activePorts.includes(port);
    onUpdateConfig({
      activePorts: exists ? config.activePorts.filter((p) => p !== port) : [...config.activePorts, port],
    });
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            {isFa ? 'تنظیمات اصلی پنل' : 'Panel Settings'}
          </h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {isFa
              ? 'پیکربندی تم شیشه‌ای، پورت‌ها، امنیت مسیر API، کلید اصلی و به‌روزرسانی خودکار.'
              : 'Configure theme, active ports, API route security, master key, and auto-updater.'}
          </p>
        </div>
        <button
          onClick={() => onNotify(isFa ? 'تنظیمات ذخیره شد.' : 'Settings saved.')}
          className="btn-sapphire rounded-xl px-5 py-2.5 text-sm font-semibold flex items-center gap-2 self-start sm:self-auto"
        >
          <Save className="h-4 w-4" />
          <span>{isFa ? 'ذخیره تنظیمات' : 'Save Settings'}</span>
        </button>
      </div>

      {/* Theme & Protocol */}
      <div className="glass-panel rounded-2xl p-5 grid grid-cols-1 md:grid-cols-3 gap-5">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
            {isFa ? 'تم نمایش' : 'Display Theme'}
          </label>
          <div className="inline-flex items-center gap-1 p-1 rounded-xl glass-subtle w-full">
            <button
              onClick={() => onSetTheme('dark')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors ${
                theme === 'dark' ? 'bg-blue-600 text-white' : 'text-[var(--text-secondary)]'
              }`}
            >
              {isFa ? 'شیشه‌ای تیره' : 'Dark Frost'}
            </button>
            <button
              onClick={() => onSetTheme('light')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors ${
                theme === 'light' ? 'bg-blue-600 text-white' : 'text-[var(--text-secondary)]'
              }`}
            >
              {isFa ? 'شیشه‌ای روشن' : 'Light Frost'}
            </button>
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
            {isFa ? 'حالت نمایش اصلی' : 'Primary Display Mode'}
          </label>
          <select
            value={config.protocolMode}
            onChange={(e) => onUpdateConfig({ protocolMode: e.target.value as ProtocolMode })}
            className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
          >
            <option value="both">VLESS + Trojan</option>
            <option value="vless">VLESS Only</option>
            <option value="trojan">Trojan Only</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
            {isFa ? 'پورت اصلی دیتا' : 'Data Port'}
          </label>
          <select
            dir="ltr"
            value={config.defaultPort}
            onChange={(e) => onUpdateConfig({ defaultPort: Number(e.target.value) })}
            className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm font-mono-num"
          >
            {ALL_PORTS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Port checkboxes */}
      <div className="glass-panel rounded-2xl p-5">
        <div className="text-xs font-medium text-[var(--text-secondary)] mb-3">
          {isFa ? 'پورت‌های فعال برای تولید کانفیگ' : 'Active Output Ports'}
        </div>
        <div className="flex flex-wrap gap-2" dir="ltr">
          {ALL_PORTS.map((p) => {
            const active = config.activePorts.includes(p);
            return (
              <button
                key={p}
                onClick={() => togglePort(p)}
                className={`rounded-xl px-3.5 py-2 text-xs font-mono-num font-semibold border transition-colors ${
                  active
                    ? 'bg-emerald-500/20 border-emerald-500/55 text-emerald-400'
                    : 'glass-subtle text-[var(--text-muted)]'
                }`}
              >
                {p}
              </button>
            );
          })}
        </div>
      </div>

      {/* Identity & Security */}
      <div className="glass-panel rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
            {isFa ? 'UUID دستگاه (خالی = خودکار)' : 'Device UUID (Empty = Auto)'}
          </label>
          <input
            dir="ltr"
            value={config.deviceUuid}
            onChange={(e) => onUpdateConfig({ deviceUuid: e.target.value })}
            className="glass-input w-full rounded-xl px-3.5 py-2.5 text-xs font-mono-num"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
            {isFa ? 'مسیر مخفی API' : 'API Route (Hidden Path)'}
          </label>
          <input
            dir="ltr"
            value={config.apiRoute}
            onChange={(e) => onUpdateConfig({ apiRoute: e.target.value })}
            className="glass-input w-full rounded-xl px-3.5 py-2.5 text-xs font-mono-num"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
            {isFa ? 'کلید اصلی (Master Key)' : 'Master Key'}
          </label>
          <input
            dir="ltr"
            type="password"
            value={config.masterKey}
            onChange={(e) => onUpdateConfig({ masterKey: e.target.value })}
            className="glass-input w-full rounded-xl px-3.5 py-2.5 text-xs font-mono-num"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
            {isFa ? 'مخزن به‌روزرسانی گیت‌هاب' : 'GitHub Update Repository'}
          </label>
          <input
            dir="ltr"
            value={config.githubRepo}
            onChange={(e) => onUpdateConfig({ githubRepo: e.target.value })}
            className="glass-input w-full rounded-xl px-3.5 py-2.5 text-xs font-mono-num"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
            {isFa ? 'User-Agent اختصاصی ساب' : 'Custom Subscription User-Agent'}
          </label>
          <input
            dir="ltr"
            value={config.customSubUa}
            onChange={(e) => onUpdateConfig({ customSubUa: e.target.value })}
            className="glass-input w-full rounded-xl px-3.5 py-2.5 text-xs font-mono-num"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
            {isFa ? 'دامنه پنل / لینک اشتراک' : 'Custom Panel URL / Subscription Domain'}
          </label>
          <input
            dir="ltr"
            value={config.customPanelUrl}
            onChange={(e) => onUpdateConfig({ customPanelUrl: e.target.value })}
            className="glass-input w-full rounded-xl px-3.5 py-2.5 text-xs font-mono-num"
          />
        </div>
      </div>

      {/* Toggles & Auto-Update */}
      <div className="glass-panel rounded-2xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        <ToggleRow
          label={isFa ? 'اعلان‌های بی‌صدا' : 'Silent UI Alerts'}
          checked={config.silentAlerts}
          onChange={(v) => onUpdateConfig({ silentAlerts: v })}
        />
        <ToggleRow
          label={isFa ? 'توقف اضطراری (Kill Switch)' : 'Kill Switch'}
          checked={config.killSwitch}
          onChange={(v) => onUpdateConfig({ killSwitch: v })}
          danger
        />
        <ToggleRow
          label={isFa ? 'آپدیت خودکار' : 'Auto-Update'}
          checked={config.autoUpdate}
          onChange={(v) => onUpdateConfig({ autoUpdate: v })}
        />
        {config.autoUpdate && (
          <div className="md:col-span-3 pt-2 border-t border-[var(--glass-border)] flex flex-wrap items-center gap-3">
            <span className="text-xs text-[var(--text-secondary)]">
              {isFa ? 'فرمت به‌روزرسانی:' : 'Update Format:'}
            </span>
            {(
              [
                { id: 'normal', fa: 'عادی (_worker.js)', en: 'Normal (_worker.js)' },
                { id: 'obfuscated', fa: 'مبهم‌سازی‌شده (XOR)', en: 'Obfuscated (XOR)' },
              ] as { id: UpdateFormat; fa: string; en: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                onClick={() => onUpdateConfig({ updateFormat: opt.id })}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  config.updateFormat === opt.id ? 'btn-indigo' : 'btn-frost'
                }`}
              >
                {isFa ? opt.fa : opt.en}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* API Keys + Export/Import */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-amber-400" />
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                {isFa ? 'کلیدهای API' : 'API Keys'}
              </h3>
            </div>
            <button
              onClick={onAddApiKey}
              className="btn-emerald rounded-lg px-3 py-1.5 text-xs font-semibold flex items-center gap-1"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isFa ? 'ساخت کلید' : 'New Key'}</span>
            </button>
          </div>
          <div className="space-y-2.5">
            {config.apiKeys.map((k) => (
              <div key={k.id} className="glass-subtle rounded-xl p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[var(--text-primary)]">{k.label}</div>
                  <div dir="ltr" className="text-[11px] font-mono-num text-[var(--text-muted)] truncate">
                    {k.value}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => onCopy(k.value)} className="btn-frost rounded-lg p-1.5">
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => onDeleteApiKey(k.id)} className="btn-rose rounded-lg p-1.5">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)] mb-1">
              {isFa ? 'بکاپ و بازیابی تنظیمات (JSON)' : 'Backup & Restore (JSON)'}
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              {isFa
                ? 'خروجی کامل تنظیمات پنل را دانلود یا یک فایل پیکربندی قبلی را بارگذاری کنید.'
                : 'Export current configuration as JSON or import a saved backup file.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={onExportJson}
              className="btn-sapphire flex-1 rounded-xl px-4 py-2.5 text-xs font-semibold flex items-center justify-center gap-2"
            >
              <Download className="h-4 w-4" />
              <span>{isFa ? 'خروجی JSON' : 'Export JSON'}</span>
            </button>
            <label className="btn-indigo flex-1 rounded-xl px-4 py-2.5 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer">
              <Upload className="h-4 w-4" />
              <span>{isFa ? 'ورودی JSON' : 'Import JSON'}</span>
              <input
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  file.text().then(onImportJson);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------- ADVANCED VIEW -------------------- */
interface AdvancedViewProps {
  lang: Lang;
  config: SysConfig;
  onUpdateConfig: (patch: Partial<SysConfig>) => void;
  onOpenAddNode: () => void;
  onDeleteNode: (id: string) => void;
  onNotify: (msg: string) => void;
}

export function AdvancedView({
  lang,
  config,
  onUpdateConfig,
  onOpenAddNode,
  onDeleteNode,
  onNotify,
}: AdvancedViewProps) {
  const isFa = lang === 'fa';
  const [helperIp, setHelperIp] = useState('');
  const [helperName, setHelperName] = useState('');
  const ipCount = config.cleanIps.split('\n').filter((x) => x.trim()).length;

  const appendCleanIp = () => {
    if (!helperIp.trim()) return;
    const entry = helperName.trim() ? `${helperIp.trim()}#${helperName.trim()}` : helperIp.trim();
    onUpdateConfig({ cleanIps: config.cleanIps ? `${config.cleanIps}\n${entry}` : entry });
    setHelperIp('');
    setHelperName('');
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            {isFa ? 'تنظیمات پیشرفته، نودها و ربات' : 'Advanced Engine, Nodes & Bot'}
          </h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {isFa
              ? 'مدیریت آی‌پی‌های تمیز، DNS، رله، استراتژی نام‌گذاری، نودهای متصل، ربات تلگرام و کلودفلر.'
              : 'Configure clean IPs, DNS/DoH, relays, naming strategy, linked nodes, Telegram bot, and Cloudflare API.'}
          </p>
        </div>
        <button
          onClick={() => onNotify(isFa ? 'تنظیمات پیشرفته اعمال شد.' : 'Advanced settings applied.')}
          className="btn-sapphire rounded-xl px-5 py-2.5 text-sm font-semibold flex items-center gap-2 self-start sm:self-auto"
        >
          <Save className="h-4 w-4" />
          <span>{isFa ? 'ذخیره تغییرات' : 'Save Changes'}</span>
        </button>
      </div>

      {/* Clean IPs Multi-Generator */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            {isFa ? 'آی‌پی‌های تمیز (Clean IPs)' : 'Clean IPs (Multi-Generator)'}
          </h3>
          <span className="text-xs font-mono-num text-blue-400">
            {ipCount} {isFa ? 'آی‌پی' : 'entries'}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5" dir="ltr">
          <input
            value={helperIp}
            onChange={(e) => setHelperIp(e.target.value)}
            placeholder="104.18.21.44"
            className="glass-input rounded-xl px-3.5 py-2 text-xs font-mono-num"
          />
          <input
            value={helperName}
            onChange={(e) => setHelperName(e.target.value)}
            placeholder="CF-DE-Fast"
            className="glass-input rounded-xl px-3.5 py-2 text-xs"
          />
          <div className="flex gap-2">
            <button onClick={appendCleanIp} className="btn-emerald flex-1 rounded-xl px-3 py-2 text-xs font-semibold">
              {isFa ? 'افزودن' : 'Add'}
            </button>
            <button
              onClick={() =>
                onNotify(isFa ? 'لیست آی‌پی‌های هوشمند بررسی و به‌روزرسانی شد.' : 'Smart Clean IPs resolved.')
              }
              className="btn-indigo rounded-xl px-3 py-2 text-xs font-semibold flex items-center gap-1"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        <textarea
          dir="ltr"
          rows={4}
          value={config.cleanIps}
          onChange={(e) => onUpdateConfig({ cleanIps: e.target.value })}
          className="glass-input w-full rounded-xl px-3.5 py-2.5 text-xs font-mono-num"
        />
      </div>

      {/* TLS, DNS, Proxy, NAT64 */}
      <div className="glass-panel rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
            {isFa ? 'امضای TLS (Fingerprint)' : 'TLS Signature'}
          </label>
          <select
            dir="ltr"
            value={config.tlsFingerprint}
            onChange={(e) => onUpdateConfig({ tlsFingerprint: e.target.value })}
            className="glass-input w-full rounded-xl px-3.5 py-2.5 text-xs font-mono-num"
          >
            <option value="chrome">chrome</option>
            <option value="firefox">firefox</option>
            <option value="safari">safari</option>
            <option value="randomized">randomized</option>
            <option value="ios">ios</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
            {isFa ? 'آی‌پی Resolver' : 'Resolver IP'}
          </label>
          <input
            dir="ltr"
            value={config.resolverIp}
            onChange={(e) => onUpdateConfig({ resolverIp: e.target.value })}
            className="glass-input w-full rounded-xl px-3.5 py-2.5 text-xs font-mono-num"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
            {isFa ? 'سرویس DNS سفارشی (DoH)' : 'Custom DNS (DoH Provider)'}
          </label>
          <input
            dir="ltr"
            value={config.customDnsDoh}
            onChange={(e) => onUpdateConfig({ customDnsDoh: e.target.value })}
            className="glass-input w-full rounded-xl px-3.5 py-2.5 text-xs font-mono-num"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
            {isFa ? 'پیشوند NAT64' : 'NAT64 Prefix'}
          </label>
          <input
            dir="ltr"
            value={config.nat64Prefix}
            onChange={(e) => onUpdateConfig({ nat64Prefix: e.target.value })}
            className="glass-input w-full rounded-xl px-3.5 py-2.5 text-xs font-mono-num"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
            {isFa ? 'پراکسی آی‌پی‌ها (رله)' : 'Proxy IPs'}
          </label>
          <textarea
            dir="ltr"
            rows={3}
            value={config.proxyIps}
            onChange={(e) => onUpdateConfig({ proxyIps: e.target.value })}
            className="glass-input w-full rounded-xl px-3.5 py-2 text-xs font-mono-num"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
            {isFa ? 'مسیریابی مستقیم سفارشی' : 'Custom Direct Routing'}
          </label>
          <textarea
            dir="ltr"
            rows={3}
            value={config.customDirectRouting}
            onChange={(e) => onUpdateConfig({ customDirectRouting: e.target.value })}
            className="glass-input w-full rounded-xl px-3.5 py-2 text-xs font-mono-num"
          />
        </div>
      </div>

      {/* Naming & Feature Toggles */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
              {isFa ? 'استراتژی نام‌گذاری' : 'Configuration Name Strategy'}
            </label>
            <select
              dir="ltr"
              value={config.nameStrategy}
              onChange={(e) => onUpdateConfig({ nameStrategy: e.target.value as NameStrategy })}
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-xs font-mono-num"
            >
              <option value="default">default</option>
              <option value="type-user-port">type-user-port</option>
              <option value="user-port">user-port</option>
              <option value="ip">ip</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
              {isFa ? 'پیشوند نام کانفیگ' : 'Custom Name Prefix'}
            </label>
            <input
              dir="ltr"
              value={config.namePrefix}
              onChange={(e) => onUpdateConfig({ namePrefix: e.target.value })}
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-xs font-mono-num"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
              {isFa ? 'تعداد درخواست به ازای ۱ GB' : 'Requests per 1 GB'}
            </label>
            <input
              dir="ltr"
              type="number"
              value={config.requestsPerGb}
              onChange={(e) => onUpdateConfig({ requestsPerGb: Number(e.target.value) })}
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-xs font-mono-num"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <ToggleRow
            label={isFa ? 'شامل کانفیگ‌های مستقیم (Direct)' : 'Include Direct Configs'}
            checked={config.includeDirectConfigs}
            onChange={(v) => onUpdateConfig({ includeDirectConfigs: v })}
          />
          <ToggleRow
            label="TCP Fast Open (TFO)"
            checked={config.tfoEnabled}
            onChange={(v) => onUpdateConfig({ tfoEnabled: v })}
          />
          <ToggleRow
            label="Encrypted Client Hello (ECH)"
            checked={config.echEnabled}
            onChange={(v) => onUpdateConfig({ echEnabled: v })}
          />
        </div>
      </div>

      {/* Linked Nodes */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Server className="h-4 w-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              {isFa ? 'نودهای متصل (Cluster)' : 'Linked Edge Nodes'}
            </h3>
          </div>
          <button
            onClick={onOpenAddNode}
            className="btn-emerald rounded-xl px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{isFa ? 'اتصال نود' : 'Add Node'}</span>
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {config.linkedNodes.map((n) => (
            <div key={n.id} className="glass-subtle rounded-xl p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[var(--text-primary)] truncate">{n.name}</div>
                  <div className="text-[11px] text-[var(--text-muted)] font-mono-num">
                    {n.colo} · {n.pingMs}ms · {n.usersCount} {isFa ? 'کاربر' : 'users'}
                  </div>
                </div>
                <span className={`text-[11px] font-semibold ${n.online ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {n.online ? (isFa ? 'آنلاین' : 'Online') : isFa ? 'آفلاین' : 'Offline'}
                </span>
              </div>
              <div dir="ltr" className="text-[11px] font-mono-num text-[var(--text-muted)] truncate">
                {n.url}
              </div>
              <button
                onClick={() => onDeleteNode(n.id)}
                className="btn-rose w-full rounded-lg py-1.5 text-xs font-semibold"
              >
                {isFa ? 'حذف نود' : 'Remove Node'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Telegram Bot & Cloudflare API Credentials */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="glass-panel rounded-2xl p-5 space-y-3.5">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            {isFa ? 'اتصال ربات تلگرام' : 'Telegram Bot Settings'}
          </h3>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Bot Token</label>
            <input
              dir="ltr"
              type="password"
              value={config.tgToken}
              onChange={(e) => onUpdateConfig({ tgToken: e.target.value })}
              className="glass-input w-full rounded-xl px-3.5 py-2 text-xs font-mono-num"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Chat ID</label>
              <input
                dir="ltr"
                value={config.tgChatId}
                onChange={(e) => onUpdateConfig({ tgChatId: e.target.value })}
                className="glass-input w-full rounded-xl px-3.5 py-2 text-xs font-mono-num"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Admin ID</label>
              <input
                dir="ltr"
                value={config.tgAdminId}
                onChange={(e) => onUpdateConfig({ tgAdminId: e.target.value })}
                className="glass-input w-full rounded-xl px-3.5 py-2 text-xs font-mono-num"
              />
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-3.5">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            {isFa ? 'تنظیمات کلودفلر (Auto-Deploy)' : 'Cloudflare API Settings'}
          </h3>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">CF Account ID</label>
            <input
              dir="ltr"
              value={config.cfAccountId}
              onChange={(e) => onUpdateConfig({ cfAccountId: e.target.value })}
              className="glass-input w-full rounded-xl px-3.5 py-2 text-xs font-mono-num"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">CF API Token</label>
              <input
                dir="ltr"
                type="password"
                value={config.cfApiToken}
                onChange={(e) => onUpdateConfig({ cfApiToken: e.target.value })}
                placeholder="••••••••"
                className="glass-input w-full rounded-xl px-3.5 py-2 text-xs font-mono-num"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Worker Name</label>
              <input
                dir="ltr"
                value={config.cfWorkerName}
                onChange={(e) => onUpdateConfig({ cfWorkerName: e.target.value })}
                className="glass-input w-full rounded-xl px-3.5 py-2 text-xs font-mono-num"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------- LOGS VIEW -------------------- */
export function LogsView({
  lang,
  logs,
  onClearLogs,
}: {
  lang: Lang;
  logs: LogEntry[];
  onClearLogs: () => void;
}) {
  const isFa = lang === 'fa';
  const [filter, setFilter] = useState<'all' | LogEntry['level']>('all');
  const shown = logs.filter((l) => filter === 'all' || l.level === filter);

  const colorMap: Record<LogEntry['level'], string> = {
    info: 'text-blue-400',
    warn: 'text-amber-400',
    error: 'text-rose-400',
    security: 'text-indigo-400',
  };

  return (
    <div className="space-y-5 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            {isFa ? 'گزارش رویدادها (Logs)' : 'System Logs'}
          </h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {isFa ? 'تاریخچه رخدادهای ربات، سهمیه، رله و همگام‌سازی نودها.' : 'Events from Telegram bot, quota guard, relays, and updater.'}
          </p>
        </div>
        <button onClick={onClearLogs} className="btn-rose rounded-xl px-4 py-2 text-xs font-semibold self-start">
          {isFa ? 'پاکسازی لاگ‌ها' : 'Clear Logs'}
        </button>
      </div>

      <div className="inline-flex items-center gap-1 p-1 rounded-xl glass-subtle">
        {(['all', 'info', 'warn', 'error', 'security'] as const).map((lvl) => (
          <button
            key={lvl}
            onClick={() => setFilter(lvl)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize ${
              filter === lvl ? 'bg-blue-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            {lvl}
          </button>
        ))}
      </div>

      <div className="glass-panel rounded-2xl divide-y divide-[var(--glass-border)]">
        {shown.map((entry) => (
          <div key={entry.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-mono-num text-[var(--text-muted)]">{entry.time}</span>
                <span>·</span>
                <span className={`font-semibold uppercase ${colorMap[entry.level]}`}>{entry.level}</span>
                <span>·</span>
                <span className="text-[var(--text-secondary)]">{entry.source}</span>
              </div>
              <p className="text-sm text-[var(--text-primary)]">{isFa ? entry.messageFa : entry.messageEn}</p>
            </div>
          </div>
        ))}
        {shown.length === 0 && (
          <div className="p-10 text-center text-sm text-[var(--text-muted)]">
            {isFa ? 'گزارشی ثبت نشده است.' : 'No log entries recorded.'}
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------- HELP & SUPPORT VIEW (Preserves t.me/KhodePICKO) -------------------- */
export function HelpView({ lang }: { lang: Lang }) {
  const isFa = lang === 'fa';
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string>('faq-1');

  const items = faqItems.filter((f) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (isFa ? f.qFa + f.aFa : f.qEn + f.aEn).toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">
          {isFa ? 'راهنما و سوالات پرتکرار' : 'Help & Common Questions'}
        </h2>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          {isFa ? 'پاسخ سریع درباره تنظیمات ورکر، ربات و لینک اشتراک.' : 'Quick answers about Worker setup, Telegram bot, and subscriptions.'}
        </p>
      </div>

      {/* Preserved Support & Telegram Card */}
      <div className="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-[var(--text-primary)]">
            {isFa ? 'پشتیبانی و تلگرام' : 'Support & Telegram'}
          </h3>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            {isFa
              ? 'برای دریافت راهنمایی مستقیم یا گزارش مشکل، با تلگرام پشتیبانی در ارتباط باشید.'
              : 'For direct assistance or issue reports, reach out via official Telegram support.'}
          </p>
        </div>
        <a
          href={SUPPORT_TG_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-sapphire rounded-xl px-5 py-2.5 text-xs font-mono-num font-semibold flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
        >
          <Send className="h-4 w-4" />
          <span>{SUPPORT_TG_LABEL}</span>
        </a>
      </div>

      <div className="relative">
        <Search className="h-4 w-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={isFa ? 'جستجو در سوالات…' : 'Search questions…'}
          className="glass-input w-full rounded-xl ps-10 pe-4 py-2.5 text-sm"
        />
      </div>

      <div className="space-y-3">
        {items.map((item) => {
          const open = openId === item.id;
          return (
            <div key={item.id} className="glass-panel rounded-2xl overflow-hidden">
              <button
                onClick={() => setOpenId(open ? '' : item.id)}
                className="w-full px-5 py-4 flex items-center justify-between text-start gap-3"
              >
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  {isFa ? item.qFa : item.qEn}
                </span>
                <ChevronDown className={`h-4 w-4 text-[var(--text-muted)] shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
              </button>
              {open && (
                <div className="px-5 pb-4 text-sm leading-relaxed text-[var(--text-secondary)] border-t border-[var(--glass-border)] pt-3">
                  {isFa ? item.aFa : item.aEn}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
  danger,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="glass-subtle rounded-xl px-4 py-3 flex items-center justify-between gap-3 w-full text-start hover:bg-white/[0.06] transition-colors"
    >
      <span className="text-xs font-semibold text-[var(--text-primary)]">{label}</span>
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${
          checked ? (danger ? 'bg-rose-500' : 'bg-emerald-500') : 'bg-slate-500/35'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
            checked ? 'translate-x-4 rtl:-translate-x-4' : 'translate-x-0.5 rtl:-translate-x-0.5'
          }`}
        />
      </span>
    </button>
  );
}
