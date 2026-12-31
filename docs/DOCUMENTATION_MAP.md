# 文档导航图（DOCUMENTATION_MAP）

> 本项目文档整理后的完整索引。根目录仅保留 README.md 与 CHANGELOG.md，其余文档统一收敛到 docs/。

## 根目录

| 文档 | 用途 |
|---|---|
| `README.md` | 项目唯一入口文档：功能特性、快速开始、目录结构、技术栈 |
| `CHANGELOG.md` | 唯一变更日志：按时间顺序合并了全部 RELEASE_NOTES / UPDATE_SUMMARY / VERSION_* / CHANGELOG_v* 及 SUMMARY_v* 历史版本文档 |
| `AGENTS.md` | AI 工程协作环境说明（保留，勿动） |

## docs/（面向使用与维护）

| 文档 | 用途 |
|---|---|
| `docs/prd.md` | 产品需求文档（保留，勿动） |
| `docs/user-guide.md` | 用户使用指南（原根目录 USER_GUIDE.md） |
| `docs/DOCUMENTATION_MAP.md` | 本文档：全部文档的用途索引 |

## docs/features/（功能文档，按功能域合并去重）

| 文档 | 合并来源 | 用途 |
|---|---|---|
| `link-card.md` | LINK_CARD_*（7 个）、CARD_LINK_BEHAVIOR、BUTTON_FIX_v3.12.6、CARD_IMAGE_*（2 个）、USER_GUIDE_LINK_CARD、LINK_CARD_DEMO | 链接卡片：插入、自动抓取、编辑删除、图片尺寸与按钮修复的最终生效方案 |
| `table.md` | TABLE_ENHANCEMENT_V3.12.0、TABLE_AND_TOC_IMPROVEMENTS、TABLE_SELECTION_AND_COLOR_V3.13.0、FINAL_TABLE_UPDATE_V3.13.0、EXPORT_CARD_LAYOUT_FIX、TABLE_MERGE_FIX | 表格：增强、框选、颜色、合并单元格、导出布局的最终方案（最新交互见 TableInteractionLayer 重构） |
| `toc.md` | FLOATING_TOC_GUIDE、HOW_TO_USE_TOC、TOC_BUTTON_IMPROVEMENT、TOC_COLLAPSE_FEATURE、TOC_EXPLANATION | 悬浮目录：使用方法、按钮优化、折叠 |
| `code-block.md` | CODE_BLOCK_FEATURES、CODE_THEME_FEATURE、CODE_THEME_EXPANSION_v1.2、CODE_DIALOG_PREVIEW_FEATURE | 代码块：语言支持、主题切换、实时预览 |
| `glass-effect.md` | GLASS_EFFECT_FEATURE、GLASS_EFFECT_QUICKSTART、GLASS_EFFECT_TEST | 毛玻璃效果：开关、模糊度、导出行为 |
| `context-menu.md` | CONTEXT_MENU_GUIDE、CONTEXT_MENU_QUICKSTART、CONTEXT_MENU_TEST、CONTEXT_MENU_VERIFICATION、RIGHT_CLICK_MENU_USAGE | 右键菜单：菜单项与使用方式 |
| `docx.md` | DOCX_IMPORT_EXPORT_GUIDE、DOCX_IMPROVEMENT_SUMMARY、DOCX_TEST_GUIDE | DOCX 导入导出 |
| `markdown.md` | MARKDOWN_EXPORT_GUIDE | Markdown 导出 |
| `export.md` | EXPORT_GUIDE | HTML/JSON 导出总指南 |
| `misc.md` | INDENT_FEATURE、HEADING_LEVELS_FEATURE、PARAGRAPH_FORMAT_FEATURE、MOBILE_ADAPTATION_FEATURE、IMAGE_ALIGNMENT_GUIDE、MEDIA_AUTOPLAY_FIX、AUDIO_FEATURE_UPDATE、SETTINGS_PANEL_REFACTOR、FILE_UPLOAD_REFACTOR、UI_IMPROVEMENTS_v3.12.4 | 其他功能：缩进、标题级别、段落、移动端适配、图片对齐、媒体播放、音频功能、设置面板、文件上传、UI 改进 |

## docs/archive/fixes/（历史 Bug 修复归档，共 31 篇）

仅供追溯，不代表当前实现；当前实现以 `docs/features/` 与 `CHANGELOG.md` 为准。

- `docs/archive/fixes/INDEX.md`：索引表（Bug 现象 → 涉及文件 → 修复方案，各一行）
- 归档范围：BUGFIX*、BUG_FIX*、FIX_*、*_FIX、WHITE_SCREEN_*、CANVAS_BASELINE_FIX、BACKGROUND_FIX，及各类 QUICK_TEST / TEST_CARD_FIXES / UI_TEST_GUIDE 等验证记录

## 已删除文档（经确认的一次性/过时内容）

FINAL_SUMMARY*、FINAL_*、IMPLEMENTATION_SUMMARY*、DELIVERY_CHECKLIST、COMPLETION_CHECKLIST、VERIFICATION_CHECKLIST、DEMO_*、TEST_GUIDE*、TESTING、PROJECT_STATUS、USER_NOTICE、USER_NOTIFICATION*、QUICKSTART、QUICK_START*、QUICK_REFERENCE*、CHANGES_V39、FEATURE_UPDATE、FEATURES、FEATURE_OPTIMIZATION_SUMMARY、INDEX_v3.12.9、UI_BEAUTIFICATION_GUIDE、DEBUG_GUIDE、TODO、COMMIT_MESSAGE，以及所有已合并入 CHANGELOG.md / docs/features/ 的原件。
