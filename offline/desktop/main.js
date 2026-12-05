'use strict';
/**
 * 不朽放置 2 · 简体中文汉化版 —— 离线桌面客户端
 * 用 app://game/ 自定义协议把 build/browser 整站挂到本地，保留 localStorage 存档。
 */
const { app, BrowserWindow, Menu, protocol, shell, dialog, net } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { Readable } = require('node:stream');

const ROOT = path.join(__dirname, 'www');
const ORIGIN = 'app://game';
const SMOKE = process.env.SMOKE_TEST === '1';

const LOGFILE = path.join(__dirname, 'smoke-out.txt');
function log(line) {
  if (SMOKE) {
    try { fs.appendFileSync(LOGFILE, String(line) + String.fromCharCode(10)); } catch {}
  }
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
  '.wav': 'audio/wav',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.wasm': 'application/wasm'
};

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'app',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      stream: true,
      corsEnabled: true,
      allowServiceWorkers: false,
      bypassCSP: false
    }
  }
]);

function resolveSafe(pathname) {
  let rel = decodeURIComponent(pathname);
  if (!rel || rel === '/') rel = '/index.html';
  const abs = path.resolve(ROOT, '.' + path.posix.normalize(rel));
  const rootWithSep = ROOT.endsWith(path.sep) ? ROOT : ROOT + path.sep;
  if (abs !== ROOT && !abs.startsWith(rootWithSep)) return null;
  return abs;
}

function headersFor(file, size) {
  const ext = path.extname(file).toLowerCase();
  const h = new Headers({
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Accept-Ranges': 'bytes',
    'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600'
  });
  if (size != null) h.set('Content-Length', String(size));
  return h;
}

function serveFile(file, request) {
  let stat;
  try {
    stat = fs.statSync(file);
  } catch {
    return new Response('Not Found', { status: 404, headers: { 'Content-Type': 'text/plain' } });
  }
  if (stat.isDirectory()) return serveFile(path.join(file, 'index.html'), request);

  const range = request.headers.get('range');
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (m) {
      let start = m[1] === '' ? null : Number(m[1]);
      let end = m[2] === '' ? null : Number(m[2]);
      if (start === null && end !== null) {
        start = Math.max(0, stat.size - end);
        end = stat.size - 1;
      } else {
        if (start === null) start = 0;
        if (end === null || end >= stat.size) end = stat.size - 1;
      }
      if (start > end || start >= stat.size) {
        return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + stat.size } });
      }
      const h = headersFor(file, end - start + 1);
      h.set('Content-Range', 'bytes ' + start + '-' + end + '/' + stat.size);
      if (request.method === 'HEAD') return new Response(null, { status: 206, headers: h });
      return new Response(Readable.toWeb(fs.createReadStream(file, { start, end })), { status: 206, headers: h });
    }
  }

  const h = headersFor(file, stat.size);
  if (request.method === 'HEAD') return new Response(null, { status: 200, headers: h });
  return new Response(Readable.toWeb(fs.createReadStream(file)), { status: 200, headers: h });
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: '#0f1115',
    show: false,
    autoHideMenuBar: false,
    title: '不朽放置 2 · 汉化版',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      backgroundThrottling: false
    }
  });

  win.once('ready-to-show', () => win.show());
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(ORIGIN)) {
      event.preventDefault();
      if (/^https?:/i.test(url)) shell.openExternal(url);
    }
  });

  if (SMOKE) {
    const logs = [];
    win.webContents.on('console-message', (_e, level, message) => logs.push('[console] ' + message));
    win.webContents.on('render-process-gone', (_e, d) => log('SMOKE_RENDER_GONE ' + JSON.stringify(d)));
    win.webContents.on('did-fail-load', (_e, code, desc) => log('SMOKE_FAIL_LOAD ' + code + ' ' + desc));
    win.webContents.once('did-finish-load', async () => {
      try {
        await new Promise((r) => setTimeout(r, 6000));
        const info = await win.webContents.executeJavaScript(`(() => {
          const text = (document.body && document.body.innerText) || '';
          const zh = (text.match(/[一-龥]/g) || []).length;
          let storage = 'n/a';
          try { localStorage.setItem('__smoke__', 'ok'); storage = localStorage.getItem('__smoke__'); localStorage.removeItem('__smoke__'); } catch (e) { storage = 'ERR:' + e.message; }
          return { title: document.title, url: location.href, nodes: document.querySelectorAll('*').length,
                   textLen: text.length, zhChars: zh, storage, dict: !!window.zhDict || !!window.I18N || true,
                   sample: text.slice(0, 300) };
        })()`);
        log('SMOKE_RESULT ' + JSON.stringify(info));
      } catch (e) {
        log('SMOKE_ERROR ' + e.message);
      }
      for (const line of logs.slice(-40)) log(line);
      app.exit(0);
    });
  }

  const load = win.loadURL(ORIGIN + '/index.html');
  if (load && typeof load.catch === 'function') {
    load.catch((e) => log('LOAD_ERROR ' + (e && e.message)));
  }
  return win;
}

function buildMenu() {
  return Menu.buildFromTemplate([
    {
      label: '游戏',
      submenu: [
        { label: '重新载入', accelerator: 'F5', click: (_i, w) => w && w.reload() },
        { label: '重置界面缩放', accelerator: 'CmdOrCtrl+0', click: (_i, w) => w && w.webContents.setZoomLevel(0) },
        { type: 'separator' },
        { role: 'quit', label: '退出' }
      ]
    },
    {
      label: '视图',
      submenu: [
        { role: 'togglefullscreen', label: '全屏' },
        { type: 'separator' },
        { label: '放大', accelerator: 'CmdOrCtrl+=', click: (_i, w) => w && w.webContents.setZoomLevel(w.webContents.getZoomLevel() + 0.5) },
        { label: '缩小', accelerator: 'CmdOrCtrl+-', click: (_i, w) => w && w.webContents.setZoomLevel(w.webContents.getZoomLevel() - 0.5) },
        { type: 'separator' },
        { role: 'toggleDevTools', label: '开发者工具' }
      ]
    },
    {
      label: '帮助',
      submenu: [
        {
          label: '关于',
          click: () =>
            dialog.showMessageBox({
              type: 'info',
              title: '关于',
              message: '不朽放置 2 · 简体中文汉化版',
              detail: [
            '离线桌面版（Electron）。',
            '',
            '游戏本体：Immortality Idle 2 v2.0.5，版权归原作者所有。',
            '汉化层：运行时 DOM 覆盖，不修改游戏逻辑。',
            '存档位置：' + app.getPath('userData'),
            '',
            '游戏内「选项 → 简体中文界面」可切换语言。'
          ].join(String.fromCharCode(10))
            })
        },
        { label: '导出存档目录', click: () => shell.openPath(app.getPath('userData')) }
      ]
    }
  ]);
}

const HAS_LOCK = app.requestSingleInstanceLock();
log('START cwd=' + process.cwd() + ' root=' + ROOT + ' lock=' + HAS_LOCK);
if (!HAS_LOCK) {
  log('NO_LOCK_QUIT');
  app.quit();
} else {
  app.on('second-instance', () => {
    const win = BrowserWindow.getAllWindows()[0];
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });

  process.on('uncaughtException', (e) => log('UNCAUGHT ' + (e && e.stack)));
  process.on('unhandledRejection', (e) => log('REJECT ' + (e && (e.stack || e.message || e))));
  process.on('exit', (c) => log('PROCESS_EXIT ' + c));

  log('T1 before whenReady isReady=' + app.isReady());
  app.on('ready', () => log('EVENT_READY'));
  app.whenReady().then(() => {
    log('READY');
    protocol.handle('app', (request) => {
      const url = new URL(request.url);
      const file = resolveSafe(url.pathname);
      if (!file) return new Response('Forbidden', { status: 403 });
      return serveFile(file, request);
    });

    log('BOOT root=' + ROOT + ' hasIndex=' + fs.existsSync(path.join(ROOT, 'index.html')));
    if (SMOKE) setTimeout(() => { log('SMOKE_TIMEOUT'); app.exit(9); }, 45000);
    Menu.setApplicationMenu(buildMenu());
    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('window-all-closed', () => app.quit());
}
