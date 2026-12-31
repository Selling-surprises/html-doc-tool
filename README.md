# HTML说明文档制作工具 | HTML Documentation Builder

**中文**：一款在线说明文档制作工具，支持富文本编辑、表格、代码块、目录（TOC）、图片/音视频等多媒体内容，可将文档导出为 HTML / DOCX 等格式，轻松制作精美的产品说明、教程与使用手册。

**English**: An online documentation builder with rich-text editing, tables, code blocks, table of contents, and media support. Export polished docs to HTML / DOCX — perfect for product guides, tutorials and manuals.

**技术栈 / Tech Stack**：React + Vite + Tailwind CSS + TipTap + Supabase

**在线使用 / Live Demo**：https://selling-surprises.github.io/html-doc-tool/

## 快速开始 / Quick Start

```bash
pnpm install
pnpm dev
```

---

# Meoo 项目开发指南

本项目从 [Meoo](https://meoo.space) 平台导出，修改后可重新导入。
以下规则确保项目能被平台正确识别和恢复，请在使用本地 AI 工具（Cursor / Copilot / Claude Code 等）开发时遵守。

## 启动项目

```bash
pnpm install
pnpm dev
```

开发服务器端口：**3015**（`http://localhost:3015`）

## 开发约束

- **技术栈**：react + vite，不要更换框架或构建工具（如切换为 Angular / Svelte），否则导入时会被拒绝
- **不要删除以下文件**：`meoo-manifest.json`、`meoo-cloud-snapshot.json`（重新导入时需要；同名隐藏文件为平台兼容副本）

## 导入回平台

1. 将项目打包为 ZIP（排除 `node_modules`、`.git`、`dist` 目录）
2. 在 Meoo 首页点击输入框的「+」→「导入项目」
3. 上传 ZIP → 平台自动验证 → 创建新项目

