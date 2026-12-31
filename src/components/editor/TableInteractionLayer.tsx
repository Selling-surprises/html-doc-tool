/**
 * 表格可视化交互层（腾讯文档 / 金山文档风格）
 * - 单元格拖拽框选（mousedown 锚点 + mousemove 扩展选区）
 * - 行 / 列选择带 + 悬浮 "+" 插入手柄
 * - 逻辑列边界拖拽调宽、逻辑行下缘拖拽调高
 * 浮动操作工具条已移除：合并 / 拆分 / 行列增删等操作统一在顶部工具栏「表格」下拉菜单
 * （桌面端 EditorToolbar、移动端 MobileToolbar 表格子面板）中进行。
 * 全部 UI 通过 portal 渲染，不干扰编辑区 DOM。
 */
import { useCallback, useEffect, useReducer, useRef, useState, RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Plus } from 'lucide-react';
import type { EditorContentRef } from './EditorContent';
import {
  buildGrid, gridCols, findCell,
  insertRowsAt, insertColsAt,
  columnOwnCells, columnRightEdge,
} from '@/utils/tableOps';
import * as tableSelection from '@/utils/tableSelection';

interface TableInteractionLayerProps {
  editorRef: RefObject<EditorContentRef | null>;
  onContentChange: (html: string) => void;
}

export function TableInteractionLayer({ editorRef, onContentChange }: TableInteractionLayerProps) {
  const [tick, refresh] = useReducer((x: number) => x + 1, 0);
  const hoverRef = useRef<{ table: HTMLTableElement; cell: HTMLTableCellElement } | null>(null);
  const dragRef = useRef<{
    kind: 'col' | 'row';
    startX: number; startY: number;
    cells: HTMLTableCellElement[]; sizes: number[];
  } | null>(null);
  // 拖拽框选状态：锚点单元格
  const selDragRef = useRef<{ anchor: HTMLTableCellElement; moved: boolean } | null>(null);
  const [resizing, setResizing] = useState(false);

  const isInEditor = useCallback((el: HTMLElement | null): boolean => {
    const editor = editorRef.current?.getElement();
    return !!(editor && el && editor.contains(el));
  }, [editorRef]);

  // 选中变化 → 刷新
  useEffect(() => tableSelection.subscribe(() => refresh()), []);

  // hover 追踪 + 拖拽框选 + 位置同步
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('.table-interaction-layer')) return;
      const cell = target.closest('td, th') as HTMLTableCellElement | null;

      // 拖拽框选中：持续扩展选区
      if (selDragRef.current) {
        if (cell && isInEditor(cell)) {
          if (!selDragRef.current.moved && cell !== selDragRef.current.anchor) {
            selDragRef.current.moved = true;
          }
          if (cell !== selDragRef.current.anchor || selDragRef.current.moved) {
            e.preventDefault();
            tableSelection.selectRange(selDragRef.current.anchor, cell);
          }
        }
        return;
      }

      if (dragRef.current) return;
      if (cell && isInEditor(cell)) {
        const table = cell.closest('table') as HTMLTableElement;
        const prev = hoverRef.current;
        if (prev?.cell !== cell) {
          hoverRef.current = { table, cell };
          refresh();
        }
      } else if (hoverRef.current) {
        hoverRef.current = null;
        refresh();
      }
    };

    // 点击表格外部：清除选中
    const handleOutsideMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('.table-interaction-layer')) return;
      const cell = target.closest('td, th');
      const editorEl = editorRef.current?.getElement();
      if (!cell || !editorEl || !editorEl.contains(cell)) {
        if (tableSelection.getSelection().cells.length > 0) {
          tableSelection.clearSelection();
        }
        refresh();
      }
    };

    // ESC：取消选中
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        tableSelection.clearSelection();
        refresh();
      }
    };

    // 拖拽框选结束
    const handleMouseUp = () => {
      if (selDragRef.current) {
        selDragRef.current = null;
        refresh();
      }
    };

    const handleScroll = () => {
      if (dragRef.current) return;
      refresh();
    };
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mousedown', handleOutsideMouseDown, true);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleScroll);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mousedown', handleOutsideMouseDown, true);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleScroll);
    };
  }, [isInEditor]);

  /** 操作后提交内容并刷新 */
  const commit = useCallback((keepSelection = false) => {
    const editor = editorRef.current?.getElement();
    if (editor) onContentChange(editor.innerHTML);
    if (!keepSelection) tableSelection.clearSelection();
    refresh();
  }, [editorRef, onContentChange]);

  const sel = tableSelection.getSelection();
  const hover = hoverRef.current;
  const editor = editorRef.current?.getElement() || null;
  const activeTable = (sel.table || hover?.table || null) as HTMLTableElement | null;
  const tableAlive = !!activeTable && activeTable.isConnected && (!editor || editor.contains(activeTable));
  const shownTable = tableAlive ? activeTable : null;
  void sel;

  // ---------- 列宽 / 行高拖拽 ----------
  const startResize = (
    e: React.PointerEvent,
    kind: 'col' | 'row',
    table: HTMLTableElement,
    index: number,
  ) => {
    e.preventDefault();
    e.stopPropagation();
    let cells: HTMLTableCellElement[] = [];
    let sizes: number[] = [];
    if (kind === 'col') {
      cells = columnOwnCells(table, index);
      sizes = cells.map(c => c.getBoundingClientRect().width);
    } else {
      // 行高调整：该逻辑行的自有单元格（rowSpan===1）
      const grid = buildGrid(table);
      grid[index]?.forEach(cell => {
        if (!cell) return;
        const pos = findCell(grid, cell);
        if (pos && pos.row === index && (cell.rowSpan || 1) === 1) cells.push(cell);
      });
      sizes = cells.map(c => c.getBoundingClientRect().height);
    }
    if (!cells.length) return;
    dragRef.current = { kind, startX: e.clientX, startY: e.clientY, cells, sizes };
    setResizing(true);

    const onMove = (ev: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      if (d.kind === 'col') {
        const delta = ev.clientX - d.startX;
        d.cells.forEach((cell, i) => {
          const w = Math.max(40, d.sizes[i] + delta);
          cell.style.width = `${Math.round(w * 100) / 100}px`;
          cell.style.maxWidth = cell.style.width;
        });
      } else {
        const delta = ev.clientY - d.startY;
        d.cells.forEach((cell, i) => {
          const h = Math.max(24, d.sizes[i] + delta);
          cell.style.height = `${Math.round(h * 100) / 100}px`;
        });
      }
      refresh();
    };
    const onUp = () => {
      dragRef.current = null;
      setResizing(false);
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      commit(true);
    };
    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
  };

  // ---------- 拖拽框选开始 ----------
  const startDragSelect = (e: React.MouseEvent, cell: HTMLTableCellElement) => {
    if (e.button !== 0) return;
    selDragRef.current = { anchor: cell, moved: false };
    tableSelection.selectCell(cell);
  };

  // ---------- 渲染数据 ----------
  const overlays: React.ReactNode[] = [];

  if (editor && shownTable && isInEditor(shownTable)) {
    const tRect = shownTable.getBoundingClientRect();
    const grid = buildGrid(shownTable);
    const cols = gridCols(grid);

    // 行选择带 + 插入手柄（基于 hover 行）
    if (hover && hover.table === shownTable && !resizing) {
      const tr = hover.cell.parentElement as HTMLTableRowElement;
      const trIdx = Array.from(activeTable.rows).indexOf(tr);
      const rRect = tr.getBoundingClientRect();
      overlays.push(
        <div key="row-band" className="absolute pointer-events-auto group" style={{ left: rRect.left - 26, top: rRect.top, width: 22, height: rRect.height }}>
          <button
            title="选中整行"
            onClick={(e) => { e.stopPropagation(); tableSelection.selectRows(activeTable, [trIdx]); }}
            className="w-[18px] h-full rounded-md bg-slate-200/80 hover:bg-blue-500/70 transition-colors"
          />
          <div className="absolute left-[20px] top-1/2 -translate-y-1/2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button title="在上方插入行" onClick={(e) => { e.stopPropagation(); insertRowsAt(activeTable, trIdx, 1, true); commit(); }}
              className="h-5 w-5 rounded-full bg-blue-500 text-white flex items-center justify-center shadow hover:bg-blue-600">
              <Plus className="h-3 w-3" />
            </button>
            <button title="在下方插入行" onClick={(e) => { e.stopPropagation(); insertRowsAt(activeTable, trIdx, 1, false); commit(); }}
              className="h-5 w-5 rounded-full bg-blue-500 text-white flex items-center justify-center shadow hover:bg-blue-600">
              <Plus className="h-3 w-3" />
            </button>
          </div>
        </div>
      );

      // 列选择带 + 插入手柄（基于 hover 单元格的逻辑列）
      const pos = findCell(grid, hover.cell);
      if (pos) {
        // 该逻辑列在所有行中的水平范围
        let minL = Infinity, maxR = -1;
        grid.forEach(row => {
          const c = row[pos.col];
          if (c) {
            const rect = c.getBoundingClientRect();
            minL = Math.min(minL, rect.left);
            maxR = Math.max(maxR, rect.right);
          }
        });
        if (maxR > 0) {
          overlays.push(
            <div key="col-band" className="absolute pointer-events-auto group" style={{ left: minL, top: tRect.top - 24, width: maxR - minL, height: 20 }}>
              <button
                title="选中整列"
                onClick={(e) => { e.stopPropagation(); tableSelection.selectColumns(activeTable, [pos.col]); }}
                className="w-full h-[16px] rounded-md bg-slate-200/80 hover:bg-blue-500/70 transition-colors"
              />
              <div className="absolute top-[18px] left-0 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button title="在左侧插入列" onClick={(e) => { e.stopPropagation(); insertColsAt(activeTable, pos.col, 1, true); commit(); }}
                  className="h-5 w-5 rounded-full bg-blue-500 text-white flex items-center justify-center shadow hover:bg-blue-600">
                  <Plus className="h-3 w-3" />
                </button>
                <button title="在右侧插入列" onClick={(e) => { e.stopPropagation(); insertColsAt(activeTable, pos.col, 1, false); commit(); }}
                  className="h-5 w-5 rounded-full bg-blue-500 text-white flex items-center justify-center shadow hover:bg-blue-600">
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            </div>
          );
        }
      }
    }

    // 列宽拖拽手柄（逻辑列右边界）
    if (hover?.table === activeTable || resizing) {
      for (let c = 0; c < cols; c++) {
        const edge = columnRightEdge(activeTable, c);
        if (edge === null) continue;
        overlays.push(
          <div key={`resize-col-${c}`}
            onPointerDown={(e) => startResize(e, 'col', activeTable, c)}
            className={`absolute pointer-events-auto transition-colors ${resizing ? 'bg-blue-400/40' : 'hover:bg-blue-400/40'}`}
            style={{ left: edge - 3, top: tRect.top, width: 6, height: tRect.height, cursor: 'col-resize' }}
          />
        );
      }
      // 行高拖拽手柄（逻辑行下边缘，全表宽横条）
      for (let r = 0; r < activeTable.rows.length; r++) {
        const gridR = buildGrid(activeTable);
        let bottom = -1;
        gridR[r]?.forEach(cell => { if (cell) bottom = Math.max(bottom, cell.getBoundingClientRect().bottom); });
        if (bottom < 0) continue;
        overlays.push(
          <div key={`resize-row-${r}`}
            onPointerDown={(e) => startResize(e, 'row', activeTable, r)}
            className={`absolute pointer-events-auto transition-colors ${resizing ? 'bg-blue-400/40' : 'hover:bg-blue-400/40'}`}
            style={{ left: tRect.left, top: bottom - 3, width: tRect.width, height: 6, cursor: 'row-resize' }}
          />
        );
      }
    }
  }

  // 单击选中 / 双击编辑：对编辑区内所有 td/th 绑定 mousedown（原生事件，避免逐格渲染）
  useEffect(() => {
    const editorEl = editorRef.current?.getElement();
    if (!editorEl) return;
    const findCell = (target: EventTarget | null): HTMLTableCellElement | null => {
      const el = target as HTMLElement;
      if (el.closest?.('.table-interaction-layer')) return null;
      const cell = el.closest('td, th') as HTMLTableCellElement | null;
      return cell && editorEl.contains(cell) ? cell : null;
    };
    const onMouseDown = (e: MouseEvent) => {
      const cell = findCell(e.target);
      if (cell) {
        // 单击仅选中：阻止光标落入单元格，进入编辑必须双击
        e.preventDefault();
        startDragSelect(e, cell);
      }
    };
    const onDoubleClick = (e: MouseEvent) => {
      const cell = findCell(e.target);
      if (!cell) return;
      // 双击进入编辑：手动把光标放入该单元格
      const range = document.createRange();
      range.selectNodeContents(cell);
      range.collapse(false);
      const selObj = window.getSelection();
      selObj?.removeAllRanges();
      selObj?.addRange(range);
    };
    editorEl.addEventListener('mousedown', onMouseDown);
    editorEl.addEventListener('dblclick', onDoubleClick);
    return () => {
      editorEl.removeEventListener('mousedown', onMouseDown);
      editorEl.removeEventListener('dblclick', onDoubleClick);
    };
  });

  return createPortal(
    <div className="table-interaction-layer" key={tick}>
      <div className="fixed inset-0 pointer-events-none z-[9000]">
        {overlays}
      </div>
    </div>,
    document.body
  );
}
