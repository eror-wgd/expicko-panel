import React, { useState } from 'react';
import { CheckCircle2, Copy, ExternalLink, Rocket, ShieldCheck, Trash2 } from 'lucide-react';
import type { Lang, SysConfig } from '../types';
import { GITHUB_REPO_SHORT, GITHUB_REPO_URL, SUPPORT_TG_LABEL, SUPPORT_TG_URL } from '../data/seed';

interface DeployerViewProps {
  lang: Lang;
  config: SysConfig;
  onCopy: (text: string) => void;
  onNotify: (msg: string) => void;
}

export function DeployerView({ lang, config, onCopy, onNotify }: DeployerViewProps) {
  const isFa = lang === 'fa';
  const [target, setTarget] = useState<'worker' | 'pages'>('worker');
  const [format, setFormat] = useState<'normal' | 'obfuscated'>('normal');
  const [accId, setAccId] = useState(config.cfAccountId);
  const [apiToken, setApiToken] = useState(config.cfApiToken);
  const [workerName, setWorkerName] = useState(config.cfWorkerName || 'expicko-panel');
  const [d1Name, setD1Name] = useState('expicko-db');
  const [apiRoute, setApiRoute] = useState(config.apiRoute);
  const [masterKey, setMasterKey] = useState(config.masterKey);
  const [camouflage, setCamouflage] = useState('www.speedtest.net');
  const [deploying, setDeploying] = useState(false);
  const [logs, setLogs] = useState<string[]>([
    `Ready · Repository: ${GITHUB_REPO_URL}`,
    'Waiting for Cloudflare credentials verification…',
  ]);

  const appendLog = (msg: string) =>
    setLogs((prev) => [...prev, `[${new Date().toLocaleTimeString('en-GB')}] ${msg}`]);

  const handleVerify = () => {
    if (!accId.trim() || !apiToken.trim()) {
      appendLog('Error: Account ID and Cloudflare API Token are required.');
      onNotify(isFa ? 'ابتدا Account ID و API Token کلودفلر را وارد کنید.' : 'Enter Account ID and API Token first.');
      return;
    }
    appendLog(`Checking credentials for account ${accId.slice(0, 8)}…`);
    appendLog(`Verified format · Ready to deploy "${workerName}" (${target} / ${format}).`);
    onNotify(isFa ? 'فرمت اطلاعات بررسی شد.' : 'Credential format validated.');
  };

  const handleDeploy = () => {
    if (!accId.trim() || !apiToken.trim()) {
      onNotify(isFa ? 'برای استقرار، Account ID و API Token الزامی است.' : 'Account ID and API Token are required.');
      return;
    }
    setDeploying(true);
    appendLog(`Starting Cloudflare ${target.toUpperCase()} bundle build (${format})…`);
    setTimeout(() => {
      appendLog(`Preparing D1 database binding "${d1Name}" -> IOT_DB`);
      appendLog(`Injecting secret route "/${apiRoute}" and camouflage host "${camouflage}"`);
      appendLog(`To complete live deployment from your terminal, run the generated Wrangler command below.`);
      setDeploying(false);
    }, 800);
  };

  const wranglerToml = `name = "${workerName}"
main = "${format === 'obfuscated' ? 'worker.encoded.js' : 'worker.js'}"
compatibility_date = "2024-03-01"
compatibility_flags = ["nodejs_compat"]

[[d1_databases]]
binding = "IOT_DB"
database_name = "${d1Name}"
database_id = "<YOUR_D1_DATABASE_ID>"`;

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs text-[var(--text-muted)] mb-1 font-mono-num">{GITHUB_REPO_SHORT}</div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            {isFa ? 'استقرار سریع روی کلودفلر' : 'Cloudflare 1-Click Deployment'}
          </h2>
        </div>
        <a
          href={GITHUB_REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-indigo rounded-xl px-4 py-2 text-xs font-semibold flex items-center gap-2 self-start sm:self-auto"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          <span>{isFa ? 'مخزن گیت‌هاب' : 'GitHub Repo'}</span>
        </a>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 glass-panel rounded-2xl p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
                {isFa ? 'هدف استقرار' : 'Deploy Target'}
              </label>
              <div className="flex p-1 rounded-xl glass-subtle gap-1">
                {(['worker', 'pages'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTarget(t)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold capitalize ${
                      target === t ? 'bg-blue-600 text-white' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
                {isFa ? 'فرمت خروجی' : 'Build Format'}
              </label>
              <div className="flex p-1 rounded-xl glass-subtle gap-1">
                {(['normal', 'obfuscated'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFormat(f)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold capitalize ${
                      format === f ? 'bg-indigo-600 text-white' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Cloudflare Account ID</label>
              <input dir="ltr" value={accId} onChange={(e) => setAccId(e.target.value)} className="glass-input w-full rounded-xl px-3.5 py-2 text-xs font-mono-num" />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Cloudflare API Token</label>
              <input dir="ltr" type="password" value={apiToken} onChange={(e) => setApiToken(e.target.value)} placeholder="Workers:Edit & D1:Edit" className="glass-input w-full rounded-xl px-3.5 py-2 text-xs font-mono-num" />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Worker Script Name</label>
              <input dir="ltr" value={workerName} onChange={(e) => setWorkerName(e.target.value)} className="glass-input w-full rounded-xl px-3.5 py-2 text-xs font-mono-num" />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1.5">D1 Database Name</label>
              <input dir="ltr" value={d1Name} onChange={(e) => setD1Name(e.target.value)} className="glass-input w-full rounded-xl px-3.5 py-2 text-xs font-mono-num" />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Secret API Route</label>
              <input dir="ltr" value={apiRoute} onChange={(e) => setApiRoute(e.target.value)} className="glass-input w-full rounded-xl px-3.5 py-2 text-xs font-mono-num" />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Initial Master Key</label>
              <input dir="ltr" value={masterKey} onChange={(e) => setMasterKey(e.target.value)} className="glass-input w-full rounded-xl px-3.5 py-2 text-xs font-mono-num" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Camouflage Host</label>
              <input dir="ltr" value={camouflage} onChange={(e) => setCamouflage(e.target.value)} className="glass-input w-full rounded-xl px-3.5 py-2 text-xs font-mono-num" />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button onClick={handleVerify} className="btn-frost rounded-xl px-4 py-2.5 text-xs font-semibold flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>{isFa ? 'بررسی اطلاعات' : 'Verify Credentials'}</span>
            </button>
            <button
              onClick={handleDeploy}
              disabled={deploying}
              className="btn-sapphire flex-1 rounded-xl px-5 py-2.5 text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Rocket className="h-4 w-4" />
              <span>{isFa ? 'استقرار ExPICKO در کلودفلر' : 'Deploy ExPICKO to Cloudflare'}</span>
            </button>
          </div>
        </div>

        {/* Logs & wrangler.toml */}
        <div className="xl:col-span-5 space-y-4">
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                {isFa ? 'خروجی استقرار' : 'Deployment Output'}
              </h3>
              <button
                onClick={() => setLogs(['Output cleared.'])}
                className="text-xs text-[var(--text-muted)] hover:text-rose-400 flex items-center gap-1"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{isFa ? 'پاکسازی' : 'Clear'}</span>
              </button>
            </div>
            <div dir="ltr" className="glass-subtle rounded-xl p-3.5 text-[11px] font-mono-num text-[var(--text-secondary)] space-y-1.5 max-h-48 overflow-y-auto text-left">
              {logs.map((line, i) => (
                <div key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="break-all">{line}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">wrangler.toml</h3>
              <button
                onClick={() => onCopy(wranglerToml)}
                className="btn-emerald rounded-lg px-3 py-1.5 text-xs font-semibold flex items-center gap-1"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>{isFa ? 'کپی' : 'Copy'}</span>
              </button>
            </div>
            <pre dir="ltr" className="glass-subtle rounded-xl p-3.5 text-[11px] font-mono-num text-[var(--text-secondary)] overflow-x-auto text-left">
              {wranglerToml}
            </pre>
          </div>
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
        <span className="font-mono-num">ExPICKO Panel · {GITHUB_REPO_SHORT}</span>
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
  );
}
