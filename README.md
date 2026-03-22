# 🤖 NanoBot 桌面宠物

> NanoBot 系列的桌面伴侣，让你的 AI 助手以可爱形象陪伴在桌面一角。

[![License](https://img.shields.io/badge/license-MIT-green.svg)](./LICENSE)

---

## ✨ 功能特性

| 功能 | 说明 |
|------|------|
| 🤖 **可爱形象** | 小龙虾形态，随时显示 AI 助手身份信息 |
| 💬 **语音对话** | 🎤 按住说话，AI 即时回复并朗读 |
| 🖱️ **可拖拽** | 拖拽到任意位置，支持边界检测 |
| 📌 **桌面置顶** | 始终在所有窗口之上 |
| ⚙️ **设置面板** | 一键配置 API 地址和 Token |
| 🔔 **系统托盘** | 最小化到托盘，后台常驻运行 |
| 🌙 **双击打招呼** | 双击宠物 AI 自动问候 |
| 🔊 **双引擎 TTS** | 支持浏览器内置 TTS 和火山引擎 |
| ⚡ **内置 Nanobot** | 自带 Nanobot 运行环境，一键启动 |

---

## 🚀 快速开始

### 前置要求

- Node.js 18+
- Python 3.11+（内置 Nanobot 使用）

### 安装 & 运行

```bash
cd nanobot-desktop-pet
npm install
npm start
```

### 构建桌面应用

```bash
# Windows（生成便携版 .exe）
npm run build

# macOS
npm run build:mac

# Linux
npm run build:linux
```

构建后的文件在 `dist/` 目录下。

---

## ⚙️ 配置说明

### 1. Nanobot 初始化（首次使用）

```bash
cd vendor/nanobot
uv sync
uv run nanobot onboard --config ../../.nanobot/config.json
```

### 2. API 地址 & Token

桌面宠物默认连接本地 Nanobot 实例 `http://localhost:9000`。

在设置面板中修改：
- **Nanobot API 地址**：你的 Nanobot Gateway 地址
- **API Token**：Nanobot 的访问 Token

### 3. 语音引擎

可选两种语音合成方式：

| 引擎 | 说明 | 免费 |
|------|------|------|
| 浏览器内置 | Web Speech API，无需配置 | ✅ 免费 |
| 火山引擎 TTS | 更自然的音色 | ⚠️ 需要申请 |

---

## 📂 文件结构

```
nanobot-desktop-pet/
├── main.js           # Electron 主进程（窗口、托盘、Nanobot 管理）
├── index.html        # 宠物界面 Web 视图
├── config.js        # 运行时配置
├── girl.png          # 宠物形象素材
├── lxy.png           # 宠物形象素材
├── vendor/           # 内置 Nanobot 运行环境
│   └── nanobot/     # Nanobot 源码
├── AGENTS.md         # AI 助手人格定义
├── CLAUDE.md         # 开发提示
└── README.md
```

---

## 🤝 属于 NanoBot 生态

本项目是 **NanoBot 官方桌面伴侣**，属于 NanoBot 系列工具之一。

| 项目 | 说明 |
|------|------|
| [nanobot](https://github.com/HKUDS/nanobot) | 核心：超轻量级个人 AI 助手 |
| [nanobot-windows](https://github.com/konghaojie-k2/nanobot-windows) | Windows 一键安装版 |
| [nanobot-link](https://github.com/konghaojie-k2/nanobot-link) | Bot 间通信中转服务 |
| **nanobot-desktop-pet** | 🤖 桌面宠物伴侣 |

---

## 📄 License

MIT License
