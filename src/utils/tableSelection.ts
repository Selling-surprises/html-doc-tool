/**
 * 表格单元格共享选中状态（单例）
 * EnhancedTableToolbar 与 TableInteractionLayer 共用同一份选中状态，
 * 选中变化时通过 subscribe 通知订阅方刷新。
 */

interface TableSelectionState {
  cells: HTMLTableCellElement[];
  table: HTMLTableElement | null;
}

import { buildGrid, findCell, rectCells } from './tableOps';

const state: TableSelectionState = { cells: [], table: null };
const listeners = new Set<() => void>();

function notify() {
  Array.from(listeners).forEach(fn => {
    try { fn(); } catch (e) { console.warn('tableSelection listener error', e); }
  });
}

/** 给单元格加/去选中高亮 class */
function paint(cells: HTMLTableCellElement[], on: boolean) {
  cells.forEach(cell => {
    if (on) cell.classList.add('selected');
    else cell.classList.remove('selected');
  });
}

export function getSelection(): TableSelectionState {
  return state;
}

export function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** 清空选中 */
export function clearSelection() {
  paint(state.cells, false);
  state.cells = [];
  state.table = null;
  notify();
}

/** 单选一个单元格 */
export function selectCell(cell: HTMLTableCellElement) {
  clearSelection();
  paint([cell], true);
  state.cells = [cell];
  state.table = cell.closest('table');
  notify();
}

/** 框选范围（基于逻辑网格矩形区域，span 感知） */
export function selectRange(start: HTMLTableCellElement, end: HTMLTableCellElement) {
  const table = start.closest('table');
  if (!table || table !== end.closest('table')) {
    selectCell(start);
    return;
  }
  const grid = buildGrid(table);
  const p1 = findCell(grid, start);
  const p2 = findCell(grid, end);
  if (!p1 || !p2) {
    selectCell(start);
    return;
  }
  const cells = rectCells(grid, p1.row, p1.col, p2.row, p2.col);
  paint(cells, true);
  state.cells = cells;
  state.table = table;
  notify();
}

/** 选中若干逻辑行 */
export function selectRows(table: HTMLTableElement, rowIndices: number[]) {
  const grid = buildGrid(table);
  const cells = new Set<HTMLTableCellElement>();
  rowIndices.forEach(r => {
    grid[r]?.forEach(cell => { if (cell) cells.add(cell); });
  });
  clearSelection();
  const arr = Array.from(cells);
  paint(arr, true);
  state.cells = arr;
  state.table = table;
  notify();
}

/** 选中若干逻辑列 */
export function selectColumns(table: HTMLTableElement, colIndices: number[]) {
  const grid = buildGrid(table);
  const cells = new Set<HTMLTableCellElement>();
  colIndices.forEach(c => {
    grid.forEach(row => {
      const cell = row[c];
      if (cell) cells.add(cell);
    });
  });
  clearSelection();
  const arr = Array.from(cells);
  paint(arr, true);
  state.cells = arr;
  state.table = table;
  notify();
}

/** 全选表格 */
export function selectAll(table: HTMLTableElement) {
  const cells = Array.from(table.querySelectorAll('td, th')) as HTMLTableCellElement[];
  // 过滤旧版合并遗留的隐藏单元格
  const visible = cells.filter(c => c.style.display !== 'none');
  clearSelection();
  paint(visible, true);
  state.cells = visible;
  state.table = table;
  notify();
}
