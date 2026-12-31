# AGENTS.md

## Dependencies
- docx / html-to-docx / mammoth：DOCX 导入导出
- marked：Markdown 导入转换
- miaoda-auth-react / miaoda-react-devkit / miaoda-sc-plugin：平台私有包（vite 插件）

## Architecture
- 表格操作协议：`onTableAction(action, data?)` → Editor.tsx `handleTableAction`；逻辑中枢是返回 null 的 `EnhancedTableToolbar`（Editor 经 ref 调用），DOM 工具在 `src/utils/tableOps.ts`（span 感知），选中状态单例在 `src/utils/tableSelection.ts`
- MobileToolbar 为层级导航（组 → 二级子面板），表格为三级子面板；组定义在组件内 groups 数组，undo/redo 位于「工具」组最前
- 代码高亮主题：`src/types/editor.ts` CodeTheme 联合类型 + Editor.tsx 动态加载 cdnjs highlight.js 11.9.0 CSS

## What Didn't Work
- ❌ cdnjs 的 dracula / solarized-* / gruvbox-* / zenburn / tokyo-night 主题 CSS 均 404，加载失败会静默回退默认样式 → 新增主题前必须先 curl 校验 URL
- ❌ 单用 `[@media(pointer:coarse)]` 判断触屏：沙箱无头浏览器 pointer:coarse 为 false，H5 截图不生效 → 需与 `md:` 断点双条件并用

## Lessons
- 移动端点按工具栏会丢失编辑区光标：所有命令/开弹窗前必须先调 onSaveSelection 保存选区
- 受控 Dialog 化时必须抑制默认 DialogTrigger 渲染（open === undefined 才渲染），否则默认触发按钮会渲染到页面互相 toggle
- HMR 默认关闭，改码后必须重启 `pnpm run dev` 才生效；沙箱 tmp 目录可能被清理，dev 日志重向前先 `mkdir -p /home/project/tmp`
