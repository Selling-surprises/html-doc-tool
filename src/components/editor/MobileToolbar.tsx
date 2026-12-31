import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Link as LinkIcon,
  Paperclip,
  Image as ImageIcon,
  Table as TableIcon,
  Video as VideoIcon,
  Music as MusicIcon,
  Code,
  Palette,
  Highlighter,
  Heading1,
  Heading2,
  Heading3,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  IndentIncrease,
  IndentDecrease,
  PilcrowSquare,
  Undo,
  Redo,
  Eraser,
  Type,
  Rows3,
  PlusCircle,
  Wrench,
  Search,
  Printer,
  Maximize,
  Minimize,
  Smile,
  Settings,
  ChevronLeft,
  Plus,
} from 'lucide-react';
import type { FontFamily, FontSize } from '@/types/editor';
import type { LinkData } from './LinkDialog';
import type { AudioMetadata } from './AudioDialog';
import type { AttachmentData } from './AttachmentDialog';
import { ColorPicker } from './ColorPicker';
import { EnhancedTableDialog } from './EnhancedTableDialog';
import { LinkDialog } from './LinkDialog';
import { ImageDialog } from './ImageDialog';
import { VideoDialog } from './VideoDialog';
import { AudioDialog } from './AudioDialog';
import { SpecialCharsDialog } from './SpecialCharsDialog';
import { AttachmentDialog } from './AttachmentDialog';
import { CodeDialog } from './CodeDialog';
import { FindReplaceDialog } from './FindReplaceDialog';

interface MobileToolbarProps {
  onCommand: (command: string, value?: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  currentFont: FontFamily;
  currentFontSize: FontSize;
  currentHeadingLevel?: string;
  onSaveSelection?: () => void;
  onInsertImage: (src: string, caption?: string, width?: string) => void;
  onInsertLink: (linkData: LinkData) => void;
  onInsertVideo: (url: string, platform: string) => void;
  onInsertAudio: (metadata: AudioMetadata) => void;
  onInsertTable: (rows: number, cols: number, data: string[][]) => void;
  onInsertSpecialChar: (char: string) => void;
  onFindReplace: (find: string, replace: string, all: boolean) => void;
  onTableAction?: (action: string, data?: any) => void;
  onInsertAttachment?: (data: AttachmentData) => void;
  onInsertCode?: (code: string, language: string, theme?: string) => void;
  codeTheme?: string;
  onOpenSettings?: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onPrint: () => void;
}

const fontFamilies: FontFamily[] = [
  'Arial',
  'Times New Roman',
  'Courier New',
  'Georgia',
  'Verdana',
  'Comic Sans MS',
  'Microsoft YaHei',
  'SimSun',
];

const fontSizes: FontSize[] = [
  '8px', '10px', '12px', '14px', '16px', '18px', '20px',
  '24px', '28px', '32px', '36px', '48px', '72px',
];

type GroupId = 'font' | 'paragraph' | 'insert' | 'tools';

interface GroupAction {
  key: string;
  label: string;
  icon: typeof Type;
  run: () => void;
  disabled?: boolean;
}

interface Group {
  id: GroupId;
  label: string;
  icon: typeof Type;
  actions: GroupAction[];
}

/**
 * 移动端底部工具栏（层级导航：组 → 二级，表格保持三级子面板）
 * 插入组：链接/图片/视频/音频/附件/代码/特殊字符 点击后直接打开各自独立界面弹窗；
 * 表格为三级分组（插入 → 表格子面板 → 合并/拆分/行列操作，「插入表格」打开独立界面）。
 */
export function MobileToolbar({
  onCommand,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  currentFont,
  currentFontSize,
  currentHeadingLevel = 'p',
  onSaveSelection,
  onInsertImage,
  onInsertLink,
  onInsertVideo,
  onInsertAudio,
  onInsertTable,
  onInsertSpecialChar,
  onFindReplace,
  onTableAction,
  onInsertAttachment,
  onInsertCode,
  codeTheme = 'atom-one-dark',
  onOpenSettings,
  isFullscreen,
  onToggleFullscreen,
  onPrint,
}: MobileToolbarProps) {
  const [activeGroup, setActiveGroup] = useState<GroupId>('font');
  const [subPanel, setSubPanel] = useState<string | null>(null);
  const [openDialog, setOpenDialog] = useState<string | null>(null);

  /** 统一入口：移动端点击工具栏会丢失编辑区选区，执行前先保存光标 */
  const exec = (run: () => void) => () => {
    if (onSaveSelection) onSaveSelection();
    run();
  };

  /** 打开独立弹窗前先保存编辑区光标 */
  const openD = (key: string) => () => {
    onSaveSelection?.();
    setOpenDialog(key);
  };

  const groups: Group[] = [
    {
      id: 'font',
      label: '开始',
      icon: Type,
      actions: [
        { key: 'bold', label: '加粗', icon: Bold, run: () => onCommand('bold') },
        { key: 'italic', label: '斜体', icon: Italic, run: () => onCommand('italic') },
        { key: 'underline', label: '下划线', icon: Underline, run: () => onCommand('underline') },
        { key: 'strikeThrough', label: '删除线', icon: Strikethrough, run: () => onCommand('strikeThrough') },
        { key: 'removeFormat', label: '清除格式', icon: Eraser, run: () => onCommand('removeFormat') },
      ],
    },
    {
      id: 'paragraph',
      label: '段落',
      icon: Rows3,
      actions: [
        { key: 'p', label: '正文', icon: PilcrowSquare, run: () => onCommand('formatBlock', 'p') },
        { key: 'h1', label: '标题1', icon: Heading1, run: () => onCommand('formatBlock', 'h1') },
        { key: 'h2', label: '标题2', icon: Heading2, run: () => onCommand('formatBlock', 'h2') },
        { key: 'h3', label: '标题3', icon: Heading3, run: () => onCommand('formatBlock', 'h3') },
        { key: 'ul', label: '无序列表', icon: List, run: () => onCommand('insertUnorderedList') },
        { key: 'ol', label: '有序列表', icon: ListOrdered, run: () => onCommand('insertOrderedList') },
        { key: 'outdent', label: '减少缩进', icon: IndentDecrease, run: () => onCommand('outdent') },
        { key: 'indent', label: '增加缩进', icon: IndentIncrease, run: () => onCommand('indent') },
        { key: 'left', label: '左对齐', icon: AlignLeft, run: () => onCommand('justifyLeft') },
        { key: 'center', label: '居中', icon: AlignCenter, run: () => onCommand('justifyCenter') },
        { key: 'right', label: '右对齐', icon: AlignRight, run: () => onCommand('justifyRight') },
        { key: 'full', label: '两端对齐', icon: AlignJustify, run: () => onCommand('justifyFull') },
      ],
    },
    { id: 'insert', label: '插入', icon: PlusCircle, actions: [] },
    {
      id: 'tools',
      label: '工具',
      icon: Wrench,
      actions: [
        { key: 'undo', label: '撤销', icon: Undo, run: onUndo, disabled: !canUndo },
        { key: 'redo', label: '重做', icon: Redo, run: onRedo, disabled: !canRedo },
        { key: 'print', label: '打印', icon: Printer, run: exec(onPrint) },
        {
          key: 'fullscreen',
          label: isFullscreen ? '退出全屏' : '全屏',
          icon: isFullscreen ? Minimize : Maximize,
          run: exec(onToggleFullscreen),
        },
        { key: 'settings', label: '设置', icon: Settings, run: exec(() => onOpenSettings?.()) },
      ],
    },
  ];

  const current = groups.find((g) => g.id === activeGroup) || groups[0];

  const plainButton = (action: GroupAction) => (
    <Button
      key={action.key}
      variant="ghost"
      size="sm"
      disabled={action.disabled}
      className="h-11 min-w-11 flex-shrink-0 flex-col gap-0.5 px-2 touch-target"
      onClick={action.run}
      title={action.label}
    >
      <action.icon className="h-5 w-5" />
      <span className="text-[10px] leading-none text-muted-foreground">{action.label}</span>
    </Button>
  );

  /** 二级/弹窗入口按钮 */
  const subEntry = (key: string, label: string, icon: React.ElementType, onClick?: () => void) => (
    <Button
      key={key}
      variant="ghost"
      size="sm"
      className="h-11 min-w-11 flex-shrink-0 flex-col gap-0.5 px-2 touch-target"
      onClick={onClick || (() => setSubPanel(key))}
      title={label}
    >
      {(() => {
        const Icon = icon;
        return <Icon className="h-5 w-5" />;
      })()}
      <span className="text-[10px] leading-none text-muted-foreground">{label}</span>
    </Button>
  );

  /** 二级面板头部：返回按钮 + 面板标题 */
  const panelHeader = (label: string) => (
    <div className="flex items-center flex-shrink-0 pr-1">
      <Button
        variant="ghost"
        size="sm"
        className="h-9 px-1.5 flex-shrink-0"
        onClick={() => setSubPanel(null)}
        title="返回上一级"
      >
        <ChevronLeft className="h-5 w-5" />
        <span className="text-xs text-muted-foreground">返回</span>
      </Button>
      <span className="text-xs font-medium text-foreground whitespace-nowrap">{label}</span>
    </div>
  );

  /** 表格三级子面板（插入 → 表格 → 子分组操作），竖向工具条布局 */
  const tablePanel = (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex items-center flex-shrink-0 pb-1">{panelHeader('表格')}</div>
      <TablePanel
        onTableAction={onTableAction}
        onOpenInsertDialog={openD('tableDialog')}
        onSaveSelection={onSaveSelection}
      />
    </div>
  );

  const subPanels: Record<string, React.ReactNode> = {
    table: tablePanel,
  };

  const renderInsertRow = () => (
    <>
      {subEntry('table', '表格', TableIcon)}
      {subEntry('link', '链接', LinkIcon, openD('link'))}
      {subEntry('image', '图片', ImageIcon, openD('image'))}
      {subEntry('video', '视频', VideoIcon, openD('video'))}
      {subEntry('audio', '音频', MusicIcon, openD('audio'))}
      {subEntry('specialChar', '特殊字符', Smile, openD('specialChar'))}
      {subEntry('attachment', '附件', Paperclip, openD('attachment'))}
      {subEntry('code', '代码', Code, openD('code'))}
    </>
  );

  /** 弹窗关闭回调：关闭后清除打开状态（编辑区焦点由保存的光标恢复） */
  const closeD = (v: boolean) => {
    if (!v) setOpenDialog(null);
  };

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border shadow-xl"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      {/* 受控独立弹窗（插入组二级入口直接打开） */}
      <EnhancedTableDialog
        onInsertTable={onInsertTable}
        open={openDialog === 'tableDialog'}
        onOpenChange={closeD}
      />
      <LinkDialog onInsertLink={onInsertLink} open={openDialog === 'link'} onOpenChange={closeD} />
      <ImageDialog onInsertImage={onInsertImage} open={openDialog === 'image'} onOpenChange={closeD} />
      <VideoDialog onInsertVideo={onInsertVideo} open={openDialog === 'video'} onOpenChange={closeD} />
      <AudioDialog onInsertAudio={onInsertAudio} open={openDialog === 'audio'} onOpenChange={closeD} />
      <SpecialCharsDialog
        onInsertChar={(char) => onInsertSpecialChar(char)}
        open={openDialog === 'specialChar'}
        onOpenChange={closeD}
      />
      <AttachmentDialog
        onInsertAttachment={onInsertAttachment}
        open={openDialog === 'attachment'}
        onOpenChange={closeD}
      />
      <CodeDialog
        onInsertCode={(code, language, theme) => onInsertCode?.(code, language, theme)}
        currentTheme={codeTheme}
        onThemeChange={() => {}}
        open={openDialog === 'code'}
        onOpenChange={closeD}
        showTrigger={false}
      />
      <FindReplaceDialog onAction={onFindReplace} open={openDialog === 'find'} onOpenChange={closeD} />

      {/* 分组切换栏（在上）：胶囊式导航 */}
      <div className="flex items-center gap-2 px-2 py-1 border-b border-border overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {groups.map((g) => {
          const active = g.id === activeGroup;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                setActiveGroup(g.id);
                setSubPanel(null);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full flex-shrink-0 touch-target transition-colors ${
                active ? 'bg-primary/10 text-primary' : 'text-muted-foreground'
              }`}
            >
              <g.icon className={`h-[18px] w-[18px] ${active ? 'text-primary' : ''}`} />
              <span className="text-[13px] leading-none font-medium">{g.label}</span>
            </button>
          );
        })}
      </div>

      {/* 当前分组 / 二级面板功能行（在下） */}
      <div className="flex items-stretch px-2 py-1">
        {subPanel && subPanels[subPanel] ? (
          subPanels[subPanel]
        ) : (
          <div className="h-[60px] flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden flex-1">
            {current.id === 'font' && (
              <div className="h-full w-full flex items-center gap-2">
                <FontSelects
                  onCommand={onCommand}
                  currentFont={currentFont}
                  currentFontSize={currentFontSize}
                  currentHeadingLevel={currentHeadingLevel}
                  onSaveSelection={onSaveSelection}
                  fontFamilies={fontFamilies}
                  fontSizes={fontSizes}
                />
                <div className="w-px h-7 bg-border flex-shrink-0" />
                {current.actions.map(plainButton)}
                <ColorPicker
                  onColorSelect={(color) => { onSaveSelection?.(); onCommand('backColor', color); }}
                  triggerClassName="h-11 min-w-11 flex-col gap-0.5 px-2 touch-target"
                  icon={
                    <span className="flex flex-col items-center gap-0.5">
                      <Highlighter className="h-5 w-5" />
                      <span className="text-[10px] leading-none text-muted-foreground">高亮</span>
                    </span>
                  }
                  title="高亮"
                />
                <ColorPicker
                  onColorSelect={(color) => { onSaveSelection?.(); onCommand('foreColor', color); }}
                  triggerClassName="h-11 min-w-11 flex-col gap-0.5 px-2 touch-target"
                  icon={
                    <span className="flex flex-col items-center gap-0.5">
                      <Palette className="h-5 w-5" />
                      <span className="text-[10px] leading-none text-muted-foreground">文字色</span>
                    </span>
                  }
                  title="文字色"
                />
              </div>
            )}
            {current.id === 'paragraph' && current.actions.map(plainButton)}
            {current.id === 'insert' && renderInsertRow()}
            {current.id === 'tools' && (
              <>
                {subEntry('find', '搜索替换', Search, openD('find'))}
                <div className="w-px h-8 bg-border flex-shrink-0 mx-0.5" />
                {current.actions.map(plainButton)}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/** 开始组标题/字体/字号下拉（独立小组件，避免主组件依赖 Select） */
function FontSelects({
  onCommand,
  currentFont,
  currentFontSize,
  currentHeadingLevel = 'p',
  onSaveSelection,
  fontFamilies,
  fontSizes,
}: {
  onCommand: (command: string, value?: string) => void;
  currentFont: FontFamily;
  currentFontSize: FontSize;
  currentHeadingLevel?: string;
  onSaveSelection?: () => void;
  fontFamilies: FontFamily[];
  fontSizes: FontSize[];
}) {
  const headingOptions: { value: string; label: string }[] = [
    { value: 'p', label: '正文' },
    { value: 'h1', label: '标题 1' },
    { value: 'h2', label: '标题 2' },
    { value: 'h3', label: '标题 3' },
  ];

  return (
    <>
      <Select value={currentHeadingLevel} onValueChange={(value) => { onSaveSelection?.(); onCommand('formatBlock', value); }}>
        <SelectTrigger className="h-12 w-[120px] flex-shrink-0 rounded-xl text-sm">
          <SelectValue placeholder="正文" />
        </SelectTrigger>
        <SelectContent>
          {headingOptions.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={currentFont} onValueChange={(value) => { onSaveSelection?.(); onCommand('fontName', value); }}>
        <SelectTrigger className="h-12 w-[150px] flex-shrink-0 rounded-xl text-sm">
          <SelectValue placeholder="字体" />
        </SelectTrigger>
        <SelectContent>
          {fontFamilies.map((font) => (
            <SelectItem key={font} value={font} style={{ fontFamily: font }}>
              {font}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={currentFontSize} onValueChange={(value) => { onSaveSelection?.(); onCommand('fontSize', value); }}>
        <SelectTrigger className="h-12 w-[90px] flex-shrink-0 rounded-xl text-sm">
          <SelectValue placeholder="字号" />
        </SelectTrigger>
        <SelectContent>
          {fontSizes.map((size) => (
            <SelectItem key={size} value={size}>
              {size}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  );
}

/* ---------------- 表格三级子面板 ---------------- */

function TablePanel({
  onTableAction,
  onOpenInsertDialog,
  onSaveSelection,
}: {
  onTableAction?: (action: string, data?: any) => void;
  onOpenInsertDialog: () => void;
  onSaveSelection?: () => void;
}) {
  const action = (name: string, data?: any) => () => {
    onSaveSelection?.();
    onTableAction?.(name, data);
  };

  const actionButton = (key: string, label: string, icon: React.ElementType, data?: any) => {
    const Icon = icon;
    return (
      <Button
        key={key}
        variant="ghost"
        size="sm"
        className="h-12 w-full justify-start gap-2 px-3 touch-target"
        onClick={action(key, data)}
        title={label}
      >
        <Icon className="h-4 w-4 flex-shrink-0" />
        <span className="text-xs leading-none text-muted-foreground whitespace-nowrap">{label}</span>
      </Button>
    );
  };

  const bgColors = ['#fee2e2', '#fef3c7', '#dcfce7', '#dbeafe', '#ede9fe', '#fce7f3', '#e5e7eb', '#1e293b'];

  return (
    <div className="flex-1 min-h-0 grid grid-cols-3 gap-1 content-start overflow-y-auto max-h-[248px] py-1">
      <Button
        size="sm"
        className="h-12 w-full justify-start gap-2 px-3 col-span-3"
        onClick={onOpenInsertDialog}
        title="插入表格"
      >
        <Plus className="h-4 w-4 flex-shrink-0" />
        <span className="text-xs leading-none whitespace-nowrap">插入表格</span>
      </Button>
      {/* 背景色：选中单元格后点色块设置，点「无」清除 */}
      <div className="col-span-3 flex items-center gap-1.5 px-2 h-9">
        <Palette className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
        <button
          className="h-7 w-7 rounded-md border border-border flex items-center justify-center touch-target flex-shrink-0"
          onClick={action('backgroundColor', '')}
          title="清除背景色"
        >
          <Eraser className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
        {bgColors.map((c) => (
          <button
            key={c}
            className="h-7 w-7 rounded-md border border-border touch-target flex-shrink-0"
            style={{ backgroundColor: c }}
            onClick={action('backgroundColor', c)}
            title={`背景色 ${c}`}
          />
        ))}
      </div>
      {actionButton('align', '内容靠左', AlignLeft, 'left')}
      {actionButton('align', '内容居中', AlignCenter, 'center')}
      {actionButton('align', '内容靠右', AlignRight, 'right')}
      {actionButton('tableAlign', '表格靠左', TableIcon, 'left')}
      {actionButton('tableAlign', '表格居中', TableIcon, 'center')}
      {actionButton('tableAlign', '表格靠右', TableIcon, 'right')}
      {actionButton('merge', '合并单元格', TableIcon)}
      {actionButton('split', '拆分单元格', TableIcon)}
      {actionButton('insertRowAbove', '上方插入行', TableIcon)}
      {actionButton('insertRowBelow', '下方插入行', TableIcon)}
      {actionButton('insertColumnLeft', '左侧插入列', TableIcon)}
      {actionButton('insertColumnRight', '右侧插入列', TableIcon)}
      {actionButton('deleteRow', '删除行', TableIcon)}
      {actionButton('deleteColumn', '删除列', TableIcon)}
      {actionButton('deleteTable', '删除表格', TableIcon)}
    </div>
  );
}
