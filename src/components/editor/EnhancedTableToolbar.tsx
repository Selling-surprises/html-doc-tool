import { RefObject, useImperativeHandle, forwardRef, useReducer, useEffect, useRef } from 'react';
import { EditorContentRef } from './EditorContent';
import { useToast } from '@/hooks/use-toast';
import * as tableSelection from '@/utils/tableSelection';
import {
  insertRowsAt, insertColsAt, deleteRowsAt, deleteColsAt,
  mergeRect, splitCell, buildGrid, findCell, gridCols,
  setCellsBackground, setCellsTextColor, setCellsAlign, clearCellsContent,
} from '@/utils/tableOps';

interface EnhancedTableToolbarProps {
  editorRef: RefObject<EditorContentRef | null>;
  onContentChange: (content: string) => void;
}

export interface EnhancedTableToolbarRef {
  getSelectedCells: () => HTMLTableCellElement[];
  handleTableAction: (action: string, data?: any) => void;
}

/**
 * 增强表格工具栏（逻辑中枢）
 * 选中状态已统一收敛到 tableSelection（与 TableInteractionLayer 共享），
 * 行列操作全部走 span 感知的 tableOps。
 */
export const EnhancedTableToolbar = forwardRef<EnhancedTableToolbarRef, EnhancedTableToolbarProps>(
  ({ editorRef, onContentChange }, ref) => {
  const [, refresh] = useReducer((x: number) => x + 1, 0);
  const { toast } = useToast();

  // 选中变化时同步刷新（订阅在 effect 中注册，卸载时取消）
  const subscribeRef = useRef(useReducer);
  useEffect(() => {
    const unsub = tableSelection.subscribe(() => refresh());
    return () => { unsub(); };
  }, []);
  void subscribeRef;

  /** 操作后提交内容 */
  const commit = (keepSelection = false) => {
    const editor = editorRef.current?.getElement();
    if (editor) onContentChange(editor.innerHTML);
    if (!keepSelection) tableSelection.clearSelection();
  };

  /** 计算选中区域的逻辑矩形 */
  const selRectInfo = () => {
    const { cells, table } = tableSelection.getSelection();
    if (!table || !cells.length) return null;
    const grid = buildGrid(table);
    let r1 = Infinity, c1 = Infinity, r2 = -1, c2 = -1;
    cells.forEach(cell => {
      const pos = findCell(grid, cell);
      if (!pos) return;
      const rs = cell.rowSpan || 1, cs = cell.colSpan || 1;
      r1 = Math.min(r1, pos.row); c1 = Math.min(c1, pos.col);
      r2 = Math.max(r2, pos.row + rs - 1); c2 = Math.max(c2, pos.col + cs - 1);
    });
    if (r2 < 0) return null;
    return { table, grid, r1, c1, r2, c2, cols: gridCols(grid) };
  };

  // 处理表格操作（保留原有 action 协议，供 EditorToolbar / 右键菜单调用）
  const handleContextMenuAction = (action: string, data?: any) => {
    const { cells, table } = tableSelection.getSelection();
    if (!editorRef.current?.getElement() || (cells.length === 0 && action !== 'selectAll')) return;

    switch (action) {
      case 'selectAll':
        if (table) tableSelection.selectAll(table);
        else {
          // 无选中时选中最靠近光标的表格
          const editor = editorRef.current?.getElement();
          const t = editor?.querySelector('table') as HTMLTableElement | undefined;
          if (t) tableSelection.selectAll(t);
        }
        toast({ title: '已全选', description: '已选中表格的所有单元格' });
        break;
      case 'align':
        setCellsAlign(cells, data);
        toast({ title: '对齐已设置', description: `单元格已设置为${data}对齐` });
        commit(true);
        break;
      case 'insertRowAbove': {
        const info = selRectInfo();
        if (info) { insertRowsAt(info.table, info.r1, 1, true); toast({ title: '行已插入', description: '已在上方插入新行' }); }
        commit();
        break;
      }
      case 'insertRowBelow': {
        const info = selRectInfo();
        if (info) { insertRowsAt(info.table, info.r2, 1, false); toast({ title: '行已插入', description: '已在下方插入新行' }); }
        commit();
        break;
      }
      case 'insertColumnLeft': {
        const info = selRectInfo();
        if (info) { insertColsAt(info.table, info.c1, 1, true); toast({ title: '列已插入', description: '已在左侧插入新列' }); }
        commit();
        break;
      }
      case 'insertColumnRight': {
        const info = selRectInfo();
        if (info) { insertColsAt(info.table, info.c2, 1, false); toast({ title: '列已插入', description: '已在右侧插入新列' }); }
        commit();
        break;
      }
      case 'deleteRow': {
        const info = selRectInfo();
        if (info) {
          const rows: number[] = [];
          for (let r = info.r1; r <= info.r2; r++) rows.push(r);
          deleteRowsAt(info.table, rows);
          toast({ title: '行已删除', description: '选中的行已删除' });
        }
        commit();
        break;
      }
      case 'deleteColumn': {
        const info = selRectInfo();
        if (info) {
          const cols: number[] = [];
          for (let c = info.c1; c <= info.c2; c++) cols.push(c);
          deleteColsAt(info.table, cols);
          toast({ title: '列已删除', description: '选中的列已删除' });
        }
        commit();
        break;
      }
      case 'deleteTable':
        if (table) {
          table.remove();
          toast({ title: '表格已删除', description: '表格已从文档中删除' });
        }
        commit();
        break;
      case 'merge': {
        const info = selRectInfo();
        if (info && (info.r1 !== info.r2 || info.c1 !== info.c2)) {
          mergeRect(info.table, info.r1, info.c1, info.r2, info.c2);
          toast({ title: '单元格已合并', description: `已合并${cells.length}个单元格` });
        }
        commit();
        break;
      }
      case 'split': {
        if (cells.length === 1) {
          if ((cells[0].rowSpan || 1) === 1 && (cells[0].colSpan || 1) === 1) {
            toast({ title: '无法拆分', description: '该单元格未合并', variant: 'destructive' });
          } else {
            splitCell(cells[0]);
            toast({ title: '单元格已拆分', description: '单元格已拆分为原始大小' });
          }
        }
        commit();
        break;
      }
      case 'backgroundColor':
        setCellsBackground(cells, data);
        toast({ title: '背景颜色已设置', description: '单元格背景颜色已更新' });
        commit(true);
        break;
      case 'textColor':
        setCellsTextColor(cells, data);
        toast({ title: '文字颜色已设置', description: '单元格文字颜色已更新' });
        commit(true);
        break;
      case 'borderStyle': {
        if (table) {
          const borderWidth = (data === 'dashed' || data === 'dotted' || data === 'double') ? '2px' : '1px';
          const borderColor = '#333';
          table.style.borderStyle = data;
          table.style.borderWidth = borderWidth;
          table.style.borderColor = borderColor;
          Array.from(table.querySelectorAll('td, th')).forEach((cell: HTMLTableCellElement) => {
            cell.style.borderStyle = data;
            cell.style.borderWidth = borderWidth;
            cell.style.borderColor = borderColor;
          });
          const styleNames: Record<string, string> = { solid: '实线', dashed: '虚线', dotted: '点线', double: '双线' };
          toast({ title: '边框样式已设置', description: `表格边框已设置为${styleNames[data] || data}` });
          commit(true);
        }
        break;
      }
      case 'tableAlign': {
        // data: 'left' | 'center' | 'right'，控制整个表格在页面中的水平位置
        if (table) {
          if (data === 'center') {
            table.style.marginLeft = 'auto';
            table.style.marginRight = 'auto';
          } else if (data === 'right') {
            table.style.marginLeft = 'auto';
            table.style.marginRight = '0';
          } else {
            table.style.marginLeft = '0';
            table.style.marginRight = 'auto';
          }
          toast({ title: '表格对齐已设置', description: `表格已靠${data === 'center' ? '中' : data === 'right' ? '右' : '左'}对齐` });
          commit(true);
        }
        break;
      }
      case 'clear':
        clearCellsContent(cells);
        toast({ title: '内容已清除', description: '选中单元格的内容已清除' });
        commit(true);
        break;
      case 'clearAll': {
        if (table) {
          const all = Array.from(table.querySelectorAll('td, th')) as HTMLTableCellElement[];
          clearCellsContent(all);
          toast({ title: '表格已清空', description: '整个表格的内容已清空' });
          commit(true);
        }
        break;
      }
    }
  };

  // 暴露方法给父组件
  useImperativeHandle(ref, () => ({
    getSelectedCells: () => tableSelection.getSelection().cells,
    handleTableAction: handleContextMenuAction,
  }));

  // UI 渲染统一由 TableInteractionLayer 负责
  return null;
});

EnhancedTableToolbar.displayName = 'EnhancedTableToolbar';
