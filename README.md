# Nanobot 桌面宠物

一个可爱的桌面宠物应用，集成了 Nanobot AI 助手，开箱即用。

## 特性

- 可爱的像素风格形象（可自定义替换，支持 PNG/GIF，背景透明）
- 内置 Nanobot AI 助手，支持多 LLM 提供商
- 桌面置顶显示，不影响其他工作
- 鼠标悬停显示身份信息
- 可拖拽移动到任意位置
- 语音对话支持（阿里云百炼 TTS/ASR）
- 系统托盘运行，最小化不占任务栏
- 一键启动，零配置体验

## 快速开始

```bash
# 克隆项目
git clone <repo-url> lobster-pet
cd lobster-pet

# 安装 Electron 依赖
npm install

# 安装 Nanobot Python 依赖
cd vendor/nanobot
uv sync
cd ../..

# 一键启动（自动启动 Nanobot Gateway）
npm start
```

## Nanobot 集成架构

```
┌─────────────────────────────────────────────────────┐
│              Electron 桌面宠物应用                      │
│  ┌──────────────┐    ┌──────────────────────────┐   │
│  │  宠物 UI     │───▶│  Webhook HTTP 客户端      │   │
│  │  (index.html)│    │  POST /message           │   │
│  └──────────────┘    └──────────┬───────────────┘   │
└───────────────────────────────────┼───────────────────┘
                                    │
                          ┌─────────▼─────────┐
                          │  Nanobot Gateway   │
                          │  (端口 9000)        │
                          │                     │
                          │  ┌───────────────┐  │
                          │  │ Webhook       │  │
                          │  │ Channel       │  │
                          │  └───────┬───────┘  │
                          │          │          │
                          │  ┌───────▼───────┐  │
                          │  │ Agent Loop    │  │
                          │  └───────┬───────┘  │
                          │          │          │
                          │  ┌───────▼───────┐  │
                          │  │ LLM Provider  │  │
                          │  │ (可配置)       │  │
                          │  └───────────────┘  │
                          └─────────────────────┘
```

- **宠物 UI** (`index.html`) 通过 HTTP 请求与 Nanobot Gateway 通信
- **Nanobot Gateway** (`vendor/nanobot/`) 处理消息、调用 LLM、执行工具
- **通信协议** 采用 Webhook HTTP，简洁高效

## 配置

首次启动后，配置文件位于 `.nanobot/config.json`。添加你的 LLM API Key：

```json
{
  "providers": {
    "anthropic": {
      "api_key": "sk-ant-xxxx"
    }
  }
}
```

支持的模型：`anthropic/*`、`openai/*`、`deepseek/*`、`groq/*`、`ollama/*` 等。

## 交互方式

| 操作 | 说明 |
|------|------|
| 鼠标悬停 | 显示宠物信息卡片 |
| 双击 | 打招呼 |
| 拖拽 | 移动到任意位置 |
| 点击麦克风 | 语音对话 |
| 点击托盘图标 | 显示/隐藏宠物 |
| 右键托盘 | 菜单选项 |

## 自定义宠物形象

替换 `girl.png` 即可自定义宠物形象。要求：

- 格式：PNG 或 GIF
- 背景：透明
- 建议尺寸：200x200 像素左右

将你的图片命名为 `girl.png` 替换项目根目录下的原文件即可。

## 项目结构

```
lobster-pet/
├── vendor/
│   └── nanobot/          # Nanobot AI 助手源码
│       ├── nanobot/      # 主包
│       │   ├── channels/ # 消息渠道 (webhook 内置)
│       │   ├── agent/    # Agent 核心逻辑
│       │   └── providers/ # LLM 提供商
│       ├── pyproject.toml
│       └── uv.lock
├── .nanobot/
│   └── config.json       # Nanobot 配置文件
├── main.js               # Electron 主进程
├── index.html            # 宠物 UI (集成 Nanobot 客户端)
└── config.js             # 前端配置
```

## Nanobot 工作目录

Nanobot 的工作区和日志位于 `.nanobot/` 目录：

```
.nanobot/
├── config.json          # 主配置文件
├── workspace/          # Agent 工作区
└── cron/               # 定时任务
```

## 构建

```bash
# Windows 便携版
npm run build

# macOS
npm run build:mac

# Linux
npm run build:linux
```

## 技术栈

| 层级 | 技术 |
|------|------|
| 桌面框架 | Electron |
| 前端 | HTML/CSS/JavaScript |
| 后端 AI | Nanobot (Python) |
| 通信协议 | Webhook HTTP |
| LLM | LiteLLM |
| Python 环境 | uv |

---

Built with ❤️ by MiniMax Assistant
