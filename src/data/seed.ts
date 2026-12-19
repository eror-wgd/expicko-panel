import type { ConfigEntry, LogEntry, SubscriberUser, SysConfig } from '../types';

export const SUPPORT_TG_URL = 'https://t.me/KhodePICKO';
export const SUPPORT_TG_LABEL = 'support: t.me/KhodePICKO';
export const GITHUB_REPO_URL = 'https://github.com/eror-wgd/expicko-panel';
export const GITHUB_REPO_SHORT = 'eror-wgd/expicko-panel';

export const TLS_PORTS = [443, 2053, 2083, 2087, 2096, 8443];
export const NON_TLS_PORTS = [80, 8080, 8880, 2052, 2082, 2086];
export const ALL_PORTS = [...TLS_PORTS, ...NON_TLS_PORTS];

export const initialSysConfig: SysConfig = {
  name: 'ExPICKO Main Edge',
  version: '4.0.0',
  protocolMode: 'both',
  defaultPort: 443,
  activePorts: [443, 2053, 2083, 8443, 80, 8080],
  deviceUuid: '8f4c1a2e-9b7d-4e3f-a1c5-7d2e9f0b4a8c',
  apiRoute: 'expicko-gate',
  masterKey: 'pk_live_ex9f2kL8mN4vQ1wR',
  githubRepo: GITHUB_REPO_SHORT,
  customSubUa: 'ExPICKO-Client/4.0',
  customPanelUrl: 'edge.expicko-net.workers.dev',
  silentAlerts: false,
  killSwitch: false,
  autoUpdate: true,
  updateFormat: 'normal',
  cleanIps:
    '104.16.132.229#CF-DE-01\n104.17.148.10#CF-NL-02\n172.67.70.44#CF-FI-03\n162.159.135.42#CF-TR-04\n104.18.25.191#CF-FR-05',
  tlsFingerprint: 'chrome',
  resolverIp: '1.1.1.1',
  customDnsDoh: 'https://cloudflare-dns.com/dns-query',
  proxyIps:
    'relay-de.expicko.net:443#DE-Frankfurt\nrelay-nl.expicko.net:443#NL-Amsterdam\nrelay-fi.expicko.net:2053#FI-Helsinki',
  nat64Prefix: '2606:4700:4700::64',
  includeDirectConfigs: true,
  customDirectRouting: 'geosite:category-ir\ngeoip:ir\ngeoip:private',
  upstreamVless: '',
  nameStrategy: 'type-user-port',
  namePrefix: 'ExPICKO',
  requestsPerGb: 18500,
  tfoEnabled: true,
  echEnabled: true,
  tgToken: '7412895310:AAH_ex_sample_token_hidden',
  tgChatId: '598241039',
  tgAdminId: '598241039',
  cfAccountId: 'a1b2c3d4e5f60718293a4b5c6d7e8f90',
  cfApiToken: '',
  cfWorkerName: 'expicko-panel',
  apiKeys: [
    {
      id: 'ak-1',
      label: 'Cluster Sync Key',
      value: 'ex_k9m2p5r8v1x4z7',
      createdAt: '2026-11-12',
    },
    {
      id: 'ak-2',
      label: 'Bot Webhook Secret',
      value: 'ex_wh_4n7q0t3w6y9b',
      createdAt: '2026-12-01',
    },
  ],
  fakeConfigs: [
    {
      id: 'fk-1',
      label: 'Status Notice',
      uri: 'vless://00000000-0000-0000-0000-000000000000@127.0.0.1:443#ExPICKO%20Status',
    },
  ],
  linkedNodes: [
    {
      id: 'node-de',
      name: 'Frankfurt Edge',
      url: 'https://de-node.expicko.workers.dev',
      apiKey: 'ex_de_82a1c4f9',
      region: 'Germany',
      colo: 'FRA',
      pingMs: 68,
      usersCount: 24,
      online: true,
    },
    {
      id: 'node-nl',
      name: 'Amsterdam Relay',
      url: 'https://nl-node.expicko.workers.dev',
      apiKey: 'ex_nl_19d4e7b2',
      region: 'Netherlands',
      colo: 'AMS',
      pingMs: 74,
      usersCount: 18,
      online: true,
    },
    {
      id: 'node-fi',
      name: 'Helsinki Clean',
      url: 'https://fi-node.expicko.workers.dev',
      apiKey: 'ex_fi_55c0a8d1',
      region: 'Finland',
      colo: 'HEL',
      pingMs: 92,
      usersCount: 11,
      online: false,
    },
  ],
};

function makeDailyHistory(baseGb: number, multiplier = 1) {
  const days = ['12/05', '12/06', '12/07', '12/08', '12/09', '12/10', '12/11', '12/12', '12/13', '12/14', '12/15', '12/16', '12/17', '12/18'];
  const curve = [0.62, 0.78, 0.91, 0.54, 1.05, 1.28, 0.96, 1.18, 0.84, 1.35, 1.42, 1.08, 0.92, 1.15];
  return days.map((day, idx) => {
    const dl = Number((baseGb * curve[idx] * multiplier).toFixed(2));
    const ul = Number((dl * 0.24).toFixed(2));
    return {
      day,
      downloadGb: dl,
      uploadGb: ul,
      requests: Math.round((dl + ul) * 1650),
    };
  });
}

export const initialUsers: SubscriberUser[] = [
  {
    id: 'u-101',
    name: 'علی رضایی',
    customConfigName: 'Ali-VIP',
    totalLimitGb: 150,
    dailyLimitGb: 12,
    usedTotalGb: 87.4,
    usedTodayGb: 4.82,
    totalRequests: 148200,
    todayRequests: 8410,
    activeConnections: 3,
    connLimit: 5,
    expiryDays: 21,
    createdAt: '2026-11-28',
    lastActive: '2m ago',
    isPaused: false,
    disabledReason: '',
    customCleanIps: '104.16.132.229#DE',
    customProxyIps: '',
    assignedNodes: 'Frankfurt Edge, Amsterdam Relay',
    mainPanelUrl: '',
    nat64Prefix: '',
    protocolMode: 'both',
    customPorts: [443, 2053, 8443],
    maxConfigs: 24,
    segMode: 'builder',
    segPackets: 'tlshello',
    segMaxSplit: '3',
    segLengths: '10-25,40-80',
    segDelays: '10-20',
    segManual: '',
    tlsMask: 'speed.cloudflare.com',
    notes: 'اشتراک ویژه ماهانه',
    dailyHistory: makeDailyHistory(2.4, 1.15),
  },
  {
    id: 'u-102',
    name: 'سارا محمدی',
    customConfigName: 'Sara-Pro',
    totalLimitGb: 100,
    dailyLimitGb: 8,
    usedTotalGb: 41.2,
    usedTodayGb: 2.15,
    totalRequests: 69400,
    todayRequests: 3920,
    activeConnections: 2,
    connLimit: 3,
    expiryDays: 14,
    createdAt: '2026-12-01',
    lastActive: '9m ago',
    isPaused: false,
    disabledReason: '',
    customCleanIps: '',
    customProxyIps: '',
    assignedNodes: 'Frankfurt Edge',
    mainPanelUrl: '',
    nat64Prefix: '',
    protocolMode: 'vless',
    customPorts: [443, 2083],
    maxConfigs: 16,
    segMode: 'off',
    segPackets: 'tlshello',
    segMaxSplit: '2',
    segLengths: '10-30',
    segDelays: '5-15',
    segManual: '',
    tlsMask: '',
    notes: '',
    dailyHistory: makeDailyHistory(1.4, 0.95),
  },
  {
    id: 'u-103',
    name: 'مهدی کریمی',
    customConfigName: 'Mahdi-Team',
    totalLimitGb: 200,
    dailyLimitGb: 15,
    usedTotalGb: 199.9,
    usedTodayGb: 11.4,
    totalRequests: 312800,
    todayRequests: 17900,
    activeConnections: 0,
    connLimit: 6,
    expiryDays: 8,
    createdAt: '2026-11-10',
    lastActive: '1h ago',
    isPaused: true,
    disabledReason: 'quota',
    customCleanIps: '',
    customProxyIps: '',
    assignedNodes: 'Amsterdam Relay',
    mainPanelUrl: '',
    nat64Prefix: '',
    protocolMode: 'both',
    customPorts: [443, 80],
    maxConfigs: 20,
    segMode: 'off',
    segPackets: 'tlshello',
    segMaxSplit: '2',
    segLengths: '10-30',
    segDelays: '5-15',
    segManual: '',
    tlsMask: '',
    notes: 'نیازمند تمدید حجم',
    dailyHistory: makeDailyHistory(4.1, 1.25),
  },
  {
    id: 'u-104',
    name: 'نگار حسینی',
    customConfigName: 'Negar-Home',
    totalLimitGb: 80,
    dailyLimitGb: 6,
    usedTotalGb: 52.8,
    usedTodayGb: 6.02,
    totalRequests: 91200,
    todayRequests: 10240,
    activeConnections: 0,
    connLimit: 4,
    expiryDays: 19,
    createdAt: '2026-11-26',
    lastActive: '25m ago',
    isPaused: true,
    disabledReason: 'daily_quota',
    customCleanIps: '',
    customProxyIps: '',
    assignedNodes: 'Frankfurt Edge',
    mainPanelUrl: '',
    nat64Prefix: '',
    protocolMode: 'trojan',
    customPorts: [443, 8443],
    maxConfigs: 12,
    segMode: 'off',
    segPackets: 'tlshello',
    segMaxSplit: '2',
    segLengths: '10-30',
    segDelays: '5-15',
    segManual: '',
    tlsMask: '',
    notes: 'سقف روزانه تکمیل شده',
    dailyHistory: makeDailyHistory(1.9, 1.1),
  },
  {
    id: 'u-105',
    name: 'امیرحسین نجفی',
    customConfigName: 'Amir-Gaming',
    totalLimitGb: 0,
    dailyLimitGb: 20,
    usedTotalGb: 164.5,
    usedTodayGb: 5.64,
    totalRequests: 245100,
    todayRequests: 8820,
    activeConnections: 4,
    connLimit: 0,
    expiryDays: 42,
    createdAt: '2026-10-19',
    lastActive: 'just now',
    isPaused: false,
    disabledReason: '',
    customCleanIps: '172.67.70.44#FI-Game',
    customProxyIps: '',
    assignedNodes: 'Frankfurt Edge, Helsinki Clean',
    mainPanelUrl: '',
    nat64Prefix: '',
    protocolMode: 'both',
    customPorts: [443, 2053, 2083, 8443],
    maxConfigs: 30,
    segMode: 'builder',
    segPackets: '1-3',
    segMaxSplit: '2',
    segLengths: '20-50',
    segDelays: '5-12',
    segManual: '',
    tlsMask: '',
    notes: 'کانفیگ اختصاصی پینگ پایین',
    dailyHistory: makeDailyHistory(3.2, 0.9),
  },
  {
    id: 'u-106',
    name: 'پریا اکبری',
    customConfigName: 'Paria-Mobile',
    totalLimitGb: 60,
    dailyLimitGb: 5,
    usedTotalGb: 19.3,
    usedTodayGb: 0,
    totalRequests: 33100,
    todayRequests: 0,
    activeConnections: 0,
    connLimit: 2,
    expiryDays: 0,
    createdAt: '2026-12-03',
    lastActive: '3d ago',
    isPaused: true,
    disabledReason: '',
    customCleanIps: '',
    customProxyIps: '',
    assignedNodes: 'Amsterdam Relay',
    mainPanelUrl: '',
    nat64Prefix: '',
    protocolMode: 'vless',
    customPorts: [443],
    maxConfigs: 10,
    segMode: 'off',
    segPackets: 'tlshello',
    segMaxSplit: '2',
    segLengths: '10-30',
    segDelays: '5-15',
    segManual: '',
    tlsMask: '',
    notes: 'توقف موقت به درخواست کاربر',
    dailyHistory: makeDailyHistory(0.8, 0.7),
  },
  {
    id: 'u-107',
    name: 'دانیال قاسمی',
    customConfigName: 'Danial-Dev',
    totalLimitGb: 120,
    dailyLimitGb: 10,
    usedTotalGb: 78.6,
    usedTodayGb: 3.4,
    totalRequests: 118400,
    todayRequests: 5110,
    activeConnections: 2,
    connLimit: 4,
    expiryDays: -2,
    createdAt: '2026-11-16',
    lastActive: '2d ago',
    isPaused: true,
    disabledReason: 'expired',
    customCleanIps: '',
    customProxyIps: '',
    assignedNodes: 'Frankfurt Edge',
    mainPanelUrl: '',
    nat64Prefix: '',
    protocolMode: 'both',
    customPorts: [443, 8443],
    maxConfigs: 18,
    segMode: 'off',
    segPackets: 'tlshello',
    segMaxSplit: '2',
    segLengths: '10-30',
    segDelays: '5-15',
    segManual: '',
    tlsMask: '',
    notes: 'تاریخ انقضا به پایان رسید',
    dailyHistory: makeDailyHistory(2.1, 0.85),
  },
];

export const panelTrafficSeries = [
  { date: '12/05', totalGb: 42.1, downloadGb: 33.6, uploadGb: 8.5, requests: 64200, vless: 27.4, trojan: 14.7 },
  { date: '12/06', totalGb: 48.6, downloadGb: 38.9, uploadGb: 9.7, requests: 72100, vless: 31.2, trojan: 17.4 },
  { date: '12/07', totalGb: 55.2, downloadGb: 44.1, uploadGb: 11.1, requests: 81400, vless: 35.8, trojan: 19.4 },
  { date: '12/08', totalGb: 39.4, downloadGb: 31.2, uploadGb: 8.2, requests: 58900, vless: 24.9, trojan: 14.5 },
  { date: '12/09', totalGb: 61.8, downloadGb: 49.4, uploadGb: 12.4, requests: 94300, vless: 40.1, trojan: 21.7 },
  { date: '12/10', totalGb: 72.3, downloadGb: 57.6, uploadGb: 14.7, requests: 110500, vless: 46.8, trojan: 25.5 },
  { date: '12/11', totalGb: 64.0, downloadGb: 51.3, uploadGb: 12.7, requests: 97800, vless: 41.2, trojan: 22.8 },
  { date: '12/12', totalGb: 68.5, downloadGb: 54.8, uploadGb: 13.7, requests: 103900, vless: 44.9, trojan: 23.6 },
  { date: '12/13', totalGb: 59.1, downloadGb: 47.0, uploadGb: 12.1, requests: 89600, vless: 38.4, trojan: 20.7 },
  { date: '12/14', totalGb: 79.4, downloadGb: 63.5, uploadGb: 15.9, requests: 121200, vless: 51.6, trojan: 27.8 },
  { date: '12/15', totalGb: 84.2, downloadGb: 67.1, uploadGb: 17.1, requests: 128400, vless: 54.7, trojan: 29.5 },
  { date: '12/16', totalGb: 71.7, downloadGb: 57.4, uploadGb: 14.3, requests: 109100, vless: 46.3, trojan: 25.4 },
  { date: '12/17', totalGb: 66.9, downloadGb: 53.5, uploadGb: 13.4, requests: 101800, vless: 43.2, trojan: 23.7 },
  { date: '12/18', totalGb: 76.4, downloadGb: 61.2, uploadGb: 15.2, requests: 116500, vless: 49.4, trojan: 27.0 },
];

export const hourlyActivitySeries = [
  { hour: '00', gb: 1.8, ping: 68 },
  { hour: '02', gb: 1.1, ping: 64 },
  { hour: '04', gb: 0.7, ping: 61 },
  { hour: '06', gb: 0.9, ping: 62 },
  { hour: '08', gb: 2.4, ping: 71 },
  { hour: '10', gb: 3.6, ping: 76 },
  { hour: '12', gb: 4.9, ping: 83 },
  { hour: '14', gb: 4.3, ping: 79 },
  { hour: '16', gb: 5.2, ping: 88 },
  { hour: '18', gb: 6.4, ping: 94 },
  { hour: '20', gb: 7.8, ping: 102 },
  { hour: '22', gb: 6.9, ping: 91 },
];

export const initialLogs: LogEntry[] = [
  {
    id: 'l-1',
    time: '22:28:14',
    level: 'info',
    source: 'Telegram Bot',
    messageFa: 'ادمین با دکمه‌ی تعاملی آمار پنل را دریافت کرد.',
    messageEn: 'Admin requested dashboard stats via inline menu.',
  },
  {
    id: 'l-2',
    time: '22:19:03',
    level: 'warn',
    source: 'Quota Guard',
    messageFa: 'کاربر «نگار حسینی» به سقف مصرف روزانه (۶ گیگابایت) رسید و موقتاً متوقف شد.',
    messageEn: 'Subscriber "Negar Hosseini" reached daily limit (6 GB) and was paused.',
  },
  {
    id: 'l-3',
    time: '21:54:47',
    level: 'security',
    source: 'Relay Monitor',
    messageFa: 'قرنطینه موقت ترافیک هوش مصنوعی روی نود Helsinki Clean فعال شد.',
    messageEn: 'Isolated AI routing quarantine triggered on Helsinki Clean.',
  },
  {
    id: 'l-4',
    time: '21:40:11',
    level: 'info',
    source: 'Subscription',
    messageFa: 'فید Clash Meta توسط کلاینت علی رضایی (v2rayNG / Mihomo) همگام‌سازی شد.',
    messageEn: 'Clash Meta feed synced for Ali Rezaei.',
  },
  {
    id: 'l-5',
    time: '20:15:39',
    level: 'error',
    source: 'Node Sync',
    messageFa: 'درخواست بررسی سلامت به fi-node.expicko.workers.dev با تایم‌اوت روبرو شد.',
    messageEn: 'Health check to fi-node.expicko.workers.dev timed out.',
  },
  {
    id: 'l-6',
    time: '19:02:26',
    level: 'info',
    source: 'Updater',
    messageFa: 'مخزن eror-wgd/expicko-panel بررسی شد؛ نسخه 4.0.0 روی کلودفلر فعال است.',
    messageEn: 'Checked eror-wgd/expicko-panel; version 4.0.0 is up to date.',
  },
];

export const sampleConfigs: ConfigEntry[] = [
  {
    id: 'cfg-1',
    name: 'ExPICKO · DE Frankfurt VLESS TLS',
    proto: 'vless',
    mode: 'relay',
    region: 'Germany',
    flag: 'DE',
    host: '104.16.132.229',
    port: 443,
    tls: true,
    pingMs: 68,
    uri: 'vless://8f4c1a2e-9b7d-4e3f-a1c5-7d2e9f0b4a8c@104.16.132.229:443?encryption=none&security=tls&sni=edge.expicko-net.workers.dev&fp=chrome&type=ws&host=edge.expicko-net.workers.dev&path=%2F%3Fed%3D2048#ExPICKO-DE-VLESS-443',
  },
  {
    id: 'cfg-2',
    name: 'ExPICKO · NL Amsterdam Trojan TLS',
    proto: 'trojan',
    mode: 'relay',
    region: 'Netherlands',
    flag: 'NL',
    host: '104.17.148.10',
    port: 2053,
    tls: true,
    pingMs: 74,
    uri: 'trojan://8f4c1a2e-9b7d-4e3f-a1c5-7d2e9f0b4a8c@104.17.148.10:2053?security=tls&sni=edge.expicko-net.workers.dev&fp=chrome&type=ws&host=edge.expicko-net.workers.dev&path=%2Ftr%3Fed%3D2048#ExPICKO-NL-TROJAN-2053',
  },
  {
    id: 'cfg-3',
    name: 'ExPICKO · FI Helsinki Direct Fragment',
    proto: 'vless',
    mode: 'direct',
    region: 'Finland',
    flag: 'FI',
    host: '172.67.70.44',
    port: 8443,
    tls: true,
    pingMs: 89,
    uri: 'vless://8f4c1a2e-9b7d-4e3f-a1c5-7d2e9f0b4a8c@172.67.70.44:8443?encryption=none&security=tls&sni=speed.cloudflare.com&fp=firefox&type=ws&host=edge.expicko-net.workers.dev&path=%2Fdirect%3Fed%3D2048#ExPICKO-FI-DIRECT-8443',
  },
  {
    id: 'cfg-4',
    name: 'ExPICKO · TR Istanbul Low-Ping Gaming',
    proto: 'vless',
    mode: 'gaming',
    region: 'Turkey',
    flag: 'TR',
    host: '162.159.135.42',
    port: 443,
    tls: true,
    pingMs: 54,
    uri: 'vless://8f4c1a2e-9b7d-4e3f-a1c5-7d2e9f0b4a8c@162.159.135.42:443?encryption=none&security=tls&sni=edge.expicko-net.workers.dev&fp=randomized&type=ws&host=edge.expicko-net.workers.dev&path=%2Fgame%3Fed%3D2048#ExPICKO-TR-GAME-443',
  },
  {
    id: 'cfg-5',
    name: 'ExPICKO · FR Paris Trojan Relay',
    proto: 'trojan',
    mode: 'relay',
    region: 'France',
    flag: 'FR',
    host: '104.18.25.191',
    port: 2083,
    tls: true,
    pingMs: 81,
    uri: 'trojan://8f4c1a2e-9b7d-4e3f-a1c5-7d2e9f0b4a8c@104.18.25.191:2083?security=tls&sni=edge.expicko-net.workers.dev&fp=chrome&type=ws&host=edge.expicko-net.workers.dev&path=%2Ftr%3Fed%3D2048#ExPICKO-FR-TROJAN-2083',
  },
  {
    id: 'cfg-6',
    name: 'ExPICKO · DE HTTP 80 Fallback',
    proto: 'vless',
    mode: 'direct',
    region: 'Germany',
    flag: 'DE',
    host: '104.16.132.229',
    port: 80,
    tls: false,
    pingMs: 72,
    uri: 'vless://8f4c1a2e-9b7d-4e3f-a1c5-7d2e9f0b4a8c@104.16.132.229:80?encryption=none&security=none&type=ws&host=edge.expicko-net.workers.dev&path=%2F%3Fed%3D2048#ExPICKO-DE-HTTP-80',
  },
];

export const faqItems = [
  {
    id: 'faq-1',
    qFa: 'تفاوت حالت رله (Proxy IP) و کانفیگ مستقیم چیست؟',
    aFa: 'در حالت مستقیم، اتصال بدون واسطه از طریق آی‌پی تمیز کلودفلر انجام می‌شود؛ اما برای سایت‌های پشت کلودفلر یا سرویس‌های هوش مصنوعی مثل ChatGPT و Gemini، استفاده از رله (Proxy IP) یا قرنطینه تفکیک‌شده باعث می‌شود مسیر بدون خطا باز بماند.',
    qEn: 'What is the difference between Relay (Proxy IP) and Direct configs?',
    aEn: 'Direct configs connect straight through Cloudflare Clean IPs. For Cloudflare-fronted domains or AI services (ChatGPT, Gemini), Relay / Proxy IP keeps routing reliable without loopback restrictions.',
  },
  {
    id: 'faq-2',
    qFa: 'چطور دکمه‌های رنگی جدید ربات تلگرام را روی ورکر فعال کنم؟',
    aFa: 'توکن ربات و شناسه عددی ادمین را در تب پیشرفته ذخیره کنید تا وب‌هوک به‌صورت خودکار ثبت شود. ساختار جدید منوها از پارامتر style در InlineKeyboardButton استفاده می‌کند و در نسخه‌های جدید تلگرام دکمه‌ها را با رنگ‌های آبی، سبز و قرمز نمایش می‌دهد.',
    qEn: 'How do I activate the upgraded colored Telegram bot buttons?',
    aEn: 'Save your Bot Token and Admin ID inside the Advanced tab so the webhook registers automatically. The upgraded markup uses Telegram Bot API button styles (primary, success, danger) with clean structured dialogs.',
  },
  {
    id: 'faq-3',
    qFa: 'اگر کاربر به سقف مصرف روزانه برسد چه اتفاقی می‌افتد؟',
    aFa: 'به محض رد شدن از سقف روزانه، سیستم اشتراک را با برچسب Daily Limit متوقف می‌کند تا باقی حجم کل کاربر حفظ شود و روز بعد دوباره به‌صورت خودکار فعال می‌شود.',
    qEn: 'What happens when a subscriber hits their daily quota?',
    aEn: 'The subscription is paused automatically with reason Daily Limit to protect total quota, and automatically resumes at the next daily reset window.',
  },
  {
    id: 'faq-4',
    qFa: 'از کجا بفهمم نسخه جدید ExPICKO Panel منتشر شده؟',
    aFa: 'آدرس مخزن به‌صورت پیش‌فرض روی eror-wgd/expicko-panel تنظیم شده است. اگر آپدیت خودکار فعال باشد، نسخه جدید بدون از دست رفتن اطلاعات D1 بررسی و اعمال می‌شود.',
    qEn: 'How do I check for new ExPICKO Panel releases?',
    aEn: 'The updater points to eror-wgd/expicko-panel by default. With Auto-Update enabled, new releases can be verified and deployed without losing D1 subscriber records.',
  },
  {
    id: 'faq-5',
    qFa: 'کلاینت‌های پیشنهادی برای استفاده از لینک اشتراک کدام‌اند؟',
    aFa: 'روی اندروید v2rayNG و Hiddify، روی iOS اپ Streisand و Shadowrocket، و روی دسکتاپ Clash Meta / Mihomo و v2rayN بیشترین سازگاری را با فرگمنت و خروجی‌های هوشمند پنل دارند.',
    qEn: 'Which client apps work best with the smart subscription link?',
    aEn: 'v2rayNG and Hiddify on Android, Streisand and Shadowrocket on iOS, and Clash Meta / Mihomo or v2rayN on desktop offer full support for fragment and auto-selected profiles.',
  },
];

export const changelogEntries = [
  {
    version: '4.0.0',
    date: '2026-12-18',
    titleFa: 'بازطراحی کامل شیشه‌ای مات و نمودارهای پیشرفته ExPICKO',
    titleEn: 'Complete Frosted Glass Redesign & ExPICKO Analytics',
    notesFa: [
      'بازنویسی کامل ظاهر پنل مدیریت و صفحه اشتراک با تم شیشه‌ای مات (دو حالت تیره و روشن).',
      'اضافه‌شدن نمودارهای تعاملی مصرف کل، سهم پروتکل‌ها، ترافیک ساعتی و تاریخچه روزانه.',
      'افزودن نمودار بزرگ مصرف اشتراک در صفحه کاربر همراه با پیش‌بینی اتمام حجم و سهمیه روزانه.',
      'آپدیت ربات تلگرام با دیالوگ‌های تمیز و دکمه‌های رنگی پیشرفته (style: primary / success / danger).',
      'انتقال آدرس به‌روزرسانی مخزن به github.com/eror-wgd/expicko-panel با حفظ کامل بخش پشتیبانی.',
    ],
    notesEn: [
      'Rebuilt Admin Dashboard and Subscriber Portal with dual-theme frosted glass UI.',
      'Added interactive charts for traffic trends, protocol share, hourly load, and daily history.',
      'Added a large hero subscription usage chart with daily quota breakdown for subscribers.',
      'Upgraded Telegram bot dialogs and inline keyboards with colored button styles.',
      'Updated repository reference to github.com/eror-wgd/expicko-panel while preserving support links.',
    ],
  },
  {
    version: '3.1.0',
    date: '2026-12-04',
    titleFa: 'بهینه‌سازی رله و قرنطینه ترافیک هوش مصنوعی',
    titleEn: 'Relay Stability & AI Traffic Quarantine',
    notesFa: [
      'پشتیبانی کامل از لینک اشتراک هوشمند Clash Meta و Sing-box.',
      'بهبود مدیریت نودهای متصل و محدودیت اتصال هم‌زمان.',
    ],
    notesEn: [
      'Full smart subscription outputs for Clash Meta and Sing-box.',
      'Improved linked node health sync and concurrent connection caps.',
    ],
  },
];

export const sampleClashYaml = `mixed-port: 7890
allow-lan: false
mode: rule
log-level: warning
unified-delay: true
tcp-concurrent: true

proxies:
  - name: "DE · ExPICKO VLESS 443"
    type: vless
    server: 104.16.132.229
    port: 443
    uuid: 8f4c1a2e-9b7d-4e3f-a1c5-7d2e9f0b4a8c
    tls: true
    servername: edge.expicko-net.workers.dev
    client-fingerprint: chrome
    network: ws
    ws-opts:
      path: "/?ed=2048"
      headers:
        Host: edge.expicko-net.workers.dev

proxy-groups:
  - name: "ExPICKO Auto"
    type: url-test
    url: http://www.gstatic.com/generate_204
    interval: 300
    proxies:
      - "DE · ExPICKO VLESS 443"
`;

export const sampleSingboxJson = `{
  "log": { "level": "warn" },
  "dns": {
    "servers": [
      { "tag": "cf-doh", "address": "https://cloudflare-dns.com/dns-query" },
      { "tag": "direct", "address": "1.1.1.1", "detour": "direct" }
    ]
  },
  "outbounds": [
    {
      "type": "vless",
      "tag": "expicko-de-443",
      "server": "104.16.132.229",
      "server_port": 443,
      "uuid": "8f4c1a2e-9b7d-4e3f-a1c5-7d2e9f0b4a8c",
      "tls": {
        "enabled": true,
        "server_name": "edge.expicko-net.workers.dev",
        "utls": { "enabled": true, "fingerprint": "chrome" }
      },
      "transport": {
        "type": "ws",
        "path": "/?ed=2048",
        "headers": { "Host": "edge.expicko-net.workers.dev" }
      }
    },
    { "type": "direct", "tag": "direct" }
  ]
}`;

export const upgradedTelegramWorkerSnippet = `// ExPICKO Panel v4.0 — Upgraded Telegram Bot Markup (worker.js)
// Uses Telegram Bot API colored buttons: style "primary" | "success" | "danger"

const renderProgressBar = (used, total, size = 10) => {
  if (!total || total <= 0) return "━━━━━━━━━━  ∞";
  const ratio = Math.min(1, Math.max(0, used / total));
  const filled = Math.round(ratio * size);
  return "▰".repeat(filled) + "▱".repeat(size - filled) + \`  \${Math.round(ratio * 100)}%\`;
};

const btn = (text, callback_data, style) => {
  const item = { text, callback_data };
  if (style) item.style = style; // "primary" | "success" | "danger"
  return item;
};

function buildExPickoMainMenu({ activePanel, sysConfig, langCode, hostName, isAdmin }) {
  const users = sysConfig.users || [];
  const isPaused = Boolean(sysConfig.killSwitch || sysConfig.isPaused);
  const activeCount = users.filter((u) => !u.isPaused && (!u.expiryMs || Date.now() <= u.expiryMs)).length;
  const disabledCount = users.filter((u) => u.isPaused && u.disabledReason).length;
  const panelUrl = \`https://\${hostName}/\${encodeURI(sysConfig.apiRoute)}/dash\`;

  const text = langCode === "fa"
    ? [
        "<b>ExPICKO Panel</b>  ·  مدیریت لبه کلودفلر",
        "━━━━━━━━━━━━━━━━━━━━",
        \`نود فعال: <b>\${activePanel?.name || "Main Edge"}</b>\`,
        \`وضعیت سیستم: <b>\${isPaused ? "متوقف (Kill Switch)" : "در حال سرویس‌دهی"}</b>\`,
        \`کاربران: <b>\${users.length}</b> نفر  (\${activeCount} فعال · \${disabledCount} متوقف خودکار)\`,
        "━━━━━━━━━━━━━━━━━━━━",
        "پشتیبانی: t.me/KhodePICKO"
      ].join("\\n")
    : [
        "<b>ExPICKO Panel</b>  ·  Cloudflare Edge Control",
        "━━━━━━━━━━━━━━━━━━━━",
        \`Active Node: <b>\${activePanel?.name || "Main Edge"}</b>\`,
        \`Status: <b>\${isPaused ? "Paused (Kill Switch)" : "Operational"}</b>\`,
        \`Subscribers: <b>\${users.length}</b>  (\${activeCount} active · \${disabledCount} auto-disabled)\`,
        "━━━━━━━━━━━━━━━━━━━━",
        "Support: t.me/KhodePICKO"
      ].join("\\n");

  const inline_keyboard = [];
  if (isAdmin) {
    inline_keyboard.push([
      btn(langCode === "fa" ? "فهرست کاربران" : "Subscribers", "subs_list:0", "primary"),
      btn(langCode === "fa" ? "جستجوی سریع" : "Quick Search", "sub_search_init", "primary"),
    ]);
  }
  inline_keyboard.push([
    btn(langCode === "fa" ? "آمار و نمودار" : "Live Stats", "sys_dashboard", "success"),
    btn(langCode === "fa" ? "افزودن کاربر" : "New User", "sub_add_init", "success"),
  ]);
  inline_keyboard.push([
    btn(langCode === "fa" ? "لینک اشتراک من" : "My Subscription", "get_sub_link", "primary"),
    btn(langCode === "fa" ? "متوقف‌شده‌ها" : "Disabled", "subs_disabled:0", disabledCount > 0 ? "danger" : undefined),
  ]);
  if (isAdmin) {
    inline_keyboard.push([
      btn(langCode === "fa" ? "تنظیمات" : "Settings", "tg_settings_menu"),
      btn(langCode === "fa" ? "پیشرفته" : "Advanced", "tg_advanced_menu"),
      btn(langCode === "fa" ? "لاگ‌ها" : "Logs", "tg_logs_menu"),
    ]);
  }
  inline_keyboard.push([
    btn(langCode === "fa" ? "English" : "فارسی", "sys_lang"),
    btn(
      isPaused ? (langCode === "fa" ? "از سرگیری پنل" : "Resume Panel") : (langCode === "fa" ? "توقف اضطراری" : "Pause Panel"),
      "sys_toggle_status",
      isPaused ? "success" : "danger"
    ),
  ]);
  inline_keyboard.push([
    { text: langCode === "fa" ? "باز کردن پنل وب" : "Open Web Panel", web_app: { url: panelUrl }, style: "primary" },
    { text: "support: t.me/KhodePICKO", url: "https://t.me/KhodePICKO" },
  ]);

  return { text, parse_mode: "HTML", reply_markup: { inline_keyboard } };
}`;
