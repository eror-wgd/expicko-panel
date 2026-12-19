import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import QRCode from 'qrcode';
import { AlertTriangle, Check, Copy, Sparkles, X } from 'lucide-react';
import type { Lang } from '../types';
import { changelogEntries } from '../data/seed';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  tone?: 'danger' | 'amber' | 'primary';
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmText = 'تایید',
  cancelText = 'انصراف',
  tone = 'danger',
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const btnClass =
    tone === 'danger' ? 'btn-rose' : tone === 'amber' ? 'btn-amber' : 'btn-sapphire';

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md rounded-2xl glass-panel-strong p-6"
          >
            <div className="flex items-start justify-between gap-4 mb-3">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    tone === 'danger'
                      ? 'bg-rose-500/15 text-rose-400 border border-rose-500/25'
                      : tone === 'amber'
                        ? 'bg-amber-500/15 text-amber-400 border border-amber-500/25'
                        : 'bg-blue-500/15 text-blue-400 border border-blue-500/25'
                  }`}
                >
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">{title}</h3>
              </div>
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-white/10 hover:text-[var(--text-primary)] transition-colors"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)] mb-6">{message}</p>
            <div className="flex items-center justify-end gap-2.5">
              <button
                onClick={onClose}
                className="btn-frost rounded-xl px-4 py-2 text-sm font-medium whitespace-nowrap"
              >
                {cancelText}
              </button>
              <button
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
                className={`${btnClass} rounded-xl px-5 py-2 text-sm font-semibold whitespace-nowrap`}
              >
                {confirmText}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface PromptDialogProps {
  open: boolean;
  title: string;
  message: string;
  defaultValue?: string;
  placeholder?: string;
  confirmText?: string;
  cancelText?: string;
  onSubmit: (value: string) => void;
  onClose: () => void;
}

export function PromptDialog({
  open,
  title,
  message,
  defaultValue = '',
  placeholder = '',
  confirmText = 'ثبت',
  cancelText = 'انصراف',
  onSubmit,
  onClose,
}: PromptDialogProps) {
  const [val, setVal] = useState(defaultValue);

  useEffect(() => {
    if (open) setVal(defaultValue);
  }, [open, defaultValue]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
          />
          <motion.form
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onSubmit={(e) => {
              e.preventDefault();
              onSubmit(val);
              onClose();
            }}
            className="relative z-10 w-full max-w-md rounded-2xl glass-panel-strong p-6"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-base font-bold text-[var(--text-primary)]">{title}</h3>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-white/10"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm text-[var(--text-secondary)] mb-4">{message}</p>
            <input
              autoFocus
              type="text"
              value={val}
              onChange={(e) => setVal(e.target.value)}
              placeholder={placeholder}
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm font-mono-num mb-5"
            />
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="btn-frost rounded-xl px-4 py-2 text-sm font-medium whitespace-nowrap"
              >
                {cancelText}
              </button>
              <button
                type="submit"
                className="btn-sapphire rounded-xl px-5 py-2 text-sm font-semibold whitespace-nowrap"
              >
                {confirmText}
              </button>
            </div>
          </motion.form>
        </div>
      )}
    </AnimatePresence>
  );
}

interface QrModalProps {
  open: boolean;
  title: string;
  value: string;
  lang: Lang;
  onCopy: (text: string) => void;
  onClose: () => void;
}

export function QrModal({ open, title, value, lang, onCopy, onClose }: QrModalProps) {
  const [dataUrl, setDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open || !value) return;
    QRCode.toDataURL(value, {
      width: 280,
      margin: 2,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then(setDataUrl)
      .catch(() => setDataUrl(''));
  }, [open, value]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-sm rounded-2xl glass-panel-strong p-6 text-center"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[var(--text-primary)] truncate">{title}</h3>
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-white/10"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mx-auto mb-4 flex h-60 w-60 items-center justify-center rounded-2xl bg-white p-3 shadow-lg">
              {dataUrl ? (
                <img src={dataUrl} alt={title} className="h-full w-full object-contain rounded-lg" />
              ) : (
                <span className="text-xs text-slate-500">Generating QR…</span>
              )}
            </div>
            <div
              dir="ltr"
              className="glass-subtle rounded-xl p-2.5 text-[11px] font-mono-num text-[var(--text-secondary)] break-all max-h-20 overflow-y-auto mb-4 text-left"
            >
              {value}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  onCopy(value);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1600);
                }}
                className="btn-sapphire flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold flex items-center justify-center gap-2 whitespace-nowrap"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                <span>{copied ? (lang === 'fa' ? 'کپی شد' : 'Copied') : lang === 'fa' ? 'کپی لینک' : 'Copy Link'}</span>
              </button>
              <button
                onClick={onClose}
                className="btn-frost rounded-xl px-4 py-2.5 text-sm font-medium whitespace-nowrap"
              >
                {lang === 'fa' ? 'بستن' : 'Close'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface AddNodeModalProps {
  open: boolean;
  lang: Lang;
  onAdd: (name: string, url: string, apiKey: string, region: string) => void;
  onClose: () => void;
}

export function AddNodeModal({ open, lang, onAdd, onClose }: AddNodeModalProps) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [region, setRegion] = useState('Germany');

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
          />
          <motion.form
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!url.trim() || !apiKey.trim()) return;
              onAdd(name.trim() || 'Edge Node', url.trim(), apiKey.trim(), region);
              setName('');
              setUrl('');
              setApiKey('');
              onClose();
            }}
            className="relative z-10 w-full max-w-md rounded-2xl glass-panel-strong p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {lang === 'fa' ? 'اتصال نود جدید' : 'Link New Edge Node'}
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3.5 mb-6">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  {lang === 'fa' ? 'نام نمایشی' : 'Display Name'}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={lang === 'fa' ? 'مثلاً آلمان ۲' : 'e.g. Frankfurt Backup'}
                  className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  {lang === 'fa' ? 'آدرس نود (Node URL)' : 'Node URL'}
                </label>
                <input
                  dir="ltr"
                  required
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://node2.workers.dev"
                  className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm font-mono-num"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                    {lang === 'fa' ? 'کلید API' : 'API Key'}
                  </label>
                  <input
                    dir="ltr"
                    required
                    type="text"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="ex_..."
                    className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                    {lang === 'fa' ? 'موقعیت' : 'Region'}
                  </label>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  >
                    <option value="Germany">Germany (FRA)</option>
                    <option value="Netherlands">Netherlands (AMS)</option>
                    <option value="Finland">Finland (HEL)</option>
                    <option value="France">France (CDG)</option>
                    <option value="Turkey">Turkey (IST)</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5">
              <button type="button" onClick={onClose} className="btn-frost rounded-xl px-4 py-2 text-sm font-medium">
                {lang === 'fa' ? 'انصراف' : 'Cancel'}
              </button>
              <button type="submit" className="btn-emerald rounded-xl px-5 py-2 text-sm font-semibold">
                {lang === 'fa' ? 'اتصال نود' : 'Link Node'}
              </button>
            </div>
          </motion.form>
        </div>
      )}
    </AnimatePresence>
  );
}

interface VersionModalProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
}

export function VersionModal({ open, lang, onClose }: VersionModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            className="relative z-10 w-full max-w-lg rounded-2xl glass-panel-strong p-6 max-h-[82vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-5 w-5 text-blue-400" />
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  {lang === 'fa' ? 'تغییرات نسخه‌های ExPICKO Panel' : 'ExPICKO Panel Release Notes'}
                </h3>
              </div>
              <button onClick={onClose} className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-white/10">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-5">
              {changelogEntries.map((entry) => (
                <div key={entry.version} className="border-b border-[var(--glass-border)] pb-4 last:border-b-0 last:pb-0">
                  <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mb-1">
                    <span className="font-mono-num font-semibold text-blue-400">v{entry.version}</span>
                    <span>·</span>
                    <span className="font-mono-num">{entry.date}</span>
                  </div>
                  <h4 className="text-sm font-bold text-[var(--text-primary)] mb-2">
                    {lang === 'fa' ? entry.titleFa : entry.titleEn}
                  </h4>
                  <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                    {(lang === 'fa' ? entry.notesFa : entry.notesEn).map((note, idx) => (
                      <li key={idx} className="leading-relaxed">
                        • {note}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-6 flex justify-end">
              <button onClick={onClose} className="btn-sapphire rounded-xl px-5 py-2 text-sm font-semibold">
                {lang === 'fa' ? 'متوجه شدم' : 'Got it'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface CodePreviewModalProps {
  open: boolean;
  title: string;
  content: string;
  lang: Lang;
  onCopy: (text: string) => void;
  onClose: () => void;
}

export function CodePreviewModal({ open, title, content, lang, onCopy, onClose }: CodePreviewModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            className="relative z-10 w-full max-w-2xl rounded-2xl glass-panel-strong p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[var(--text-primary)]">{title}</h3>
              <button onClick={onClose} className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-white/10">
                <X className="h-4 w-4" />
              </button>
            </div>
            <pre
              dir="ltr"
              className="glass-subtle rounded-xl p-4 text-xs font-mono-num text-[var(--text-secondary)] max-h-[55vh] overflow-auto text-left leading-relaxed whitespace-pre"
            >
              {content}
            </pre>
            <div className="mt-4 flex items-center justify-end gap-2.5">
              <button onClick={onClose} className="btn-frost rounded-xl px-4 py-2 text-sm font-medium">
                {lang === 'fa' ? 'بستن' : 'Close'}
              </button>
              <button
                onClick={() => onCopy(content)}
                className="btn-indigo rounded-xl px-5 py-2 text-sm font-semibold flex items-center gap-2"
              >
                <Copy className="h-4 w-4" />
                <span>{lang === 'fa' ? 'کپی خروجی' : 'Copy Output'}</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
