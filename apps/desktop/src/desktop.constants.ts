import { match } from 'ts-pattern';
import type { DesktopPlatform } from './types/desktop.types';

export const DESKTOP = {
  /** A getter, so webviews such as the connect view can import these constants without Node's `process`. */
  get platform(): DesktopPlatform {
    return match(process.platform)
      .returnType<DesktopPlatform>()
      .with('darwin', () => 'macos')
      .with('linux', () => 'linux')
      .otherwise((platform) => {
        throw new Error(`The desktop app runs on macOS and Linux, not ${platform}.`);
      });
  },
  ports: Array.from({ length: 10 }, (_, index) => 47190 + index),
  daemonPortOffset: 100,
  localHost: '127.0.0.1',
  allHost: '::',
  healthIntervalMs: 100,
  healthTimeoutMs: 30_000,
  healthPath: '/health',
  probeTimeoutMs: 5_000,
  find: { ports: [47190], probeMs: 2_000, browseMs: 2_000, resolveMs: 1_500, service: '_bots._tcp', dnsSd: '/usr/bin/dns-sd' },
  remoteProtocols: ['http:', 'https:'],
  connectUrl: 'views://connect/index.html',
  connectWindow: { width: 460, height: 720 },
  connectRetryMs: 5_000,
  selfHosts: ['127.0.0.1', '::1', '0.0.0.0', '::'],
  leftoverTimeoutMs: 5_000,
  stopTimeoutMs: 12_000,
  saveDelayMs: 500,
  dataDir: '~/.config/orbs/',
  bundle: { web: 'server/web/src/application/server.bun.js', daemon: 'server/daemon/entry.native.js' },
  dev: { web: ['x', 'vite', 'dev', '--strictPort'], daemon: '../daemon/src/entry.native.ts' },
  markers: ['server/web/', 'server/daemon/', 'vite dev', 'daemon/src/entry.native.ts'],
  pairLink: /https?:\/\/\S+\/connect#code=\S+/u,
  daemonSocket: 'data/ipc/rpc.sock',
  stateFile: 'desktop.json',
  logsFolder: 'logs',
  serverLog: 'server.log',
  tailscaleBinaries: ['/Applications/Tailscale.app/Contents/MacOS/Tailscale', '/usr/local/bin/tailscale', '/opt/homebrew/bin/tailscale'],
  mainWindow: { width: 1280, height: 840, trafficLights: { x: -6, y: -5 } },
  tray: { image: 'views://server/web/dist/client/img/brand/tray.svg', width: 19, height: 16 },
  launch: { loginEnv: 'DESKTOP_LOGIN', socket: 'desktop.sock', icon: 'appIcon.png' },
  headless: { env: 'DESKTOP_HEADLESS' },
  update: {
    channel: 'stable',
    firstCheckMs: 30_000,
    intervalMs: 6 * 60 * 60 * 1000,
    preparedFile: 'self-extraction/.electrobun-prepared-update.json',
    event: 'bots-desktop-update',
    codesign: '/usr/bin/codesign',
    spctl: '/usr/sbin/spctl',
    tar: '/usr/bin/tar',
    teamIdPrefix: 'TeamIdentifier=',
  },
  notify: {
    frameworks: {
      notifications: '/System/Library/Frameworks/UserNotifications.framework/UserNotifications',
      intents: '/System/Library/Frameworks/Intents.framework/Intents',
    },
    options: 7,
    avatarPath: '/avatars/bots/',
    avatarTimeoutMs: 3_000,
    messageTypeText: 1,
    directionIncoming: 2,
    folder: 'notify',
    legacySound: 'DefaultSoundName',
    legacyImageKey: '_identityImage',
  },
};
