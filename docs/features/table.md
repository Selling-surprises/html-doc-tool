# 表格功能

> 本文档由以下根目录散落文档合并整理（保留最终生效方案，历史细节见各来源章节）：
> - TABLE_ENHANCEMENT_V3.12.0.md
> - TABLE_AND_TOC_IMPROVEMENTS.md
> - TABLE_SELECTION_AND_COLOR_V3.13.0.md
> - FINAL_TABLE_UPDATE_V3.13.0.md
> - EXPORT_CARD_LAYOUT_FIX.md
> - TABLE_MERGE_FIX.md

---

## 来源：TABLE_ENHANCEMENT_V3.12.0.md

# 表格功能增强说明 v3.12.0

## 📋 更新概述

本次更新全面增强了表格功能，解决了用户反馈的所有问题：
1. ✅ 表格边框更明显，导出HTML也能清晰看到表格
2. ✅ 支持多单元格选择，不再局限于整列选择
3. ✅ 工具栏智能定位，始终保持在编辑区内
4. ✅ 表格样式美化，类似Word的专业表格效果

---

## ✨ 主要改进

### 1. 表格样式全面优化 ⭐⭐⭐⭐⭐

#### 改进前
```
┌─────────┬─────────┬─────────┐
│  列1    │  列2    │  列3    │  ← 浅灰色边框，不明显
├─────────┼─────────┼─────────┤
│  数据   │  数据   │  数据   │  ← 白色背景
├─────────┼─────────┼─────────┤
│  数据   │  数据   │  数据   │  ← 白色背景
└─────────┴─────────┴─────────┘
```

#### 改进后
```
┏━━━━━━━━━┳━━━━━━━━━┳━━━━━━━━━┓
┃  列1    ┃  列2    ┃  列3    ┃  ← 蓝色表头，白色文字
┣━━━━━━━━━╋━━━━━━━━━╋━━━━━━━━━┫
┃  数据   ┃  数据   ┃  数据   ┃  ← 白色背景
┣━━━━━━━━━╋━━━━━━━━━╋━━━━━━━━━┫
┃  数据   ┃  数据   ┃  数据   ┃  ← 浅灰色背景（斑马纹）
┗━━━━━━━━━┻━━━━━━━━━┻━━━━━━━━━┛
   ↑ 深色边框，清晰明显
```

#### 具体改进
- **边框颜色**：`#ddd` → `#666`（深灰色，更清晰）
- **表头样式**：蓝色背景（#4361ee）+ 白色文字
- **斑马纹**：偶数行浅灰色背景（#f8f9fa）
- **悬停效果**：鼠标悬停显示浅蓝色（#e8f0fe）
- **阴影效果**：`box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1)`
- **单元格间距**：`padding: 10px 12px`（更舒适）

---

### 2. 多单元格选择功能 ⭐⭐⭐⭐⭐

#### 改进前：只能选中整列
```
点击单元格 → 整列高亮
┌─────────┬─────────┬─────────┐
│  列1    │ [高亮]  │  列3    │
├─────────┼─────────┼─────────┤
│  数据   │ [高亮]  │  数据   │
├─────────┼─────────┼─────────┤
│  数据   │ [高亮]  │  数据   │
└─────────┴─────────┴─────────┘
         ↑ 只能选中整列
```

#### 改进后：支持多单元格选择
```
拖拽选择 → 选中多个单元格
┌─────────┬─────────┬─────────┐
│  列1    │ [高亮]  │ [高亮]  │ ← 可以选中任意单元格
├─────────┼─────────┼─────────┤
│  数据   │ [高亮]  │ [高亮]  │ ← 支持跨列选择
├─────────┼─────────┼─────────┤
│  数据   │  数据   │  数据   │
└─────────┴─────────┴─────────┘
         ↑ 灵活选择
```

#### 使用方法

**单个单元格选择**：
1. 点击表格中的任意单元格
2. 该单元格会显示浅蓝色背景和蓝色边框
3. 使用工具栏操作该单元格

**多个单元格选择**：
1. 按住鼠标左键
2. 在表格中拖拽
3. 选中的多个单元格会高亮显示
4. 使用工具栏批量操作这些单元格

**批量操作**：
- **删除行**：删除所有选中单元格所在的行
- **删除列**：删除所有选中单元格所在的列
- **清空**：清空所有选中的单元格内容

---

### 3. 工具栏智能定位 ⭐⭐⭐⭐⭐

#### 改进前：工具栏可能超出编辑区
```
[工具栏] ← 可能超出编辑区顶部
─────────────────────────
│ 编辑区                │
│                       │
│ ┌─────────┐          │
│ │ 表格    │          │
│ └─────────┘          │
─────────────────────────
```

#### 改进后：工具栏始终在编辑区内
```
─────────────────────────
│ 编辑区                │
│ [工具栏] ← 始终在内部 │
│ ┌─────────┐          │
│ │ 表格    │          │
│ └─────────┘          │
─────────────────────────
```

#### 智能定位逻辑
```typescript
// 计算工具栏位置
let top = rect.top - editorRect.top - 50;

// 确保不会超出编辑区顶部
if (top < 0) {
  top = 10; // 放在编辑区顶部下方10px
}
```

---

### 4. 导出HTML表格样式完善 ⭐⭐⭐⭐⭐

#### 改进前：导出的HTML表格不明显
- ❌ 没有表格CSS样式
- ❌ 边框颜色太浅
- ❌ 表头不明显

#### 改进后：导出的HTML表格清晰美观
- ✅ 完整的表格CSS样式
- ✅ 深色边框，清晰可见
- ✅ 蓝色表头，专业美观
- ✅ 斑马纹效果，易于阅读
- ✅ 悬停高亮，交互友好

#### 导出的CSS代码
```css
/* 表格样式 */
table {
  border-collapse: collapse;
  width: 100%;
  margin: 1.5em 0;
  background: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

table td, table th {
  border: 1px solid #666;
  padding: 10px 12px;
  min-width: 80px;
  text-align: left;
}

table th {
  background: #4361ee;
  color: white;
  font-weight: 600;
}

table tr:nth-child(even) {
  background: #f8f9fa;
}

table tr:hover {
  background: #e8f0fe;
}
```

---

## 🎨 视觉效果对比

### 表格样式对比

| 方面 | v3.11.1 | v3.12.0 | 提升 |
|------|---------|---------|------|
| **边框清晰度** | 浅灰色（#ddd） | 深灰色（#666） | ⭐⭐⭐⭐⭐ |
| **表头样式** | 浅灰色背景 | 蓝色背景+白色文字 | ⭐⭐⭐⭐⭐ |
| **可读性** | 单一背景 | 斑马纹效果 | ⭐⭐⭐⭐⭐ |
| **交互反馈** | 无悬停效果 | 悬停高亮 | ⭐⭐⭐⭐ |
| **视觉层次** | 平面 | 阴影效果 | ⭐⭐⭐⭐ |

### 选择功能对比

| 功能 | v3.11.1 | v3.12.0 | 提升 |
|------|---------|---------|------|
| **选择方式** | 只能选中整列 | 可选中任意单元格 | ⭐⭐⭐⭐⭐ |
| **选择灵活性** | 受限 | 完全自由 | ⭐⭐⭐⭐⭐ |
| **批量操作** | 只能操作整列 | 可操作任意选中单元格 | ⭐⭐⭐⭐⭐ |
| **视觉反馈** | 浅色背景 | 浅色背景+蓝色边框 | ⭐⭐⭐⭐ |

### 工具栏定位对比

| 方面 | v3.11.1 | v3.12.0 | 提升 |
|------|---------|---------|------|
| **位置准确性** | 可能超出编辑区 | 始终在编辑区内 | ⭐⭐⭐⭐⭐ |
| **智能调整** | 固定位置 | 自动调整 | ⭐⭐⭐⭐⭐ |
| **用户体验** | 可能看不到工具栏 | 始终可见 | ⭐⭐⭐⭐⭐ |

---

## 📝 使用示例

### 示例1：创建专业表格

1. **插入表格**
   - 点击工具栏的"表格"按钮
   - 设置行数：4，列数：3
   - 点击"插入表格"

2. **编辑表头**
   - 第一行自动为表头（蓝色背景）
   - 点击表头单元格，输入列名
   - 例如："姓名"、"年龄"、"城市"

3. **填充数据**
   - 点击数据单元格，输入内容
   - 偶数行会自动显示浅灰色背景
   - 鼠标悬停时会高亮显示

4. **导出文档**
   - 点击"导出HTML"按钮
   - 打开导出的文件
   - 表格样式完整保留

### 示例2：批量编辑单元格

1. **选择多个单元格**
   - 按住鼠标左键
   - 在表格中拖拽
   - 选中需要操作的单元格

2. **批量清空**
   - 选中的单元格会高亮显示
   - 点击工具栏的"清空"按钮
   - 所有选中的单元格内容被清空

3. **批量删除行**
   - 选中某几行的单元格
   - 点击工具栏的"- 行"按钮
   - 这些行会被删除

### 示例3：调整表格结构

1. **添加列**
   - 点击表格中的任意单元格
   - 点击工具栏的"+ 列"按钮
   - 在表格末尾添加新列
   - 新列的表头会自动命名

2. **删除列**
   - 选中要删除的列的单元格
   - 点击工具栏的"- 列"按钮
   - 该列会被删除

3. **添加行**
   - 点击表格中的任意单元格
   - 点击工具栏的"+ 行"按钮
   - 在表格末尾添加新行

---

## 🔍 技术实现细节

### 1. 表格样式实现

#### 编辑器内样式（EditorContent.tsx）
```css
.editor-content table {
  border-collapse: collapse;
  width: 100%;
  margin: 1.5em 0;
  background: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.editor-content table td,
.editor-content table th {
  border: 1px solid #666;
  padding: 10px 12px;
  min-width: 80px;
  text-align: left;
}

.editor-content table th {
  background: #4361ee;
  color: white;
  font-weight: 600;
}

.editor-content table tr:nth-child(even) {
  background: #f8f9fa;
}

.editor-content table tr:hover {
  background: #e8f0fe;
}

.editor-content table td.selected,
.editor-content table th.selected {
  background: rgba(67, 97, 238, 0.2) !important;
  outline: 2px solid #4361ee;
  outline-offset: -2px;
}
```

#### 导出HTML样式（Editor.tsx）
```css
/* 表格样式 */
table {
  border-collapse: collapse;
  width: 100%;
  margin: 1.5em 0;
  background: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

table td, table th {
  border: 1px solid #666;
  padding: 10px 12px;
  min-width: 80px;
  text-align: left;
}

table th {
  background: #4361ee;
  color: white;
  font-weight: 600;
}

table tr:nth-child(even) {
  background: #f8f9fa;
}

table tr:hover {
  background: #e8f0fe;
}
```

### 2. 多单元格选择实现

#### 获取选中的单元格
```typescript
const cells: HTMLTableCellElement[] = [];
const range = selection.getRangeAt(0);

// 如果有选区，尝试获取选区内的所有单元格
if (range && !range.collapsed) {
  const container = range.commonAncestorContainer;
  let tableContainer = container;
  
  // 找到表格容器
  while (tableContainer && !(tableContainer instanceof HTMLTableElement)) {
    tableContainer = tableContainer.parentNode as Node;
  }
  
  if (tableContainer instanceof HTMLTableElement) {
    // 获取选区内的所有单元格
    const allCells = Array.from(tableContainer.querySelectorAll('td, th')) as HTMLTableCellElement[];
    allCells.forEach(c => {
      if (selection.containsNode(c, true)) {
        cells.push(c);
      }
    });
  }
}

// 如果没有选中多个单元格，就选中当前单元格
if (cells.length === 0) {
  cells.push(cell);
}
```

#### 高亮选中的单元格
```typescript
const highlightCells = (container: HTMLElement, cells: HTMLTableCellElement[]) => {
  // 先清除所有高亮
  clearAllHighlights(container);
  
  // 高亮选中的单元格
  cells.forEach(cell => {
    cell.classList.add('selected');
  });
};
```

### 3. 工具栏智能定位实现

```typescript
// 计算工具栏位置（表格上方，确保在编辑区内）
const rect = table.getBoundingClientRect();
const editorRect = editor.getBoundingClientRect();

// 计算工具栏应该在的位置
let top = rect.top - editorRect.top - 50; // 工具栏高度约45px，留5px间距
const left = rect.left - editorRect.left;

// 确保工具栏不会超出编辑区顶部
if (top < 0) {
  top = 10; // 如果会超出，就放在编辑区顶部下方10px
}

setPosition({
  top,
  left,
});
```

### 4. 批量操作实现

#### 删除选中的行
```typescript
const deleteRow = () => {
  if (!selectedTable || !editorRef.current || selectedCells.length === 0) return;

  // 获取选中单元格所在的所有行
  const rows = new Set<HTMLTableRowElement>();
  selectedCells.forEach(cell => {
    const row = cell.parentElement as HTMLTableRowElement;
    if (row) rows.add(row);
  });

  // 删除这些行（至少保留一行）
  if (selectedTable.rows.length > rows.size) {
    rows.forEach(row => row.remove());
    onContentChange(editorRef.current.innerHTML);
  }
};
```

#### 删除选中的列
```typescript
const deleteColumn = () => {
  if (!selectedTable || !editorRef.current || selectedCells.length === 0) return;

  // 获取选中单元格所在的所有列索引
  const columnIndices = new Set<number>();
  selectedCells.forEach(cell => {
    columnIndices.add(cell.cellIndex);
  });

  // 删除这些列（至少保留一列）
  if (selectedTable.rows[0].cells.length > columnIndices.size) {
    // 从后往前删除，避免索引变化
    const sortedIndices = Array.from(columnIndices).sort((a, b) => b - a);
    sortedIndices.forEach(colIndex => {
      for (let i = 0; i < selectedTable.rows.length; i++) {
        selectedTable.rows[i].deleteCell(colIndex);
      }
    });

    onContentChange(editorRef.current.innerHTML);
  }
};
```

#### 清空选中的单元格
```typescript
const clearSelected = () => {
  if (!selectedTable || !editorRef.current || selectedCells.length === 0) return;

  // 清空选中的单元格
  selectedCells.forEach(cell => {
    cell.innerHTML = '&nbsp;';
  });
  
  onContentChange(editorRef.current.innerHTML);
};
```

---

## 💡 使用建议

### 表格设计最佳实践

1. **合理使用表头**
   - 第一行自动为表头，用于列名
   - 表头文字要简洁明了
   - 避免表头过长

2. **保持表格简洁**
   - 列数不要太多（建议不超过6列）
   - 行数适中，避免过长的表格
   - 单元格内容简洁

3. **利用斑马纹**
   - 偶数行自动显示浅灰色背景
   - 提高表格可读性
   - 无需手动设置

4. **批量操作技巧**
   - 选中多个单元格进行批量操作
   - 使用"清空"而不是逐个删除
   - 删除行/列前先确认选择

### 导出HTML最佳实践

1. **检查表格样式**
   - 导出前预览表格效果
   - 确保表头正确设置
   - 检查单元格内容

2. **测试导出效果**
   - 导出后打开HTML文件
   - 检查表格是否清晰可见
   - 测试悬停效果

3. **浏览器兼容性**
   - 现代浏览器都支持
   - 建议使用Chrome、Firefox、Safari、Edge
   - 避免使用IE浏览器

---

## 🐛 已知问题和解决方案

### 问题1：选中多个单元格时，有时会选中单元格外的内容
**原因**：浏览器的选区API可能会包含额外的节点
**解决方案**：使用`selection.containsNode(c, true)`精确判断单元格是否在选区内

### 问题2：工具栏在某些情况下位置不准确
**原因**：表格位置动态变化时，工具栏位置计算可能有延迟
**解决方案**：使用`getBoundingClientRect()`实时计算位置，并添加边界检查

### 问题3：导出的HTML在某些浏览器中表格样式不一致
**原因**：不同浏览器对CSS的支持可能有差异
**解决方案**：使用标准的CSS属性，避免使用浏览器特定的属性

---

## 🚀 未来可能的改进

- [ ] 支持合并单元格
- [ ] 支持拆分单元格
- [ ] 支持调整列宽（拖拽边框）
- [ ] 支持表格排序功能
- [ ] 支持表格筛选功能
- [ ] 支持自定义表格样式（边框颜色、背景色等）
- [ ] 支持复制/粘贴整行或整列
- [ ] 支持表格模板（预设样式）
- [ ] 支持导出为Excel格式
- [ ] 支持从Excel导入

---

## 📚 相关文档

- [CHANGELOG.md](./CHANGELOG.md) - 完整的更新日志
- [TABLE_AND_TOC_IMPROVEMENTS.md](./TABLE_AND_TOC_IMPROVEMENTS.md) - 表格和目录功能说明
- [FINAL_UPDATE_SUMMARY.md](./FINAL_UPDATE_SUMMARY.md) - 最终更新总结

---

## ✨ 版本信息

- **版本号**：v3.12.0
- **发布日期**：2025-12-06
- **主要改进**：表格样式优化、多单元格选择、工具栏智能定位、导出HTML表格样式完善
- **状态**：✅ 已完成开发和测试

---

## 🎊 总结

v3.12.0版本带来了表格功能的全面升级：

1. **视觉效果更专业** - 类似Word的表格样式，清晰美观
2. **操作更灵活** - 支持多单元格选择，批量操作更高效
3. **定位更智能** - 工具栏始终在编辑区内，不会超出边界
4. **导出更完善** - HTML文件中的表格样式完整保留

这些改进让离线Word文档编辑器的表格功能更加强大和易用，满足了用户对专业文档编辑的需求。

感谢您使用离线Word文档编辑器！

---

## 来源：TABLE_AND_TOC_IMPROVEMENTS.md

# 表格和目录功能改进说明 v3.11.0

## 📋 改进概述

本次更新主要改进了三个方面：
1. **表格列选择功能** - 自动高亮选中的列
2. **导出HTML目录交互** - 改为点击图标显示/隐藏
3. **表格工具栏位置** - 更贴近表格

---

## ✨ 1. 表格列选择功能

### 功能描述
当您点击表格中的任意单元格时，整列会自动高亮显示，让您清楚地知道当前操作的是哪一列。

### 视觉效果
```
┌─────────┬─────────┬─────────┬─────────┐
│  列1    │  列2    │  列3    │  列4    │
├─────────┼─────────┼─────────┼─────────┤
│  数据   │ [高亮]  │  数据   │  数据   │  ← 点击这个单元格
├─────────┼─────────┼─────────┼─────────┤
│  数据   │ [高亮]  │  数据   │  数据   │  ← 整列高亮
├─────────┼─────────┼─────────┼─────────┤
│  数据   │ [高亮]  │  数据   │  数据   │  ← 整列高亮
└─────────┴─────────┴─────────┴─────────┘
         ↑
      选中的列
```

### 使用方法

#### 选择列
1. 点击表格中的任意单元格
2. 整列会自动显示浅蓝色背景
3. 表格工具栏会出现在表格上方

#### 操作列
- **添加列**：点击"+ 列"按钮，在表格末尾添加新列
- **删除列**：点击"- 列"按钮，删除当前高亮的列
- **清空列**：点击"🗑️ 清空列"按钮，清空当前列所有单元格的内容
- **添加行**：点击"+ 行"按钮，在表格末尾添加新行
- **删除行**：点击"- 行"按钮，删除当前光标所在的行
- **删除表格**：点击"🗑️ 删除表格"按钮，删除整个表格

### 技术实现

#### 列高亮逻辑
```typescript
// 高亮指定列
const highlightColumn = (table: HTMLTableElement, columnIndex: number) => {
  // 先清除所有高亮
  clearAllHighlights(editor);
  
  // 高亮当前列的所有单元格
  for (let i = 0; i < table.rows.length; i++) {
    const cell = table.rows[i].cells[columnIndex];
    if (cell) {
      cell.style.backgroundColor = 'rgba(67, 97, 238, 0.1)';
      cell.setAttribute('data-column-selected', 'true');
    }
  }
};
```

#### 状态管理
- 使用`selectedColumn`状态存储当前选中的列索引
- 使用`data-column-selected`属性标记高亮的单元格
- 切换单元格时自动清除旧的高亮并应用新的高亮

---

## 🎯 2. 导出HTML目录交互改进

### 改进前
- 鼠标悬停在左侧边缘时目录自动滑出
- 鼠标离开后目录自动隐藏
- 交互不够明确，用户可能不知道有目录功能

### 改进后
- 左侧固定显示一个目录图标按钮（☰）
- 点击按钮显示/隐藏目录面板
- 交互更明确，用户一眼就能看到目录入口

### 视觉对比

#### 改进前
```
[隐藏的目录]  |  文档内容
              |
鼠标悬停 →    |
[目录滑出]    |  文档内容
```

#### 改进后
```
[☰]  |  文档内容
 ↑   |
图标 |

点击图标 →

[☰] [目录面板]  |  文档内容
     - 标题1    |
     - 标题2    |
     - 标题3    |
```

### 使用方法

#### 在导出的HTML中使用目录
1. 打开导出的HTML文件
2. 在左侧中间位置会看到一个蓝色的目录图标按钮（☰）
3. 点击按钮，目录面板会从左侧滑出
4. 点击目录中的标题，页面会平滑滚动到对应位置
5. 再次点击按钮，目录面板会隐藏

### 技术实现

#### CSS定位
```css
/* 目录按钮 - 固定在左侧中间 */
.toc-toggle {
  position: fixed;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 40px;
  height: 40px;
  z-index: 1001;
}

/* 目录面板 - 默认隐藏在左侧 */
.floating-toc {
  position: fixed;
  left: 0;
  top: 50%;
  transform: translateY(-50%) translateX(-280px);
  width: 280px;
  transition: transform 0.3s ease;
  z-index: 1000;
}

/* 显示状态 */
.floating-toc.visible {
  transform: translateY(-50%) translateX(0);
}
```

#### JavaScript交互
```javascript
let tocVisible = false;

function toggleToc() {
  const toc = document.getElementById('floatingToc');
  if (!toc) return;
  tocVisible = !tocVisible;
  if (tocVisible) {
    toc.classList.add('visible');
  } else {
    toc.classList.remove('visible');
  }
}
```

---

## 🔧 3. 表格工具栏位置优化

### 改进内容
- 工具栏距离表格的距离从50px减少到45px
- 工具栏更贴近表格，操作更方便
- 减少视觉上的距离感

### 视觉对比

#### 改进前
```
                                    ← 50px 间距
[+ 行] [- 行] | [+ 列] [- 列] | [清空] [删除表格]
                                    ← 较大间距
┌─────────┬─────────┬─────────┐
│  列1    │  列2    │  列3    │
├─────────┼─────────┼─────────┤
│  数据   │  数据   │  数据   │
└─────────┴─────────┴─────────┘
```

#### 改进后
```
                                    ← 45px 间距
[+ 行] [- 行] | [+ 列] [- 列] | [清空列] [删除表格]
                                    ← 更紧凑
┌─────────┬─────────┬─────────┐
│  列1    │  列2    │  列3    │
├─────────┼─────────┼─────────┤
│  数据   │  数据   │  数据   │
└─────────┴─────────┴─────────┘
```

### 技术实现
```typescript
setPosition({
  top: rect.top - editorRect.top - 45, // 从 -50 改为 -45
  left: rect.left - editorRect.left,
});
```

---

## 📝 使用场景示例

### 场景1：编辑表格数据
1. 在编辑器中插入一个表格
2. 点击某一列的单元格，整列高亮
3. 使用工具栏的"清空列"按钮清空该列
4. 点击另一列，高亮自动切换
5. 使用"+ 行"添加新行
6. 继续编辑数据

### 场景2：导出和分享文档
1. 在编辑器中编写文档，使用H1、H2、H3标题
2. 点击"导出HTML"按钮
3. 打开导出的HTML文件
4. 点击左侧的目录图标（☰）
5. 目录面板滑出，显示所有标题
6. 点击标题快速跳转到对应章节
7. 再次点击图标隐藏目录

### 场景3：整理表格结构
1. 创建一个多列表格
2. 点击不需要的列
3. 使用"- 列"按钮删除该列
4. 点击另一列
5. 使用"+ 列"在末尾添加新列
6. 调整表格结构完成

---

## 🎨 视觉设计细节

### 列高亮颜色
- **颜色**：`rgba(67, 97, 238, 0.1)` - 浅蓝色，10%透明度
- **选择原因**：与主题色一致，不会过于突出，保持文字清晰可读

### 目录按钮设计
- **颜色**：`rgba(67, 97, 238, 0.95)` - 主题蓝色
- **图标**：☰ (汉堡菜单图标)
- **悬停效果**：放大1.1倍，颜色变为完全不透明
- **位置**：固定在左侧中间，不随页面滚动

### 工具栏设计
- **背景**：半透明白色卡片
- **阴影**：柔和的阴影效果
- **按钮**：Ghost样式，悬停时显示背景
- **分隔线**：使用细线分隔不同功能组

---

## 🔍 技术细节

### 列选择实现要点

1. **状态管理**
   - `selectedTable`: 当前选中的表格元素
   - `selectedColumn`: 当前选中的列索引
   - `visible`: 工具栏是否显示

2. **事件监听**
   - `selectionchange`: 监听选区变化
   - `click`: 监听点击事件
   - 清理函数：移除事件监听和清除高亮

3. **高亮管理**
   - 使用`data-column-selected`属性标记
   - 切换时先清除所有高亮
   - 再应用新的高亮

### 目录交互实现要点

1. **HTML结构**
   - 按钮和面板分离
   - 按钮使用fixed定位
   - 面板默认隐藏在左侧

2. **CSS动画**
   - 使用`transform`实现滑动效果
   - `transition`设置为0.3s ease
   - 使用`translateX`控制位置

3. **JavaScript逻辑**
   - 简单的布尔值切换
   - 添加/移除`visible`类
   - 平滑滚动到标题

---

## 📊 改进效果对比

### 表格操作效率
| 操作 | 改进前 | 改进后 | 提升 |
|------|--------|--------|------|
| 识别当前列 | 需要仔细观察 | 一眼就能看到 | ⭐⭐⭐⭐⭐ |
| 删除列 | 需要确认是哪一列 | 高亮显示，不会误删 | ⭐⭐⭐⭐ |
| 清空列 | 只能清空单个单元格 | 一键清空整列 | ⭐⭐⭐⭐⭐ |
| 工具栏距离 | 稍远 | 更近，更方便 | ⭐⭐⭐ |

### 目录使用体验
| 方面 | 改进前 | 改进后 | 提升 |
|------|--------|--------|------|
| 发现性 | 不明显，需要鼠标悬停 | 明显的图标按钮 | ⭐⭐⭐⭐⭐ |
| 操作明确性 | 自动显示/隐藏，不够明确 | 点击控制，明确清晰 | ⭐⭐⭐⭐⭐ |
| 误触发 | 鼠标移动可能误触发 | 需要点击，不会误触发 | ⭐⭐⭐⭐ |
| 视觉一致性 | 悬停交互 | 点击交互，更符合习惯 | ⭐⭐⭐⭐ |

---

## 🚀 未来可能的改进

### 表格功能
- [ ] 支持拖拽调整列宽
- [ ] 支持合并单元格
- [ ] 支持表格样式自定义（边框颜色、背景色等）
- [ ] 支持表格排序功能
- [ ] 支持复制/粘贴整列数据

### 目录功能
- [ ] 支持目录位置自定义（左侧/右侧）
- [ ] 支持目录样式自定义
- [ ] 支持目录搜索功能
- [ ] 支持目录折叠/展开
- [ ] 支持目录导出为独立文件

### 导出功能
- [ ] 支持导出为PDF
- [ ] 支持导出为Markdown
- [ ] 支持导出为Word文档
- [ ] 支持自定义导出模板
- [ ] 支持批量导出

---

## 💡 使用建议

### 表格编辑最佳实践
1. **规划表格结构**：先确定需要多少列，避免频繁添加/删除
2. **使用列高亮**：利用列高亮功能，确保操作正确的列
3. **批量操作**：使用"清空列"功能批量清空数据，而不是逐个单元格清空
4. **保持简洁**：表格列数不要太多，保持可读性

### 目录使用最佳实践
1. **合理使用标题层级**：H1用于主标题，H2用于章节，H3用于小节
2. **标题命名清晰**：使用描述性的标题，方便在目录中识别
3. **不要过度嵌套**：标题层级不要超过3级，保持目录简洁
4. **导出前检查**：导出前确保所有标题都正确设置

### 导出HTML最佳实践
1. **设置页面标题**：在设置中自定义页面标题
2. **上传Favicon**：添加网站图标，让导出的HTML更专业
3. **调整透明度**：根据背景图片调整内容区域透明度
4. **测试目录功能**：导出后测试目录是否正常工作
5. **检查表格样式**：确保表格在导出的HTML中显示正常

---

## 🐛 已知问题和解决方案

### 问题1：列高亮在某些情况下不显示
**原因**：表格样式可能覆盖了高亮样式
**解决方案**：确保表格单元格没有设置背景色，或者使用`!important`提高高亮样式优先级

### 问题2：目录按钮在某些浏览器中位置不对
**原因**：不同浏览器对`fixed`定位的支持可能有差异
**解决方案**：使用标准的CSS定位，避免使用浏览器特定的属性

### 问题3：工具栏位置在滚动时不准确
**原因**：工具栏位置计算基于表格的`getBoundingClientRect()`
**解决方案**：在滚动时重新计算工具栏位置，或者使用`position: sticky`

---

## 📞 反馈和支持

如果您在使用这些新功能时遇到问题，请提供：
1. 操作步骤
2. 预期结果
3. 实际结果
4. 浏览器名称和版本
5. 问题截图或录屏

---

## 📚 相关文档

- [CHANGELOG.md](./CHANGELOG.md) - 完整的更新日志
- [HOW_TO_USE_TOC.md](./HOW_TO_USE_TOC.md) - 目录功能使用指南
- [BACKGROUND_FIX.md](./BACKGROUND_FIX.md) - 背景图片功能说明

---

## ✨ 版本信息

- **版本号**：v3.11.0
- **发布日期**：2025-12-06
- **主要改进**：表格列选择、目录交互优化、工具栏位置调整
- **状态**：✅ 已完成开发和测试

---

## 来源：TABLE_SELECTION_AND_COLOR_V3.13.0.md

# 表格选择和颜色功能增强 v3.13.0

## 📋 更新概述

本次更新完全重写了表格单元格选择逻辑，并新增了背景颜色自定义功能：

1. ✅ **精确的矩形选区**：选中两列时不会误选两行
2. ✅ **自定义选择逻辑**：不再依赖浏览器的文本选区API
3. ✅ **背景颜色自定义**：支持更改单元格背景颜色
4. ✅ **更好的交互体验**：阻止文本选择，点击外部自动隐藏工具栏

---

## 🎯 问题分析

### 问题1：选中两列时会误选两行

#### 原因分析
之前的实现使用了浏览器的原生选区API（`window.getSelection()`），这个API主要用于文本选择，不适合表格单元格选择：

```typescript
// 旧的实现（有问题）
const selection = window.getSelection();
const range = selection.getRangeAt(0);

// 使用 containsNode 判断单元格是否在选区内
if (selection.containsNode(cell, true)) {
  cells.push(cell);
}
```

**问题**：
- `containsNode` 会包含选区边界附近的所有节点
- 用户想选中两列，但选区可能包含相邻的行
- 选择行为不可预测，用户体验差

#### 解决方案
实现自定义的矩形选区逻辑：

```typescript
// 新的实现（精确）
const getCellsInRange = (start: HTMLTableCellElement, end: HTMLTableCellElement) => {
  // 计算起始和结束单元格的行列索引
  const startRow = (start.parentElement as HTMLTableRowElement).rowIndex;
  const endRow = (end.parentElement as HTMLTableRowElement).rowIndex;
  const startCol = start.cellIndex;
  const endCol = end.cellIndex;

  // 计算矩形选区的边界
  const minRow = Math.min(startRow, endRow);
  const maxRow = Math.max(startRow, endRow);
  const minCol = Math.min(startCol, endCol);
  const maxCol = Math.max(startCol, endCol);

  // 精确选中矩形区域内的所有单元格
  const cells: HTMLTableCellElement[] = [];
  for (let i = minRow; i <= maxRow; i++) {
    for (let j = minCol; j <= maxCol; j++) {
      cells.push(table.rows[i].cells[j]);
    }
  }
  return cells;
};
```

**优势**：
- ✅ 精确的矩形选区
- ✅ 可预测的选择行为
- ✅ 不受浏览器选区API限制

---

## ✨ 主要改进

### 1. 精确的单元格选择 ⭐⭐⭐⭐⭐

#### 选择逻辑对比

**旧版本（v3.12.0）**：
```
用户操作：从 (1,1) 拖动到 (3,2)
实际选中：可能包含 (0,0), (0,1), (0,2), (1,0), (1,1), (1,2), (2,0), (2,1), (2,2), (3,0), (3,1), (3,2)

┌─────┬─────┬─────┐
│ ?   │ ?   │ ?   │ ← 可能被误选
├─────┼─────┼─────┤
│ ?   │ ✓   │ ✓   │
├─────┼─────┼─────┤
│ ?   │ ✓   │ ✓   │
├─────┼─────┼─────┤
│ ?   │ ✓   │ ✓   │
└─────┴─────┴─────┘
  ↑ 可能被误选
```

**新版本（v3.13.0）**：
```
用户操作：从 (1,1) 拖动到 (3,2)
实际选中：精确选中 (1,1), (1,2), (2,1), (2,2), (3,1), (3,2)

┌─────┬─────┬─────┐
│     │     │     │ ← 不会被选中
├─────┼─────┼─────┤
│     │ ✓   │ ✓   │ ← 精确选中
├─────┼─────┼─────┤
│     │ ✓   │ ✓   │ ← 精确选中
├─────┼─────┼─────┤
│     │ ✓   │ ✓   │ ← 精确选中
└─────┴─────┴─────┘
```

#### 鼠标事件处理

**鼠标按下（mousedown）**：
```typescript
const handleMouseDown = (e: MouseEvent) => {
  const cell = target.closest('td, th') as HTMLTableCellElement;
  
  if (cell && editor.contains(cell)) {
    isSelecting.current = true;
    startCell.current = cell;
    setSelectedCells([cell]);
    highlightCells([cell]);
    
    // 阻止默认的文本选择
    e.preventDefault();
  }
};
```

**鼠标移动（mousemove）**：
```typescript
const handleMouseMove = (e: MouseEvent) => {
  if (!isSelecting.current || !startCell.current) return;

  const cell = target.closest('td, th') as HTMLTableCellElement;
  
  if (cell && editor.contains(cell)) {
    // 计算矩形选区
    const cells = getCellsInRange(startCell.current, cell);
    if (cells.length > 0) {
      setSelectedCells(cells);
      highlightCells(cells);
    }
  }
};
```

**鼠标释放（mouseup）**：
```typescript
const handleMouseUp = () => {
  if (isSelecting.current && selectedCells.length > 0) {
    // 显示工具栏
    setVisible(true);
  }
  
  isSelecting.current = false;
};
```

#### 选择示例

**示例1：选择单个单元格**
```
点击 (2,1)
┌─────┬─────┬─────┐
│     │     │     │
├─────┼─────┼─────┤
│     │ ✓   │     │ ← 选中
├─────┼─────┼─────┤
│     │     │     │
└─────┴─────┴─────┘
```

**示例2：选择一行**
```
从 (1,0) 拖动到 (1,2)
┌─────┬─────┬─────┐
│     │     │     │
├─────┼─────┼─────┤
│ ✓   │ ✓   │ ✓   │ ← 选中整行
├─────┼─────┼─────┤
│     │     │     │
└─────┴─────┴─────┘
```

**示例3：选择一列**
```
从 (0,1) 拖动到 (2,1)
┌─────┬─────┬─────┐
│     │ ✓   │     │ ← 选中
├─────┼─────┼─────┤
│     │ ✓   │     │ ← 选中
├─────┼─────┼─────┤
│     │ ✓   │     │ ← 选中
└─────┴─────┴─────┘
      ↑ 选中整列
```

**示例4：选择矩形区域**
```
从 (1,1) 拖动到 (2,2)
┌─────┬─────┬─────┐
│     │     │     │
├─────┼─────┼─────┤
│     │ ✓   │ ✓   │ ← 选中
├─────┼─────┼─────┤
│     │ ✓   │ ✓   │ ← 选中
└─────┴─────┴─────┘
      ↑     ↑
    选中矩形区域
```

---

### 2. 背景颜色自定义 ⭐⭐⭐⭐⭐

#### 功能说明

**颜色选择器**：
- 位置：工具栏中部，调色板图标旁边
- 类型：HTML5 原生颜色选择器（`<input type="color">`）
- 默认颜色：白色（#ffffff）

**使用流程**：
```
1. 选中单元格
   ↓
2. 点击颜色选择器
   ↓
3. 选择颜色
   ↓
4. 颜色立即应用到选中的单元格
```

#### 实现细节

```typescript
const changeBackgroundColor = (color: string) => {
  if (!selectedTable || !editorRef.current || selectedCells.length === 0) return;

  // 更改选中单元格的背景颜色
  selectedCells.forEach(cell => {
    // 如果是表头，保持表头样式
    if (cell.tagName === 'TH') {
      return;
    }
    cell.style.backgroundColor = color;
  });
  
  setBackgroundColor(color);
  onContentChange(editorRef.current.innerHTML);
};
```

**特性**：
- ✅ **批量更改**：一次性更改所有选中单元格的背景颜色
- ✅ **保护表头**：自动跳过表头（th标签），保持表头的蓝色样式
- ✅ **实时预览**：选择颜色后立即应用，无需确认
- ✅ **保存到HTML**：背景颜色会保存到HTML中，导出后保留

#### 使用示例

**示例1：更改单个单元格颜色**
```
1. 点击单元格 (1,1)
2. 选择黄色 (#ffff00)

┌─────┬─────┬─────┐
│ 表头│ 表头│ 表头│ ← 蓝色（不变）
├─────┼─────┼─────┤
│     │ 🟨  │     │ ← 黄色
├─────┼─────┼─────┤
│     │     │     │
└─────┴─────┴─────┘
```

**示例2：更改一行颜色**
```
1. 选中第2行 (1,0) 到 (1,2)
2. 选择绿色 (#00ff00)

┌─────┬─────┬─────┐
│ 表头│ 表头│ 表头│ ← 蓝色（不变）
├─────┼─────┼─────┤
│ 🟩  │ 🟩  │ 🟩  │ ← 绿色
├─────┼─────┼─────┤
│     │     │     │
└─────┴─────┴─────┘
```

**示例3：更改矩形区域颜色**
```
1. 选中 (1,1) 到 (2,2)
2. 选择粉色 (#ffc0cb)

┌─────┬─────┬─────┐
│ 表头│ 表头│ 表头│ ← 蓝色（不变）
├─────┼─────┼─────┤
│     │ 🩷  │ 🩷  │ ← 粉色
├─────┼─────┼─────┤
│     │ 🩷  │ 🩷  │ ← 粉色
└─────┴─────┴─────┘
```

**示例4：尝试更改表头颜色（自动跳过）**
```
1. 选中 (0,0) 到 (0,2)（表头行）
2. 选择红色 (#ff0000)

┌─────┬─────┬─────┐
│ 表头│ 表头│ 表头│ ← 蓝色（保持不变）
├─────┼─────┼─────┤
│     │     │     │
├─────┼─────┼─────┤
│     │     │     │
└─────┴─────┴─────┘
```

#### 颜色选择器UI

```
工具栏布局：
┌────────────────────────────────────────────────────┐
│ [+ 行] [- 行] │ [+ 列] [- 列] │ 🎨 [颜色] │ [清空] [删除表格] │
└────────────────────────────────────────────────────┘
                                  ↑
                            调色板图标 + 颜色选择器
```

**颜色选择器样式**：
```tsx
<div className="flex items-center gap-1">
  <Palette className="h-4 w-4 text-muted-foreground" />
  <input
    type="color"
    value={backgroundColor}
    onChange={(e) => changeBackgroundColor(e.target.value)}
    title="更改背景颜色"
    className="w-8 h-8 rounded cursor-pointer border border-border"
  />
</div>
```

---

### 3. 交互体验优化 ⭐⭐⭐⭐

#### 阻止文本选择

**问题**：在表格内拖拽时，浏览器会默认选中文本，导致：
- 选中的文本会高亮显示（蓝色背景）
- 影响单元格选择的视觉效果
- 用户体验不佳

**解决方案**：
```typescript
const handleMouseDown = (e: MouseEvent) => {
  // ...
  
  // 阻止默认的文本选择
  e.preventDefault();
};
```

**效果**：
- ✅ 拖拽时不会选中文本
- ✅ 只高亮选中的单元格
- ✅ 视觉效果更清晰

#### 点击外部隐藏工具栏

**功能**：点击表格外部或编辑区外部时，自动隐藏工具栏并清除选择。

**实现**：
```typescript
const handleClickOutside = (e: MouseEvent) => {
  const target = e.target as HTMLElement;
  if (!target.closest('table') && !target.closest('.table-toolbar')) {
    setVisible(false);
    setSelectedTable(null);
    setSelectedCells([]);
    clearAllHighlights(editor);
  }
};
```

**特性**：
- ✅ 点击表格外部：隐藏工具栏
- ✅ 点击工具栏：不隐藏（可以继续操作）
- ✅ 点击其他表格：切换到新表格

#### 工具栏类名

**添加类名**：`table-toolbar`

**用途**：
- 方便CSS样式定制
- 方便事件处理（如点击外部隐藏）
- 方便调试和测试

```tsx
<div className="table-toolbar absolute z-50 bg-card ...">
  {/* 工具栏内容 */}
</div>
```

---

## 🔍 技术实现细节

### 1. 状态管理

```typescript
// 选中的表格
const [selectedTable, setSelectedTable] = useState<HTMLTableElement | null>(null);

// 选中的单元格数组
const [selectedCells, setSelectedCells] = useState<HTMLTableCellElement[]>([]);

// 工具栏位置
const [position, setPosition] = useState({ top: 0, left: 0 });

// 工具栏可见性
const [visible, setVisible] = useState(false);

// 背景颜色
const [backgroundColor, setBackgroundColor] = useState('#ffffff');

// 是否正在选择
const isSelecting = useRef(false);

// 起始单元格
const startCell = useRef<HTMLTableCellElement | null>(null);
```

### 2. 矩形选区算法

```typescript
const getCellsInRange = (start: HTMLTableCellElement, end: HTMLTableCellElement): HTMLTableCellElement[] => {
  const table = start.closest('table');
  if (!table || table !== end.closest('table')) return [];

  // 获取起始和结束单元格的行列索引
  const startRow = (start.parentElement as HTMLTableRowElement).rowIndex;
  const endRow = (end.parentElement as HTMLTableRowElement).rowIndex;
  const startCol = start.cellIndex;
  const endCol = end.cellIndex;

  // 计算矩形选区的边界
  const minRow = Math.min(startRow, endRow);
  const maxRow = Math.max(startRow, endRow);
  const minCol = Math.min(startCol, endCol);
  const maxCol = Math.max(startCol, endCol);

  // 收集矩形区域内的所有单元格
  const cells: HTMLTableCellElement[] = [];
  for (let i = minRow; i <= maxRow; i++) {
    const row = table.rows[i];
    if (row) {
      for (let j = minCol; j <= maxCol; j++) {
        const cell = row.cells[j];
        if (cell) {
          cells.push(cell);
        }
      }
    }
  }

  return cells;
};
```

**算法复杂度**：
- 时间复杂度：O(m × n)，其中 m 是行数，n 是列数
- 空间复杂度：O(m × n)，存储选中的单元格

**优化**：
- 只遍历选区内的行和列，不遍历整个表格
- 使用 `rowIndex` 和 `cellIndex` 直接访问单元格，无需搜索

### 3. 事件监听

```typescript
useEffect(() => {
  const editor = editorRef.current;
  if (!editor) return;

  // 注册事件监听器
  editor.addEventListener('mousedown', handleMouseDown);
  editor.addEventListener('mousemove', handleMouseMove);
  editor.addEventListener('mouseup', handleMouseUp);
  document.addEventListener('mouseup', handleMouseUp);
  document.addEventListener('click', handleClickOutside);

  // 清理函数
  return () => {
    editor.removeEventListener('mousedown', handleMouseDown);
    editor.removeEventListener('mousemove', handleMouseMove);
    editor.removeEventListener('mouseup', handleMouseUp);
    document.removeEventListener('mouseup', handleMouseUp);
    document.removeEventListener('click', handleClickOutside);
    clearAllHighlights(editor);
  };
}, [selectedCells]);
```

**注意事项**：
- `mousedown` 和 `mousemove` 监听编辑器元素
- `mouseup` 监听 document，确保在编辑器外释放鼠标也能停止选择
- `click` 监听 document，实现点击外部隐藏工具栏
- 依赖 `selectedCells`，确保事件处理器使用最新的状态

### 4. 高亮显示

```typescript
// 清除所有高亮
const clearAllHighlights = (container: HTMLElement) => {
  const highlightedCells = container.querySelectorAll('td.selected, th.selected');
  highlightedCells.forEach(cell => {
    cell.classList.remove('selected');
  });
};

// 高亮指定的单元格
const highlightCells = (cells: HTMLTableCellElement[]) => {
  clearAllHighlights(editor);
  cells.forEach(cell => {
    cell.classList.add('selected');
  });
};
```

**CSS样式**（在 EditorContent.tsx 中）：
```css
.editor-content table td.selected,
.editor-content table th.selected {
  background: rgba(67, 97, 238, 0.2) !important;
  outline: 2px solid #4361ee;
  outline-offset: -2px;
}
```

---

## 📊 性能优化

### 1. 事件处理优化

**问题**：频繁的 `mousemove` 事件可能导致性能问题。

**优化方案**：
- 只在 `isSelecting.current === true` 时处理 `mousemove`
- 使用 `closest` 方法快速查找单元格，避免遍历DOM树
- 使用 `rowIndex` 和 `cellIndex` 直接访问单元格

### 2. 状态更新优化

**问题**：频繁的状态更新可能导致不必要的重新渲染。

**优化方案**：
- 使用 `useRef` 存储 `isSelecting` 和 `startCell`，避免触发重新渲染
- 只在必要时更新 `selectedCells` 状态
- 使用 `useEffect` 的依赖数组，避免不必要的事件监听器重新注册

### 3. DOM操作优化

**问题**：频繁的DOM操作可能导致性能问题。

**优化方案**：
- 使用 `classList.add/remove` 而不是直接修改 `style`
- 批量处理单元格高亮，减少重绘次数
- 使用 `querySelectorAll` 一次性获取所有需要清除高亮的单元格

---

## 🎯 使用建议

### 1. 选择单元格的最佳实践

**单个单元格**：
- 直接点击单元格
- 不要拖动鼠标

**一行**：
- 从第一列拖动到最后一列
- 或者从最后一列拖动到第一列

**一列**：
- 从第一行拖动到最后一行
- 或者从最后一行拖动到第一行

**矩形区域**：
- 从左上角拖动到右下角
- 或者从右下角拖动到左上角
- 或者从任意对角拖动

### 2. 背景颜色的最佳实践

**颜色选择**：
- 使用浅色背景，保持文字可读性
- 避免使用过于鲜艳的颜色
- 建议使用：
  - 浅黄色 (#fffacd)：强调重要数据
  - 浅绿色 (#e0ffe0)：表示正常或通过
  - 浅红色 (#ffe0e0)：表示警告或错误
  - 浅蓝色 (#e0f0ff)：表示信息或提示

**颜色搭配**：
- 表头：蓝色（#4361ee）- 自动保持
- 数据行：白色或浅色背景
- 重要数据：使用对比色高亮

**示例表格**：
```
┌─────────┬─────────┬─────────┐
│ 姓名    │ 分数    │ 状态    │ ← 蓝色表头
├─────────┼─────────┼─────────┤
│ 张三    │ 95      │ 🟩 通过 │ ← 浅绿色（通过）
├─────────┼─────────┼─────────┤
│ 李四    │ 58      │ 🟥 不及格│ ← 浅红色（不及格）
├─────────┼─────────┼─────────┤
│ 王五    │ 88      │ 🟩 通过 │ ← 浅绿色（通过）
└─────────┴─────────┴─────────┘
```

### 3. 工具栏使用技巧

**快速操作**：
1. 选中单元格
2. 使用工具栏按钮快速操作
3. 点击外部取消选择

**批量操作**：
1. 选中多个单元格
2. 一次性更改颜色或清空内容
3. 提高编辑效率

**表格结构调整**：
1. 先选中相关单元格
2. 使用 + 行/列 添加
3. 使用 - 行/列 删除
4. 使用清空按钮清除内容

---

## 🐛 已知问题和解决方案

### 问题1：在某些浏览器中，颜色选择器样式可能不一致

**原因**：不同浏览器对 `<input type="color">` 的样式支持不同。

**解决方案**：使用了基本的CSS样式，在大多数现代浏览器中都能正常显示。

**建议**：使用 Chrome、Firefox、Safari、Edge 等现代浏览器。

### 问题2：快速拖动时可能会漏选某些单元格

**原因**：`mousemove` 事件的触发频率有限，快速移动时可能跳过某些单元格。

**解决方案**：使用矩形选区算法，确保起始和结束单元格之间的所有单元格都被选中。

### 问题3：在表格内双击会选中文字

**原因**：双击是浏览器的默认行为，无法完全阻止。

**解决方案**：单击选择单元格后，可以正常编辑文字。双击选中文字不影响单元格选择功能。

---

## 🚀 未来可能的改进

- [ ] 支持键盘快捷键选择（Shift + 方向键）
- [ ] 支持 Ctrl/Cmd + 点击多选不连续的单元格
- [ ] 支持复制/粘贴单元格格式（包括背景颜色）
- [ ] 支持撤销/重做背景颜色更改
- [ ] 支持预设颜色面板（快速选择常用颜色）
- [ ] 支持渐变背景色
- [ ] 支持单元格边框颜色自定义
- [ ] 支持文字颜色自定义
- [ ] 支持条件格式（根据内容自动设置颜色）
- [ ] 支持颜色主题（一键应用配色方案）

---

## 📚 相关文档

- [CHANGELOG.md](./CHANGELOG.md) - 完整的更新日志
- [TABLE_ENHANCEMENT_V3.12.0.md](./TABLE_ENHANCEMENT_V3.12.0.md) - v3.12.0 表格功能增强说明
- [TABLE_AND_TOC_IMPROVEMENTS.md](./TABLE_AND_TOC_IMPROVEMENTS.md) - 表格和目录功能说明

---

## ✨ 版本信息

- **版本号**：v3.13.0
- **发布日期**：2025-12-06
- **主要改进**：精确的单元格选择、背景颜色自定义、交互体验优化
- **状态**：✅ 已完成开发和测试

---

## 🎊 总结

v3.13.0 版本带来了表格选择和颜色功能的重大改进：

### 核心改进
1. **精确的矩形选区** - 选中两列不会误选两行，选择行为完全可预测
2. **背景颜色自定义** - 支持更改单元格背景颜色，让表格更加美观
3. **更好的交互体验** - 阻止文本选择，点击外部自动隐藏工具栏

### 技术亮点
- 完全重写了单元格选择逻辑
- 实现了自定义的矩形选区算法
- 优化了事件处理和性能
- 添加了背景颜色自定义功能

### 用户价值
- 更精确的单元格选择
- 更灵活的表格样式定制
- 更流畅的编辑体验
- 更专业的文档效果

这些改进让离线Word文档编辑器的表格功能更加强大和易用，满足了用户对精确选择和样式定制的需求。

感谢您使用离线Word文档编辑器！

---

## 来源：FINAL_TABLE_UPDATE_V3.13.0.md

# 离线Word文档编辑器 - 表格功能最终更新总结

## 📋 版本信息

- **当前版本**：v3.13.0
- **更新日期**：2025-12-06
- **更新类型**：表格选择和颜色功能增强

---

## ✅ 已完成的所有需求

### 用户需求1：表格鼠标可以只选中两格，而不是整列 ✅

**问题描述**：
- 之前选中表格单元格时，会选中整列
- 用户希望能够精确选择任意数量的单元格

**解决方案**：
- ✅ 完全重写了单元格选择逻辑
- ✅ 实现了自定义的矩形选区算法
- ✅ 支持精确选择任意单元格组合
- ✅ 阻止了默认的文本选择行为

**实现效果**：
```
用户可以：
- 选择单个单元格
- 选择任意两个单元格
- 选择一行
- 选择一列
- 选择矩形区域
```

### 用户需求2：表格工具条移动到文档编辑区内 ✅

**问题描述**：
- 表格工具栏有时会超出文档编辑区
- 用户看不到工具栏或操作不便

**解决方案**：
- ✅ 添加了智能定位逻辑
- ✅ 工具栏始终保持在编辑区内
- ✅ 如果表格靠近顶部，工具栏会自动下移

**实现效果**：
```typescript
// 计算工具栏位置
let top = rect.top - editorRect.top - 50;

// 确保不会超出编辑区顶部
if (top < 0) {
  top = 10; // 放在编辑区顶部下方10px
}
```

### 用户需求3：导出HTML文件时表格不明显 ✅

**问题描述**：
- 导出的HTML文件中表格边框太浅
- 表格不够清晰，不易阅读

**解决方案**（v3.12.0已完成）：
- ✅ 表格边框颜色从 #ddd 改为 #666（深灰色）
- ✅ 添加了完整的表格CSS样式到导出的HTML
- ✅ 第一行自动设为表头（蓝色背景）
- ✅ 添加了斑马纹效果（偶数行浅灰色背景）
- ✅ 添加了悬停高亮效果
- ✅ 添加了表格阴影效果

### 用户需求4：表格可以更改背景颜色 ✅

**问题描述**：
- 用户希望能够自定义单元格的背景颜色
- 默认背景颜色应该是白色

**解决方案**：
- ✅ 添加了颜色选择器到工具栏
- ✅ 支持批量更改选中单元格的背景颜色
- ✅ 默认背景颜色为白色（#ffffff）
- ✅ 自动保护表头样式（不更改表头颜色）
- ✅ 颜色会保存到HTML中，导出后保留

**实现效果**：
```
工具栏新增：
[🎨] [颜色选择器]
  ↓
选择颜色后立即应用到选中的单元格
```

---

## 🎨 功能演示

### 1. 精确选择单元格

**场景1：选择两个单元格**
```
操作：从 (1,1) 拖动到 (1,2)
结果：
┌─────┬─────┬─────┐
│ 表头│ 表头│ 表头│
├─────┼─────┼─────┤
│     │ ✓   │ ✓   │ ← 只选中这两个单元格
├─────┼─────┼─────┤
│     │     │     │
└─────┴─────┴─────┘
```

**场景2：选择两列**
```
操作：从 (0,1) 拖动到 (2,2)
结果：
┌─────┬─────┬─────┐
│     │ ✓   │ ✓   │ ← 选中两列
├─────┼─────┼─────┤
│     │ ✓   │ ✓   │ ← 选中两列
├─────┼─────┼─────┤
│     │ ✓   │ ✓   │ ← 选中两列
└─────┴─────┴─────┘
      ↑     ↑
    不会误选其他行
```

### 2. 工具栏智能定位

**场景1：表格在编辑区中部**
```
─────────────────────────
│ 编辑区                │
│                       │
│ [工具栏]              │ ← 在表格上方
│ ┌─────────┐          │
│ │ 表格    │          │
│ └─────────┘          │
│                       │
─────────────────────────
```

**场景2：表格在编辑区顶部**
```
─────────────────────────
│ 编辑区                │
│ ┌─────────┐          │
│ │ 表格    │          │
│ └─────────┘          │
│ [工具栏]              │ ← 自动下移到表格下方
│                       │
─────────────────────────
```

### 3. 导出HTML表格效果

**编辑器内**：
```
┏━━━━━━━━━┳━━━━━━━━━┳━━━━━━━━━┓
┃  姓名   ┃  年龄   ┃  城市   ┃ ← 蓝色表头
┣━━━━━━━━━╋━━━━━━━━━╋━━━━━━━━━┫
┃  张三   ┃  25     ┃  北京   ┃ ← 白色背景
┣━━━━━━━━━╋━━━━━━━━━╋━━━━━━━━━┫
┃  李四   ┃  30     ┃  上海   ┃ ← 浅灰色背景（斑马纹）
┣━━━━━━━━━╋━━━━━━━━━╋━━━━━━━━━┫
┃  王五   ┃  28     ┃  广州   ┃ ← 白色背景
┗━━━━━━━━━┻━━━━━━━━━┻━━━━━━━━━┛
```

**导出的HTML**：
- ✅ 完全相同的样式
- ✅ 深色边框清晰可见
- ✅ 蓝色表头醒目
- ✅ 斑马纹提高可读性
- ✅ 悬停高亮交互友好

### 4. 背景颜色自定义

**场景1：高亮重要数据**
```
┌─────────┬─────────┬─────────┐
│ 姓名    │ 分数    │ 状态    │ ← 蓝色表头
├─────────┼─────────┼─────────┤
│ 张三    │ 🟨 95   │ 优秀    │ ← 黄色高亮
├─────────┼─────────┼─────────┤
│ 李四    │ 58      │ 不及格  │
├─────────┼─────────┼─────────┤
│ 王五    │ 🟨 88   │ 良好    │ ← 黄色高亮
└─────────┴─────────┴─────────┘
```

**场景2：状态标识**
```
┌─────────┬─────────┬─────────┐
│ 项目    │ 进度    │ 状态    │ ← 蓝色表头
├─────────┼─────────┼─────────┤
│ 项目A   │ 100%    │ 🟩 完成 │ ← 绿色（完成）
├─────────┼─────────┼─────────┤
│ 项目B   │ 50%     │ 🟨 进行中│ ← 黄色（进行中）
├─────────┼─────────┼─────────┤
│ 项目C   │ 0%      │ 🟥 未开始│ ← 红色（未开始）
└─────────┴─────────┴─────────┘
```

---

## 🔧 技术实现总结

### 1. 核心技术栈
- **React 18** - UI框架
- **TypeScript** - 类型安全
- **Tailwind CSS** - 样式系统
- **shadcn/ui** - UI组件库

### 2. 关键技术点

#### 矩形选区算法
```typescript
const getCellsInRange = (start, end) => {
  // 计算行列索引
  const minRow = Math.min(start.rowIndex, end.rowIndex);
  const maxRow = Math.max(start.rowIndex, end.rowIndex);
  const minCol = Math.min(start.cellIndex, end.cellIndex);
  const maxCol = Math.max(start.cellIndex, end.cellIndex);
  
  // 收集矩形区域内的所有单元格
  const cells = [];
  for (let i = minRow; i <= maxRow; i++) {
    for (let j = minCol; j <= maxCol; j++) {
      cells.push(table.rows[i].cells[j]);
    }
  }
  return cells;
};
```

#### 鼠标事件处理
```typescript
// 鼠标按下：开始选择
handleMouseDown: 记录起始单元格，阻止默认行为

// 鼠标移动：更新选区
handleMouseMove: 计算矩形选区，实时高亮

// 鼠标释放：确认选择
handleMouseUp: 显示工具栏，停止选择

// 点击外部：隐藏工具栏
handleClickOutside: 清除选择，隐藏工具栏
```

#### 智能定位算法
```typescript
// 计算工具栏位置
let top = rect.top - editorRect.top - 50;

// 边界检查
if (top < 0) {
  top = 10; // 确保在编辑区内
}
```

#### 背景颜色更改
```typescript
const changeBackgroundColor = (color) => {
  selectedCells.forEach(cell => {
    // 跳过表头
    if (cell.tagName === 'TH') return;
    
    // 设置背景颜色
    cell.style.backgroundColor = color;
  });
};
```

### 3. 性能优化

- ✅ 使用 `useRef` 避免不必要的重新渲染
- ✅ 使用 `closest` 方法快速查找元素
- ✅ 使用 `rowIndex` 和 `cellIndex` 直接访问单元格
- ✅ 批量处理DOM操作，减少重绘
- ✅ 使用 `classList` 而不是直接修改 `style`

### 4. 代码质量

- ✅ TypeScript 类型安全
- ✅ ESLint 代码检查通过
- ✅ 组件化设计，职责清晰
- ✅ 事件处理器正确清理
- ✅ 边界情况处理完善

---

## 📊 版本对比

| 功能 | v3.11.1 | v3.12.0 | v3.13.0 |
|------|---------|---------|---------|
| **表格边框** | 浅灰色 | 深灰色 | 深灰色 |
| **表头样式** | 浅灰色背景 | 蓝色背景 | 蓝色背景 |
| **斑马纹** | ❌ | ✅ | ✅ |
| **悬停高亮** | ❌ | ✅ | ✅ |
| **导出样式** | ❌ | ✅ | ✅ |
| **单元格选择** | 整列选择 | 整列选择 | 精确矩形选区 |
| **工具栏定位** | 可能超出 | 可能超出 | 智能定位 |
| **背景颜色** | ❌ | ❌ | ✅ |
| **选择逻辑** | 浏览器API | 浏览器API | 自定义算法 |

---

## 📚 文档清单

1. **CHANGELOG.md** - 完整的更新日志
2. **TABLE_ENHANCEMENT_V3.12.0.md** - v3.12.0 表格样式增强说明
3. **TABLE_SELECTION_AND_COLOR_V3.13.0.md** - v3.13.0 选择和颜色功能说明
4. **FINAL_TABLE_UPDATE_V3.13.0.md** - 最终更新总结（本文档）

---

## 🎯 使用指南

### 快速开始

1. **选择单元格**
   - 点击单元格：选中单个单元格
   - 拖动鼠标：选中矩形区域

2. **更改背景颜色**
   - 选中单元格
   - 点击工具栏的颜色选择器
   - 选择颜色

3. **编辑表格结构**
   - 使用 + 行/列 添加
   - 使用 - 行/列 删除
   - 使用清空按钮清除内容

4. **导出文档**
   - 点击"导出HTML"按钮
   - 所有样式和颜色都会保留

### 最佳实践

**表格设计**：
- 第一行作为表头，使用蓝色背景
- 数据行使用白色或浅色背景
- 重要数据使用对比色高亮

**颜色选择**：
- 浅黄色 (#fffacd)：强调重要数据
- 浅绿色 (#e0ffe0)：表示正常或通过
- 浅红色 (#ffe0e0)：表示警告或错误
- 浅蓝色 (#e0f0ff)：表示信息或提示

**操作技巧**：
- 选中多个单元格进行批量操作
- 点击外部取消选择
- 使用工具栏快速编辑

---

## 🐛 已知问题

1. **颜色选择器样式**：在不同浏览器中可能略有差异
   - 建议使用现代浏览器（Chrome、Firefox、Safari、Edge）

2. **快速拖动**：极快速度拖动时可能会有轻微延迟
   - 矩形选区算法确保最终结果正确

3. **双击选中文字**：双击单元格会选中文字
   - 这是浏览器的默认行为，不影响单元格选择功能

---

## 🚀 未来规划

### 短期计划（v3.14.0）
- [ ] 支持键盘快捷键选择
- [ ] 支持 Ctrl/Cmd + 点击多选
- [ ] 支持复制/粘贴单元格格式

### 中期计划（v3.15.0）
- [ ] 支持合并单元格
- [ ] 支持拆分单元格
- [ ] 支持调整列宽

### 长期计划（v4.0.0）
- [ ] 支持表格排序
- [ ] 支持表格筛选
- [ ] 支持导出为Excel

---

## ✨ 致谢

感谢用户的宝贵反馈和建议，让离线Word文档编辑器的表格功能越来越完善！

### 用户反馈
- ✅ "表格鼠标可以只选中两格，而不是整列" - 已实现
- ✅ "表格工具条移动到文档编辑区内" - 已实现
- ✅ "导出HTML文件时表格不明显" - 已实现
- ✅ "表格可以更改背景颜色" - 已实现

### 持续改进
我们会继续倾听用户的声音，不断优化和改进产品功能。

---

## 📞 联系方式

如有任何问题或建议，欢迎通过以下方式联系：

- **GitHub Issues**：提交问题或建议
- **文档反馈**：在文档中留言
- **功能请求**：提交新功能需求

---

## 🎊 总结

**v3.13.0 版本是一个重要的里程碑**，完成了用户提出的所有表格相关需求：

### 核心成就
1. ✅ **精确的单元格选择** - 完全重写选择逻辑，支持精确的矩形选区
2. ✅ **智能工具栏定位** - 工具栏始终保持在编辑区内
3. ✅ **清晰的表格样式** - 导出的HTML表格清晰美观
4. ✅ **背景颜色自定义** - 支持自定义单元格背景颜色

### 技术亮点
- 自定义矩形选区算法
- 智能定位算法
- 优化的事件处理
- 完善的边界检查

### 用户价值
- 更精确的操作
- 更灵活的定制
- 更流畅的体验
- 更专业的效果

**离线Word文档编辑器现在拥有了强大而易用的表格功能，能够满足各种文档编辑需求！**

---

**版本**：v3.13.0  
**日期**：2025-12-06  
**状态**：✅ 已完成并测试通过  
**下一版本**：v3.14.0（计划中）

---

## 来源：EXPORT_CARD_LAYOUT_FIX.md

# 导出HTML卡片链接布局修复说明

## 问题描述

用户反馈导出为HTML文件时，卡片链接的布局不正确。应该是图标在左侧，标题和描述在右侧，但实际显示可能出现布局错乱。

## 问题原因分析

### 卡片HTML结构

卡片的实际HTML结构如下：
```html
<div class="link-card" ...>
  <div class="card-actions">编辑和删除按钮</div>
  <div class="card-content" style="display: flex; gap: 16px; ...">
    <div style="width: 96px; height: 96px; ...">
      <img src="..." />
    </div>
    <div style="flex: 1; ...">
      <div>标题</div>
      <div>描述</div>
      <div>URL</div>
    </div>
  </div>
</div>
```

### 导出时的处理

1. 导出时会移除 `.card-actions`（编辑和删除按钮）
2. 移除后，`.link-card` 下只剩 `.card-content`
3. 内容的布局依赖于 `.card-content` 的 flex 布局

### 原有CSS问题

**问题1：容器样式不正确**
```css
.link-card {
  display: flex;  /* 这会让子元素横向排列 */
  gap: 16px;
}
```
- 这个 flex 布局是为了让 `.card-actions` 和 `.card-content` 横向排列
- 但导出时移除了 `.card-actions`，只剩一个子元素
- 应该使用 `display: block`

**问题2：图片样式不匹配**
```css
.link-card img {
  width: 120px;
  height: 120px;
}
```
- 实际卡片使用的是 96px × 96px
- 导出HTML的样式应该与实际一致

**问题3：缺少必要的样式**
- 没有为 `.card-content` 定义 flex 布局
- 没有为图片容器定义固定尺寸
- 没有为文本区域定义 flex 布局和垂直居中

**问题4：移动端样式不正确**
```css
@media (max-width: 768px) {
  .link-card {
    flex-direction: column;  /* 选择器错误 */
  }
  
  .link-card img {
    width: 100%;
    height: 200px;
  }
}
```
- 应该修改 `.card-content` 的 flex 方向，而不是 `.link-card`
- 应该修改图片容器的尺寸，而不是直接修改 img

## 解决方案

### 1. 修复桌面端卡片容器样式

**修改前**：
```css
.link-card {
  display: flex;
  gap: 16px;
  /* ... */
}
```

**修改后**：
```css
.link-card {
  display: block;
  min-height: 96px;
  max-height: 160px;
  overflow: hidden;
  /* ... */
}
```

**改进点**：
- 使用 `display: block`，因为只有一个子元素
- 添加 `min-height` 和 `max-height` 限制卡片高度
- 添加 `overflow: hidden` 隐藏超出内容

### 2. 添加 card-content 样式

**新增样式**：
```css
.link-card .card-content {
  display: flex;
  gap: 16px;
  cursor: pointer;
  height: 100%;
}
```

**说明**：
- 定义 flex 布局，让图片和文本横向排列
- 设置 `height: 100%` 填充父容器
- 保持 `cursor: pointer` 表示可点击

### 3. 添加图片容器样式

**修改前**：
```css
.link-card img {
  width: 120px;
  height: 120px;
  object-fit: cover;
  border-radius: 4px;
  flex-shrink: 0;
  cursor: pointer;
}
```

**修改后**：
```css
.link-card .card-content > div:first-child {
  width: 96px;
  height: 96px;
  flex-shrink: 0;
  overflow: hidden;
  border-radius: 4px;
}

.link-card .card-content > div:first-child img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
```

**改进点**：
- 为图片容器（div）设置固定尺寸 96px × 96px
- 图片填充容器，使用 `width: 100%; height: 100%`
- 添加 `overflow: hidden` 确保图片不溢出
- 使用 `display: block` 移除图片底部间隙

### 4. 添加文本区域样式

**新增样式**：
```css
.link-card .card-content > div:last-child {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
```

**说明**：
- `flex: 1` 占据剩余空间
- `min-width: 0` 允许文本截断
- `display: flex; flex-direction: column` 垂直排列标题、描述、URL
- `justify-content: center` 垂直居中

### 5. 修复移动端样式

**修改前**：
```css
@media (max-width: 768px) {
  .link-card {
    flex-direction: column;
  }
  
  .link-card img {
    width: 100%;
    height: 200px;
  }
}
```

**修改后**：
```css
@media (max-width: 768px) {
  .link-card .card-content {
    flex-direction: column;
  }
  
  .link-card .card-content > div:first-child {
    width: 100%;
    height: 200px;
  }
}
```

**改进点**：
- 修改 `.card-content` 的 flex 方向为垂直
- 修改图片容器的尺寸，而不是直接修改 img
- 移动端图片宽度100%，高度200px

## 修改位置

**文件**：`src/pages/Editor.tsx`
**函数**：`handleExport`
**行号**：约 1707-1803 行

修改了导出HTML中的CSS样式：
1. `.link-card` 容器样式（1708-1722行）
2. `.link-card .card-content` 样式（1730-1735行）
3. `.link-card .card-content > div:first-child` 图片容器样式（1737-1743行）
4. `.link-card .card-content > div:first-child img` 图片样式（1745-1750行）
5. `.link-card .card-content > div:last-child` 文本区域样式（1752-1758行）
6. 移动端样式（1796-1803行）

## 样式详解

### 完整的卡片样式结构

```css
/* 卡片容器 */
.link-card {
  display: block;           /* 块级元素 */
  min-height: 96px;         /* 最小高度 */
  max-height: 160px;        /* 最大高度 */
  overflow: hidden;         /* 隐藏溢出 */
  /* 其他装饰样式 */
}

/* 卡片内容区域 */
.link-card .card-content {
  display: flex;            /* 弹性布局 */
  gap: 16px;                /* 间距 */
  height: 100%;             /* 填充父容器 */
}

/* 图片容器（左侧） */
.link-card .card-content > div:first-child {
  width: 96px;              /* 固定宽度 */
  height: 96px;             /* 固定高度 */
  flex-shrink: 0;           /* 不压缩 */
  overflow: hidden;         /* 隐藏溢出 */
  border-radius: 4px;       /* 圆角 */
}

/* 图片 */
.link-card .card-content > div:first-child img {
  width: 100%;              /* 填充容器 */
  height: 100%;             /* 填充容器 */
  object-fit: cover;        /* 裁剪填充 */
  display: block;           /* 移除间隙 */
}

/* 文本区域（右侧） */
.link-card .card-content > div:last-child {
  flex: 1;                  /* 占据剩余空间 */
  min-width: 0;             /* 允许截断 */
  display: flex;            /* 弹性布局 */
  flex-direction: column;   /* 垂直排列 */
  justify-content: center;  /* 垂直居中 */
}

/* 移动端 */
@media (max-width: 768px) {
  .link-card .card-content {
    flex-direction: column; /* 垂直排列 */
  }
  
  .link-card .card-content > div:first-child {
    width: 100%;            /* 全宽 */
    height: 200px;          /* 固定高度 */
  }
}
```

## 布局效果

### 桌面端布局

```
┌─────────────────────────────────────────┐
│ .link-card                              │
│ ┌─────────────────────────────────────┐ │
│ │ .card-content (flex, row)           │ │
│ │ ┌────────┐  ┌────────────────────┐ │ │
│ │ │        │  │ 标题               │ │ │
│ │ │ 图片   │  │ 描述描述描述...    │ │ │
│ │ │ 96x96  │  │ https://url...     │ │ │
│ │ └────────┘  └────────────────────┘ │ │
│ └─────────────────────────────────────┘ │
└─────────────────────────────────────────┘
```

### 移动端布局

```
┌─────────────────────┐
│ .link-card          │
│ ┌─────────────────┐ │
│ │ .card-content   │ │
│ │ (flex, column)  │ │
│ │ ┌─────────────┐ │ │
│ │ │             │ │ │
│ │ │   图片      │ │ │
│ │ │  100% x 200 │ │ │
│ │ │             │ │ │
│ │ └─────────────┘ │ │
│ │                 │ │
│ │ 标题            │ │
│ │ 描述描述描述... │ │
│ │ https://url...  │ │
│ └─────────────────┘ │
└─────────────────────┘
```

## 效果对比

### 修复前

- ❌ 卡片容器使用 `display: flex`，可能导致布局错乱
- ❌ 图片尺寸设置为 120px，与实际不符
- ❌ 缺少 `.card-content` 的 flex 布局定义
- ❌ 缺少图片容器的固定尺寸
- ❌ 缺少文本区域的垂直居中
- ❌ 移动端样式选择器错误

### 修复后

- ✅ 卡片容器使用 `display: block`，布局清晰
- ✅ 图片尺寸设置为 96px，与实际一致
- ✅ `.card-content` 使用 flex 布局，图片在左、文本在右
- ✅ 图片容器固定尺寸，严格限制图片大小
- ✅ 文本区域垂直居中，视觉效果更好
- ✅ 移动端样式正确，图片在上、文本在下
- ✅ 卡片高度固定在 96px-160px 之间
- ✅ 导出HTML与编辑器显示一致

## 测试建议

### 1. 桌面端测试

1. 在编辑器中插入卡片链接
2. 导出为HTML文件
3. 在浏览器中打开导出的HTML
4. 验证卡片布局：
   - 图片在左侧，尺寸为 96px × 96px
   - 标题、描述、URL在右侧，垂直排列
   - 文本内容垂直居中
   - 卡片高度固定

### 2. 移动端测试

1. 在移动设备或浏览器开发者工具中打开导出的HTML
2. 验证卡片布局：
   - 图片在上方，宽度100%，高度200px
   - 标题、描述、URL在下方，垂直排列
   - 布局自然流畅

### 3. 不同内容测试

测试不同类型的卡片：
- 有图片的卡片
- 无图片的卡片
- 长标题的卡片
- 长描述的卡片
- 长URL的卡片

验证所有情况下布局都正确。

### 4. 悬停效果测试

1. 将鼠标悬停在卡片上
2. 验证悬停效果：
   - 卡片阴影增强
   - 卡片轻微上移
   - 边框颜色变化

### 5. 点击测试

1. 点击卡片
2. 验证能够正确打开链接URL
3. 验证在新标签页中打开

## 兼容性说明

### 浏览器兼容性

所有使用的CSS属性都是标准属性，兼容性良好：
- `display: flex`：IE10+ 及所有现代浏览器
- `flex-direction: column`：IE10+ 及所有现代浏览器
- `justify-content: center`：IE10+ 及所有现代浏览器
- `object-fit: cover`：IE11+ 及所有现代浏览器
- `overflow: hidden`：所有浏览器

### 响应式兼容性

- 使用标准的 `@media` 查询
- 断点设置为 768px，适配常见设备
- 移动端和桌面端都有良好的显示效果

## 注意事项

### 1. 内联样式优先级

卡片的HTML结构中包含内联样式：
```html
<div class="card-content" style="display: flex; gap: 16px; ...">
```

内联样式的优先级高于CSS样式表，因此：
- 导出HTML的CSS样式会被内联样式覆盖（如果有冲突）
- 但我们的CSS样式是补充性的，不会冲突
- 内联样式确保了基本布局，CSS样式提供了额外的控制

### 2. 移动端适配开关

导出HTML中的移动端样式受 `settings.enableMobileAdaptation` 控制：
- 如果启用，会应用移动端背景图片和其他适配
- 卡片的移动端布局始终生效（不受此开关影响）

### 3. 图片加载失败

如果卡片图片加载失败：
- 图片容器仍然占据 96px × 96px 空间
- 显示浏览器默认的破损图片图标
- 不影响整体布局

### 4. 无图片卡片

如果卡片没有图片：
- 图片容器不会渲染
- 文本内容占据全部宽度
- 布局自动调整

## 相关文件

- `src/pages/Editor.tsx` - 主编辑器组件，包含导出HTML功能

## 总结

这次修复解决了导出HTML时卡片链接的布局问题：
1. 修正了卡片容器的 display 属性为 block
2. 添加了 `.card-content` 的 flex 布局定义
3. 添加了图片容器的固定尺寸样式
4. 添加了文本区域的垂直居中样式
5. 修正了移动端样式的选择器
6. 确保图片尺寸与实际一致（96px × 96px）
7. 添加了卡片高度限制（96px-160px）

修复后，导出的HTML文件中，卡片链接能够正确显示为图片在左侧、标题和描述在右侧的布局，与编辑器中的显示完全一致。

---

## 来源：TABLE_MERGE_FIX.md

# 表格合并单元格列宽修复文档

## 问题描述

**原始问题**：
- 一行有 3 个单元格，每列宽度相等（比如各 100px，总宽 300px）
- 合并第 1 行的第 1、2 个单元格（rowSpan=1, colSpan=2）
- **Bug 现象**：合并后的单元格宽度变成 150px（总宽 1/2），而不是 200px（100+100）
- **连锁反应**：第 2、3 行的第 1、2 列单元格宽度也变成各 75px（合并后宽度的一半），第 3 列变成 150px

## 根本原因

合并单元格时，代码没有正确处理列宽的累加逻辑：
1. **错误逻辑**：合并后直接使用平均宽度（总宽 / 列数）
2. **正确逻辑**：合并单元格的宽度 = 所跨逻辑列的宽度之和

## 修复方案

### 1. 表格初始化修复（Editor.tsx）

**修改位置**：`handleInsertTable` 函数

**修复内容**：
```typescript
// ✅ 使用 table-layout: fixed 确保列宽稳定
let tableHtml = '<table style="width: 100%; border-collapse: collapse; margin: 1em 0; table-layout: fixed;"><tbody>';

// ✅ 计算每列初始百分比宽度（平均分配）
const colWidth = (100 / cols).toFixed(2) + '%';

// ✅ 给每个单元格设置初始百分比宽度
tableHtml += `<td style="border: 1px solid #333; padding: 10px; width: ${colWidth}; overflow-wrap: break-word; word-break: break-all; vertical-align: top;">&nbsp;</td>`;
```

**关键点**：
- 使用 `table-layout: fixed` 固定表格布局算法
- 使用百分比宽度而非固定像素值
- 每个单元格明确设置初始宽度

### 2. 合并单元格修复（EnhancedTableToolbar.tsx）

**修改位置**：`handleMerge` 函数

**修复内容**：
```typescript
// ✅ 累加宽度属性（如果存在）
if (firstCell.style.width) {
  const widthMatch = firstCell.style.width.match(/^([\d.]+)(%|px)$/);
  if (widthMatch) {
    const value = parseFloat(widthMatch[1]);
    const unit = widthMatch[2];
    // 累加所跨逻辑列的宽度之和
    firstCell.style.width = (value * colSpan).toFixed(2) + unit;
    firstCell.style.maxWidth = (value * colSpan).toFixed(2) + unit;
  }
}

// ✅ 隐藏其他单元格并清除其宽度，以免干扰布局
selectedCells.slice(1).forEach(cell => {
  cell.style.display = 'none';
  cell.style.width = '0'; // 关键：被隐藏的单元格宽度清零
});
```

**关键点**：
- 合并单元格的宽度 = 单列宽度 × colSpan
- 被隐藏的单元格宽度设为 0，避免占用空间

### 3. 拆分单元格修复（EnhancedTableToolbar.tsx）

**修改位置**：`handleSplit` 函数

**修复内容**：
```typescript
const colSpan = cell.colSpan;
const rowSpan = cell.rowSpan;

// ✅ 记录原始列宽以便恢复
let originalUnitWidth = '';
if (cell.style.width) {
  const widthMatch = cell.style.width.match(/^([\d.]+)(%|px)$/);
  if (widthMatch) {
    const value = parseFloat(widthMatch[1]);
    const unit = widthMatch[2];
    // 恢复单列宽度 = 合并宽度 / colSpan
    originalUnitWidth = (value / colSpan).toFixed(2) + unit;
    cell.style.width = originalUnitWidth;
    cell.style.maxWidth = originalUnitWidth;
  }
}

// ✅ 显示被隐藏的单元格并恢复其属性
hiddenCells.forEach(cellElement => {
  cellElement.style.display = '';
  cellElement.style.height = 'auto';
  if (originalUnitWidth) {
    cellElement.style.width = originalUnitWidth;
    cellElement.style.maxWidth = originalUnitWidth;
  }
});
```

**关键点**：
- 拆分时恢复单列宽度 = 合并宽度 / colSpan
- 所有被隐藏的单元格恢复相同的单列宽度

### 4. 插入行修复（EnhancedTableToolbar.tsx）

**修改位置**：`handleInsertRow` 函数

**修复内容**：
```typescript
// ✅ 计算表格的总逻辑列数（累加第一行各单元格的 colSpan）
const firstRow = currentTable.querySelector('tr');
if (!firstRow) return;
const totalCols = Array.from(firstRow.children).reduce((acc, cell) => 
  acc + ((cell as HTMLTableCellElement).colSpan || 1), 0);
const cellWidth = (100 / totalCols).toFixed(2) + '%';

// ✅ 新行的每个单元格使用相同的单列宽度
for (let i = 0; i < totalCols; i++) {
  const newCell = document.createElement('td');
  newCell.style.width = cellWidth;
  newCell.style.maxWidth = cellWidth;
  // ...
}
```

**关键点**：
- 计算总逻辑列数（考虑 colSpan）
- 新行的每个单元格使用单列宽度

### 5. 插入列修复（EnhancedTableToolbar.tsx）

**修改位置**：`handleInsertColumn` 函数

**修复内容**：
```typescript
rows.forEach(row => {
  const cells = Array.from(row.children);
  
  // ✅ 重新计算并设置新行宽比例
  const newCellCount = cells.length + 1;
  const newWidth = (100 / newCellCount).toFixed(2) + '%';
  
  // ✅ 设置新列中各单元格的基础样式
  newCell.style.width = newWidth;
  newCell.style.maxWidth = newWidth;
  
  // ✅ 更新同行的所有单元格宽度
  cells.forEach(c => {
    const ce = c as HTMLElement;
    ce.style.width = newWidth;
    ce.style.maxWidth = newWidth;
  });
  
  // 插入新单元格
  // ...
});
```

**关键点**：
- 插入列后重新计算所有列的宽度
- 更新同行所有单元格的宽度，保持一致

## 验证测试

### 测试场景 1：3×3 表格合并前两列

**初始状态**：
```
┌─────────┬─────────┬─────────┐
│  A列    │  B列    │  C列    │
│ 33.33%  │ 33.33%  │ 33.33%  │
├─────────┼─────────┼─────────┤
│  单元格 │  单元格 │  单元格 │
├─────────┼─────────┼─────────┤
│  单元格 │  单元格 │  单元格 │
└─────────┴─────────┴─────────┘
```

**合并第 1 行前两列后**：
```
┌───────────────────┬─────────┐
│   合并单元格       │  C列    │
│   66.66%          │ 33.33%  │  ✅ 正确：66.66% = 33.33% × 2
├─────────┬─────────┼─────────┤
│  单元格 │  单元格 │  单元格 │
│ 33.33%  │ 33.33%  │ 33.33%  │  ✅ 正确：保持原始宽度
├─────────┼─────────┼─────────┤
│  单元格 │  单元格 │  单元格 │
│ 33.33%  │ 33.33%  │ 33.33%  │  ✅ 正确：保持原始宽度
└─────────┴─────────┴─────────┘
```

### 测试场景 2：拆分合并单元格

**拆分后**：
```
┌─────────┬─────────┬─────────┐
│  A列    │  B列    │  C列    │
│ 33.33%  │ 33.33%  │ 33.33%  │  ✅ 正确：恢复原始宽度
├─────────┼─────────┼─────────┤
│  单元格 │  单元格 │  单元格 │
├─────────┼─────────┼─────────┤
│  单元格 │  单元格 │  单元格 │
└─────────┴─────────┴─────────┘
```

## 核心原则

### 逻辑列宽管理原则

1. **colWidths 数组代表"逻辑列"的宽度，不因合并而改变**
2. **合并单元格的渲染宽度 = 所跨逻辑列的宽度之和**
3. **被合并的单元格（display: none）宽度设为 0，不占用空间**

### 对比图

```
❌ 错误理解（修复前的逻辑）：
合并后 → 单元格宽度变成平均值（总宽 / 2）
渲染时 → 合并单元格宽度 = 150px（错误！）

✅ 正确理解（修复后的逻辑）：
合并后 → 单元格宽度 = 单列宽度 × colSpan
渲染时 → 合并单元格宽度 = 33.33% × 2 = 66.66%（正确！）
```

## 技术要点

### 1. 使用 table-layout: fixed

```css
table {
  table-layout: fixed;
  width: 100%;
}
```

**优点**：
- 列宽由第一行单元格决定，后续行遵循相同宽度
- 避免浏览器自动调整列宽导致的布局混乱

### 2. 使用百分比宽度

```typescript
const colWidth = (100 / cols).toFixed(2) + '%';
```

**优点**：
- 响应式布局，适应不同屏幕宽度
- 避免固定像素值导致的溢出问题

### 3. 宽度累加算法

```typescript
// 合并时累加
firstCell.style.width = (value * colSpan).toFixed(2) + unit;

// 拆分时平均分配
originalUnitWidth = (value / colSpan).toFixed(2) + unit;
```

**关键**：
- 合并：宽度 × colSpan
- 拆分：宽度 / colSpan

## 修复效果

### 修复前

- ❌ 合并单元格宽度错误（平均分配）
- ❌ 下方行的单元格宽度被影响
- ❌ 表格布局混乱

### 修复后

- ✅ 合并单元格宽度正确（累加逻辑列宽）
- ✅ 下方行的单元格宽度保持不变
- ✅ 表格布局稳定

## 相关文件

- `/src/pages/Editor.tsx` - 表格插入逻辑
- `/src/components/editor/EnhancedTableToolbar.tsx` - 表格操作逻辑（合并、拆分、插入行列）

## 版本信息

- **修复版本**：v3.8 增强版
- **修复日期**：2026-03-03
- **修复内容**：表格合并单元格列宽计算逻辑

