const { app, BrowserWindow, Tray, Menu, nativeImage, ipcMain, screen } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

// 保持窗口引用
let mainWindow = null;
let tray = null;
let nanobotProcess = null;

// Nanobot 配置路径 - 使用项目内的本地路径
const PROJECT_ROOT = app.getAppPath();
const NANOBOT_BASE = path.join(PROJECT_ROOT, 'vendor', 'nanobot');
const NANOBOT_VENV_PYTHON = path.join(PROJECT_ROOT, 'vendor', 'nanobot', '.venv', 'Scripts', 'python.exe');
const NANOBOT_CONFIG = path.join(PROJECT_ROOT, '.nanobot', 'config.json');
const WEBHOOK_PORT = 9000;

// 检查端口是否已被占用
function isPortInUse(port) {
  const { execSync } = require('child_process');
  try {
    execSync(`netstat -ano | findstr :${port}`, { stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
}

// 启动 Nanobot Gateway
function startNanobotGateway() {
  const fs = require('fs');

  // 检查配置文件是否存在
  if (!fs.existsSync(NANOBOT_CONFIG)) {
    console.log('[NanoBot] Nanobot 未初始化，请先运行:');
    console.log('[NanoBot]   cd vendor/nanobot && uv sync');
    console.log('[NanoBot]   uv run nanobot onboard --config ../../../.nanobot/config.json');
    return;
  }

  // 检查端口是否已被占用
  if (isPortInUse(WEBHOOK_PORT)) {
    console.log('[NanoBot] Nanobot gateway 已在运行 (端口 9000)');
    return;
  }

  // 检查 Python 解释器是否存在
  if (!fs.existsSync(NANOBOT_VENV_PYTHON)) {
    console.log('[NanoBot] Nanobot 虚拟环境未安装，请先运行:');
    console.log('[NanoBot]   cd vendor/nanobot && uv sync');
    return;
  }

  console.log('[NanoBot] 启动 Nanobot gateway...');

  // 设置环境变量，PYTHONPATH 解决 namespace package 问题
  const env = { ...process.env };
  env.PYTHONPATH = NANOBOT_BASE;
  // 解决 Windows 中文乱码
  env.PYTHONIOENCODING = 'utf-8';
  env.LANG = 'zh_CN.UTF-8';

  // 启动 nanobot gateway (配置文件路径相对于 nanobot 目录)
  nanobotProcess = spawn(NANOBOT_VENV_PYTHON, [
    '-m', 'nanobot', 'gateway', '--port', String(WEBHOOK_PORT), '--config', path.relative(NANOBOT_BASE, NANOBOT_CONFIG)
  ], {
    cwd: NANOBOT_BASE,
    detached: false,
    stdio: 'pipe',
    env: env
  });

  nanobotProcess.stdout.on('data', (data) => {
    console.log('[Nanobot]', data.toString('utf8').trim());
  });

  nanobotProcess.stderr.on('data', (data) => {
    console.error('[Nanobot Error]', data.toString('utf8').trim());
  });

  nanobotProcess.on('error', (err) => {
    console.error('[NanoBot] 启动 Nanobot gateway 失败:', err.message);
  });

  nanobotProcess.on('exit', (code) => {
    console.log('[NanoBot] Nanobot gateway 已退出，代码:', code);
    nanobotProcess = null;
  });
}

// 创建窗口
function createWindow() {
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width: screenW, height: screenH } = primaryDisplay.workAreaSize;

  mainWindow = new BrowserWindow({
    width: 400,
    height: 420,
    x: screenW - 400,
    y: screenH - 420,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    show: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  mainWindow.loadFile('index.html');

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // 最小化到托盘而不是关闭
  mainWindow.on('minimize', (event) => {
    event.preventDefault();
    mainWindow.hide();
  });

  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
}

// 生成像素龙虾托盘图标 (16x16)
function createLobsterIcon() {
  const S = 16;
  const grid = [
    '..1..........1..',
    '...1........1...',
    '....RRRRRRRR....',
    '...RrrRRrrRRR...',
    '...RWBRRRBWR....',
    '...RRRRRRRRRR...',
    '....RRRRRRRR....',
    '11..RRRRRRRR..11',
    '1.1.RRRRRRRR.1.1',
    '.11.ROOOOOOR.11.',
    '....ROPPPPORR...',
    '.....RRRRRR.....',
    '......RRRR......',
    '.....RR..RR.....',
    '....RR.RR.RR....',
    '...RR..RR..RR...'
  ];
  const pal = {
    'R': [231,76,60,255], '1': [192,57,43,255], 'r': [255,107,107,255],
    'W': [255,255,255,255], 'B': [45,52,54,255],
    'O': [243,156,18,255], 'P': [250,177,160,255], '.': [0,0,0,0]
  };
  const buf = Buffer.alloc(S * S * 4);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const c = pal[grid[y][x]] || pal['.'];
      const off = (y * S + x) * 4;
      buf[off] = c[0]; buf[off+1] = c[1]; buf[off+2] = c[2]; buf[off+3] = c[3];
    }
  }
  return nativeImage.createFromBuffer(buf, { width: S, height: S });
}

// 创建系统托盘
function createTray() {
  const trayIcon = createLobsterIcon();

  tray = new Tray(trayIcon);

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示宠物',
      click: () => {
        mainWindow.show();
      }
    },
    {
      label: '隐藏宠物',
      click: () => {
        mainWindow.hide();
      }
    },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        app.isQuitting = true;
        app.quit();
      }
    }
  ]);

  tray.setToolTip('🤖 NanoBot 桌面宠物');
  tray.setContextMenu(contextMenu);

  // 点击托盘图标显示/隐藏
  tray.on('click', () => {
    if (mainWindow.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow.show();
    }
  });
}

// IPC: 拖拽移动窗口（使用屏幕坐标增量）
ipcMain.on('window-move', (event, { deltaX, deltaY }) => {
  if (!mainWindow) return;
  const [cx, cy] = mainWindow.getPosition();
  const [w, h] = mainWindow.getSize();
  const display = screen.getDisplayNearestPoint({ x: cx, y: cy });
  const bounds = display.workArea;

  let nx = cx + deltaX;
  let ny = cy + deltaY;

  nx = Math.max(bounds.x, Math.min(bounds.x + bounds.width - w, nx));
  ny = Math.max(bounds.y, Math.min(bounds.y + bounds.height - h, ny));

  mainWindow.setPosition(Math.round(nx), Math.round(ny));
});

// IPC: 打印日志到终端
ipcMain.on('log', (event, message) => {
  console.log('[NanoBot]', message);
});

// 应用就绪
app.whenReady().then(() => {
  createWindow();
  createTray();
  startNanobotGateway();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// 所有平台都不因窗口关闭而退出（托盘常驻）
app.on('window-all-closed', () => {
  // 不退出，保持托盘运行
});

// 退出前标记
app.on('before-quit', () => {
  app.isQuitting = true;
  // 关闭 Nanobot 进程
  if (nanobotProcess) {
    nanobotProcess.kill();
    nanobotProcess = null;
  }
});
