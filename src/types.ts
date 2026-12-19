export type Lang = 'fa' | 'en';
export type Theme = 'dark' | 'light';
export type AppWorkspace = 'admin' | 'subscription' | 'bot' | 'deployer';
export type DashTab =
  | 'overview'
  | 'info'
  | 'network'
  | 'users'
  | 'add-user'
  | 'edit-user'
  | 'settings'
  | 'advanced'
  | 'logs'
  | 'help';

export type ProtocolMode = 'vless' | 'trojan' | 'both';
export type UpdateFormat = 'normal' | 'obfuscated';
export type SegMode = 'off' | 'builder' | 'manual';
export type NameStrategy = 'default' | 'type-user-port' | 'user-port' | 'ip';

export type DisabledReason = '' | 'quota' | 'daily_quota' | 'expired' | 'devices';

export interface SubscriberUser {
  id: string;
  name: string;
  customConfigName: string;
  totalLimitGb: number; // 0 = unlimited
  dailyLimitGb: number; // 0 = unlimited
  usedTotalGb: number;
  usedTodayGb: number;
  totalRequests: number;
  todayRequests: number;
  activeConnections: number;
  connLimit: number; // 0 = unlimited
  expiryDays: number; // 0 = unlimited
  createdAt: string;
  lastActive: string;
  isPaused: boolean;
  disabledReason: DisabledReason;
  customCleanIps: string;
  customProxyIps: string;
  assignedNodes: string;
  mainPanelUrl: string;
  nat64Prefix: string;
  protocolMode: ProtocolMode;
  customPorts: number[];
  maxConfigs: number;
  segMode: SegMode;
  segPackets: string;
  segMaxSplit: string;
  segLengths: string;
  segDelays: string;
  segManual: string;
  tlsMask: string;
  notes: string;
  dailyHistory: { day: string; downloadGb: number; uploadGb: number; requests: number }[];
}

export interface LinkedNode {
  id: string;
  name: string;
  url: string;
  apiKey: string;
  region: string;
  colo: string;
  pingMs: number;
  usersCount: number;
  online: boolean;
}

export interface ApiKeyItem {
  id: string;
  label: string;
  value: string;
  createdAt: string;
}

export interface FakeConfigItem {
  id: string;
  label: string;
  uri: string;
}

export interface LogEntry {
  id: string;
  time: string;
  level: 'info' | 'warn' | 'error' | 'security';
  source: string;
  messageFa: string;
  messageEn: string;
}

export interface SysConfig {
  name: string;
  version: string;
  protocolMode: ProtocolMode;
  defaultPort: number;
  activePorts: number[];
  deviceUuid: string;
  apiRoute: string;
  masterKey: string;
  githubRepo: string;
  customSubUa: string;
  customPanelUrl: string;
  silentAlerts: boolean;
  killSwitch: boolean;
  autoUpdate: boolean;
  updateFormat: UpdateFormat;
  cleanIps: string;
  tlsFingerprint: string;
  resolverIp: string;
  customDnsDoh: string;
  proxyIps: string;
  nat64Prefix: string;
  includeDirectConfigs: boolean;
  customDirectRouting: string;
  upstreamVless: string;
  nameStrategy: NameStrategy;
  namePrefix: string;
  requestsPerGb: number;
  tfoEnabled: boolean;
  echEnabled: boolean;
  tgToken: string;
  tgChatId: string;
  tgAdminId: string;
  cfAccountId: string;
  cfApiToken: string;
  cfWorkerName: string;
  apiKeys: ApiKeyItem[];
  fakeConfigs: FakeConfigItem[];
  linkedNodes: LinkedNode[];
}

export interface ConfigEntry {
  id: string;
  name: string;
  proto: 'vless' | 'trojan';
  mode: 'relay' | 'direct' | 'gaming';
  region: string;
  flag: string;
  host: string;
  port: number;
  tls: boolean;
  pingMs: number;
  uri: string;
}
