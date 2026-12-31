// 编辑器类型定义

export interface EditorSettings {
  pageTitle: string;
  favicon: string;
  backgroundImage: string;
  opacity: number;
  enableMobileAdaptation: boolean;
  mobileBackgroundImage: string;
  enableGlassEffect: boolean;
  glassBlur: number;
  useBlackMask: boolean; // 是否使用黑色遮罩(false为白色遮罩)
  codeTheme: string; // 代码高亮主题
  enableScrollButtons: boolean; // 是否启用回到顶部/底部按钮
  enableSourceLink: boolean; // 是否在导出HTML中显示原链接按钮
  sourceUrl: string; // 原文链接地址
  pageTitleColor: string; // 文档标题颜色
  sidebarBackgroundColor: string; // 侧边栏背景颜色
}

export interface HeadingItem {
  id: string;
  level: number;
  text: string;
  element: HTMLElement;
}

export interface PageNode {
  id: string;
  title: string;
  content: string;
  parentId: string | null;
  order: number;
  titleColor?: string; // 自定义标题颜色
}


export interface EditorState {
  content: string;
  history: string[];
  historyIndex: number;
  characterCount: number;
  wordCount: number;
}

export type FontFamily = 
  | 'Arial'
  | 'Times New Roman'
  | 'Courier New'
  | 'Georgia'
  | 'Verdana'
  | 'Comic Sans MS'
  | 'Microsoft YaHei'
  | 'SimSun';

export type FontSize = 
  | '8px'
  | '10px'
  | '12px'
  | '14px'
  | '16px'
  | '18px'
  | '20px'
  | '24px'
  | '28px'
  | '32px'
  | '36px'
  | '48px'
  | '64px'
  | '72px';

export type HeadingLevel = 'h1' | 'h2' | 'h3';

export type TextAlign = 'left' | 'center' | 'right' | 'justify';

export type CodeTheme =
  | 'atom-one-dark'
  | 'atom-one-light'
  | 'github'
  | 'monokai'
  | 'vs'
  | 'vs2015'
  | 'nord'
  | 'night-owl'
  | 'shades-of-purple'
  | 'tokyo-night-dark'
  | 'tokyo-night-light'
  | 'idea'
  | 'xcode'
  | 'androidstudio'
  | 'googlecode'
  | 'tomorrow-night-bright'
  | 'ir-black'
  | 'srcery'
  | 'sunburst'
  | 'stackoverflow-dark'
  | 'a11y-light'
  | 'a11y-dark'
  | 'rainbow'
  | 'gradient-light'
  | 'gradient-dark';

export const CODE_THEMES: { value: CodeTheme; label: string; description: string; category: string }[] = [
  // 经典主题
  { value: 'atom-one-dark', label: 'Atom One Dark', description: '深灰蓝底，柔和对比', category: '经典' },
  { value: 'atom-one-light', label: 'Atom One Light', description: '浅灰白底，清爽干净', category: '经典' },
  { value: 'github', label: 'GitHub', description: '纯白底黑字，GitHub风格', category: '经典' },
  { value: 'monokai', label: 'Monokai', description: '深黑底亮黄绿，高对比', category: '经典' },
  { value: 'vs', label: 'Visual Studio', description: '白底蓝字，VS经典配色', category: '经典' },
  { value: 'vs2015', label: 'VS 2015', description: '深蓝灰底，VS深色主题', category: '经典' },

  // 现代主题
  { value: 'nord', label: 'Nord', description: '极地蓝灰底，北欧冷色', category: '现代' },
  { value: 'night-owl', label: 'Night Owl', description: '深夜蓝底，蓝紫高亮', category: '现代' },
  { value: 'shades-of-purple', label: 'Shades of Purple', description: '浓紫底亮青黄，炫彩', category: '现代' },
  { value: 'tokyo-night-dark', label: 'Tokyo Night', description: '靛蓝夜色底，霓虹配色', category: '现代' },
  { value: 'tokyo-night-light', label: 'Tokyo Night Light', description: '昼间浅底，柔和蓝紫', category: '现代' },

  // 明亮主题
  { value: 'idea', label: 'IDEA', description: ' IntelliJ 白底多彩', category: '明亮' },
  { value: 'xcode', label: 'Xcode', description: 'Apple Xcode 浅蓝配色', category: '明亮' },
  { value: 'androidstudio', label: 'Android Studio', description: '暖白底，IDE风格', category: '明亮' },
  { value: 'googlecode', label: 'Google Code', description: '纯白底，粉蓝棕多彩', category: '明亮' },

  // 个性深色
  { value: 'tomorrow-night-bright', label: 'Tomorrow Night', description: '纯黑底亮橙青，明快', category: '个性深色' },
  { value: 'ir-black', label: 'IR Black', description: '碳黑底琥珀橙，复古终端', category: '个性深色' },
  { value: 'srcery', label: 'Srcery', description: '浓黑底亮红橙，粗犷高对比', category: '个性深色' },
  { value: 'sunburst', label: 'Sunburst', description: '深紫棕底，橙金暖色', category: '个性深色' },
  { value: 'stackoverflow-dark', label: 'StackOverflow Dark', description: '深灰蓝底，社区风格', category: '个性深色' },

  // 特殊主题
  { value: 'a11y-light', label: 'A11y Light', description: '白底极高对比，无障碍', category: '特殊' },
  { value: 'a11y-dark', label: 'A11y Dark', description: '深底极高对比，无障碍', category: '特殊' },
  { value: 'rainbow', label: 'Rainbow', description: '彩虹多彩配色', category: '特殊' },
  { value: 'gradient-light', label: 'Gradient Light', description: '渐变浅色，现代时尚', category: '特殊' },
  { value: 'gradient-dark', label: 'Gradient Dark', description: '渐变深色，现代时尚', category: '特殊' },
];
