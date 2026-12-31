# HTML说明文档制作工具 | HTML Documentation Builder

**中文**：一款开箱即用的在线说明文档制作工具。内置功能丰富的可视化编辑器，支持段落排版、表格、代码块、目录（TOC）、图片 / 音视频、链接卡片等内容，可一键导出为 HTML / DOCX 等格式，轻松制作精美的产品说明、教程与使用手册。

**English**: An out-of-the-box online documentation builder. Comes with a full-featured visual editor supporting rich text, tables, code blocks, table of contents, images / audio / video and link cards, with one-click export to HTML / DOCX — perfect for product guides, tutorials and manuals.

**技术栈 / Tech Stack**：React + Vite + Tailwind CSS + TipTap + Supabase

## ✨ 功能特性 / Features

- **📝 富文本编辑 / Rich-text editing**：标题、段落、列表、引用、加粗 / 斜体、上下标、分割线、特殊字符、查找替换、段落样式面板
- **🧩 内容块 / Content blocks**：代码块（多语言高亮 + 复制按钮）、链接卡片、附件、二维码、玻璃拟态卡片
- **📊 增强表格 / Enhanced tables**：行列增删、合并 / 拆分单元格、表头设置、悬浮工具栏、右键菜单操作
- **🖼️ 多媒体 / Media**：图片上传与预览、音频 / 视频（支持自动播放设置）、设置面板统一管理
- **📑 目录导航 / TOC**：根据标题层级自动生成目录，点击快速跳转定位
- **📤 多格式导出 / Export**：导出独立 HTML 文件，或借助内置转换能力导出 Word（DOCX）文档
- **⬇️ 多格式导入 / Import**：支持导入 Markdown、HTML 内容
- **🎨 主题外观 / Theming**：明暗主题切换、字体与排版自定义、移动端适配
- **☁️ 云端可选 / Optional cloud**：接入 Supabase 后可使用云端图片存储等在线能力（不配置也不影响本地核心功能）

## 🌐 在线使用 / Live Demo

**https://selling-surprises.github.io/html-doc-tool/**

无需安装，打开即用（数据保存在浏览器本地，云端功能需配置 Supabase）。

## 💻 本地部署 / Local Deployment

### 方式一：Windows 一键启动（推荐 / Recommended）

1. 安装 [Node.js](https://nodejs.org/zh-cn/download)（18 及以上版本）
2. 下载本仓库，双击根目录下的 **`start.bat`**
3. 按菜单选择：
   - **1、本机启动服务**：在 `127.0.0.1` 启动，仅本机可访问，自动打开浏览器
   - **2、局域网启动服务**：自动检测本机局域网 IP 启动，同一网络下的其他设备（手机 / 平板 / 电脑）可通过 `http://你的IP:端口` 访问
   - **3、停止服务**：结束所有 Node 服务进程
   - **0、退出**

首次运行会自动使用 npmmirror 国内镜像安装依赖，端口每次随机生成（避开常用端口），无需手动配置。

### 方式二：命令行启动 / Manual (CLI)

```bash
# 安装依赖（需 Node.js 18+，建议启用 pnpm）
pnpm install

# 启动开发服务器
pnpm dev
```

浏览器访问 **http://localhost:3015**

### 生产构建 / Production Build

```bash
pnpm build     # 构建产物输出到 dist/ 目录，可部署到任意静态服务器
```

### 云端功能配置（可选）/ Optional Cloud Setup

如需启用云端图片存储等在线能力，在项目根目录创建 `.env` 文件：

```env
VITE_SUPABASE_URL=你的 Supabase 项目地址
VITE_SUPABASE_ANON_KEY=你的 Supabase Anon Key
```
