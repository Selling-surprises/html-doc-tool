/**
 * 表格 DOM 操作库（span 感知）
 * 所有行列操作均基于逻辑网格（考虑 rowSpan / colSpan），
 * 与金山文档、腾讯文档的表格行为对齐。
 */

export type Grid = (HTMLTableCellElement | null)[][];

/** 构建逻辑网格：按 tr 顺序展开 rowSpan / colSpan；跳过旧版合并遗留的 display:none 单元格 */
export function buildGrid(table: HTMLTableElement): Grid {
  const rows = Array.from(table.rows);
  const grid: Grid = [];
  rows.forEach((row, r) => {
    if (!grid[r]) grid[r] = [];
    let c = 0;
    Array.from(row.cells).forEach(cell => {
      // 旧版合并实现遗留的隐藏单元格不占据网格
      if (cell.style && cell.style.display === 'none') return;
      while (grid[r][c]) c++;
      const rs = cell.rowSpan || 1;
      const cs = cell.colSpan || 1;
      for (let dr = 0; dr < rs; dr++) {
        for (let dc = 0; dc < cs; dc++) {
          if (!grid[r + dr]) grid[r + dr] = [];
          grid[r + dr][c + dc] = cell;
        }
      }
      c += cs;
    });
  });
  return grid;
}

/** 逻辑列数 */
export function gridCols(grid: Grid): number {
  return grid.reduce((m, r) => Math.max(m, r.length), 0);
}

/** 查找单元格在逻辑网格中的位置 */
export function findCell(grid: Grid, cell: HTMLTableCellElement): { row: number; col: number } | null {
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] === cell) return { row: r, col: c };
    }
  }
  return null;
}

/** 区域内去重后的单元格集合 */
export function rectCells(grid: Grid, r1: number, c1: number, r2: number, c2: number): HTMLTableCellElement[] {
  const minR = Math.min(r1, r2), maxR = Math.max(r1, r2);
  const minC = Math.min(c1, c2), maxC = Math.max(c1, c2);
  const out = new Set<HTMLTableCellElement>();
  for (let r = minR; r <= maxR; r++) {
    if (!grid[r]) continue;
    for (let c = minC; c <= maxC; c++) {
      const cell = grid[r][c];
      if (cell) out.add(cell);
    }
  }
  return Array.from(out);
}

/** 新建带默认样式的单元格 */
function newCell(tag: 'td' | 'th' = 'td'): HTMLTableCellElement {
  const cell = document.createElement(tag) as HTMLTableCellElement;
  cell.contentEditable = 'true';
  // 标准在线文档默认单元格样式：全边框、紧凑内边距、固定行高
  cell.style.border = '1px solid #d0d0d0';
  cell.style.padding = '8px 12px';
  cell.style.backgroundColor = '#ffffff';
  cell.style.fontSize = '14px';
  cell.style.lineHeight = '22px';
  cell.style.color = '#1f2329';
  cell.style.overflowWrap = 'break-word';
  cell.style.wordBreak = 'break-word';
  cell.style.verticalAlign = 'top';
  cell.style.height = '32px';
  cell.style.cursor = 'text';
  cell.style.boxSizing = 'border-box';
  cell.innerHTML = '<br>';
  return cell;
}

/** 在指定逻辑行前/后插入 count 行（新行 td 数 = 逻辑列数，宽度沿用相邻行同列） */
export function insertRowsAt(table: HTMLTableElement, atRow: number, count = 1, before = false) {
  const grid = buildGrid(table);
  const cols = gridCols(grid);
  if (!cols || !table.rows.length) return;
  const refRowIdx = Math.min(Math.max(atRow, 0), grid.length - 1);
  for (let i = 0; i < count; i++) {
    const insertIdx = Math.min(Math.max(before ? atRow : atRow + 1, 0), table.rows.length);
    const newRow = table.insertRow(insertIdx);
    for (let c = 0; c < cols; c++) {
      const ref = grid[refRowIdx]?.[c];
      const cell = newCell(ref?.tagName === 'TH' ? 'th' : 'td');
      if (ref?.style.width) cell.style.width = ref.style.width;
      newRow.appendChild(cell);
    }
  }
  normalizeColumnWidths(table);
}

/** 在指定逻辑列前/后插入 count 列（跨列单元格覆盖插入点时仅增加其 colSpan） */
export function insertColsAt(table: HTMLTableElement, atCol: number, count = 1, before = false) {
  const grid = buildGrid(table);
  const cols = gridCols(grid);
  if (!cols || atCol < 0 || atCol >= cols) return;
  const p = before ? atCol : atCol + 1;
  const tableW = table.getBoundingClientRect().width;
  const unitW = cols > 0 && tableW > 50 ? `${Math.round((tableW / (cols + count)) * 100) / 100}px` : '120px';

  Array.from(table.rows).forEach((_, r) => {
    const tr = table.rows[r];
    const cells = Array.from(tr.cells);
    // 若插入点落在某跨列单元格内部，只增加其 colSpan
    const occupying = grid[r]?.[p];
    if (occupying && occupying.style.display !== 'none') {
      const st = findCell(grid, occupying)?.col;
      const cs = occupying.colSpan || 1;
      if (st !== undefined && st < p && p < st + cs) {
        occupying.colSpan = cs + count;
        return;
      }
    }
    // 否则找到逻辑起始列 >= p 的第一个物理单元格作为插入参考
    let logical = 0;
    let ref: HTMLTableCellElement | null = null;
    for (const c of cells) {
      if (logical >= p) { ref = c; break; }
      logical += c.colSpan || 1;
    }
    for (let n = 0; n < count; n++) {
      const nc = newCell(ref?.tagName === 'TH' ? 'th' : 'td');
      nc.style.width = unitW;
      nc.style.maxWidth = unitW;
      tr.insertBefore(nc, ref);
    }
  });
  normalizeColumnWidths(table);
}

/** 删除若干逻辑行（跨行单元格自动收缩 rowSpan，起点被删时迁移到保留行） */
export function deleteRowsAt(table: HTMLTableElement, rowIndices: number[]) {
  if (!table.rows.length) return;
  const grid = buildGrid(table);
  const del = new Set(rowIndices.filter(r => r >= 0 && r < grid.length));
  if (!del.size) return;

  const seen = new Set<HTMLTableCellElement>();
  const toRemove: HTMLTableCellElement[] = [];
  const rehome: Array<{ cell: HTMLTableCellElement; col: number; targetRow: number }> = [];

  for (let r = 0; r < grid.length; r++) {
    if (!del.has(r)) continue;
    for (let c = 0; c < grid[r].length; c++) {
      const cell = grid[r][c];
      if (!cell || seen.has(cell)) continue;
      seen.add(cell);
      const pos = findCell(grid, cell)!;
      const span = cell.rowSpan || 1;
      let delOverlap = 0;
      for (let rr = pos.row; rr < pos.row + span; rr++) if (del.has(rr)) delOverlap++;
      const remaining = span - delOverlap;
      if (remaining <= 0) {
        toRemove.push(cell);
      } else if (del.has(pos.row)) {
        // 起点行被删但单元格仍覆盖保留行 → 迁移到最近的保留行
        let target = -1;
        for (let rr = pos.row; rr < pos.row + span; rr++) {
          if (!del.has(rr)) { target = rr; break; }
        }
        if (target >= 0) rehome.push({ cell, col: pos.col, targetRow: target });
      } else {
        cell.rowSpan = remaining;
      }
    }
  }

  // 迁移单元格到目标行的正确物理位置
  rehome.forEach(({ cell, col, targetRow }) => {
    const tr = table.rows[targetRow];
    if (!tr) return;
    let ref: HTMLTableCellElement | null = null;
    let logical = 0;
    Array.from(tr.cells).forEach(tc => {
      if (ref === null && logical > col) ref = tc;
      logical += tc.colSpan || 1;
    });
    tr.insertBefore(cell, ref);
  });

  toRemove.forEach(cell => cell.remove());
  const trs = Array.from(table.rows);
  Array.from(del).sort((a, b) => b - a).forEach(r => trs[r]?.remove());

  if (table.rows.length === 0) {
    table.remove();
    return;
  }
  normalizeColumnWidths(table);
}

/** 删除若干逻辑列（跨列单元格自动收缩 colSpan，起点被删时迁移到保留列） */
export function deleteColsAt(table: HTMLTableElement, colIndices: number[]) {
  if (!table.rows.length) return;
  const grid = buildGrid(table);
  const cols = gridCols(grid);
  const del = new Set(colIndices.filter(c => c >= 0 && c < cols));
  if (!del.size) return;

  const seen = new Set<HTMLTableCellElement>();
  const toRemove: HTMLTableCellElement[] = [];
  const rehome: Array<{ cell: HTMLTableCellElement; row: number; targetColPhysical?: number }> = [];

  for (let c = 0; c < cols; c++) {
    if (!del.has(c)) continue;
    for (let r = 0; r < grid.length; r++) {
      const cell = grid[r][c];
      if (!cell || seen.has(cell)) continue;
      seen.add(cell);
      const pos = findCell(grid, cell)!;
      const span = cell.colSpan || 1;
      let delOverlap = 0;
      for (let cc = pos.col; cc < pos.col + span; cc++) if (del.has(cc)) delOverlap++;
      const remaining = span - delOverlap;
      if (remaining <= 0) {
        toRemove.push(cell);
      } else if (del.has(pos.col)) {
        // 起点列被删：收缩 colSpan，并把内容保留在被删列的邻近位置
        cell.colSpan = remaining;
        rehome.push({ cell, row: pos.row });
      }
    }
  }

  // 收缩后单元格仍留在原物理位置，位于被删列之前则无需处理；
  // 位于被删列中间时浏览器按物理顺序渲染，将其移动到第一个保留列的物理位置
  rehome.forEach(({ cell, row }) => {
    const tr = table.rows[row];
    if (!tr) return;
    const cells = Array.from(tr.cells);
    const idx = cells.indexOf(cell);
    // 若右侧紧邻的是被删除的单元格，先移到被删除单元格之前
    let next = cells[idx + 1];
    let moved = false;
    while (next && toRemove.includes(next)) {
      tr.insertBefore(next, cell);
      next = cells[cells.indexOf(next) + 1];
      moved = true;
    }
    if (moved) {
      // 保持单元格处于保留列边界处
      tr.insertBefore(cell, next);
    }
  });

  toRemove.forEach(cell => cell.remove());
  if (!table.rows.length || gridCols(buildGrid(table)) === 0) {
    table.remove();
    return;
  }
  normalizeColumnWidths(table);
}

/** 合并矩形区域（返回是否成功） */
export function mergeRect(table: HTMLTableElement, r1: number, c1: number, r2: number, c2: number): boolean {
  const grid = buildGrid(table);
  const minR = Math.min(r1, r2), maxR = Math.max(r1, r2);
  const minC = Math.min(c1, c2), maxC = Math.max(c1, c2);
  if (maxR >= grid.length || maxC >= gridCols(grid)) return false;

  const cells = rectCells(grid, minR, minC, maxR, maxC);
  // 区域内所有逻辑位置都必须有真实单元格且都属于该区域（不允许跨入其他 span）
  for (let r = minR; r <= maxR; r++) {
    for (let c = minC; c <= maxC; c++) {
      const cell = grid[r][c];
      if (!cell) return false;
      const pos = findCell(grid, cell)!;
      if (pos.row < minR || pos.col < minC) return false;
    }
  }

  const first = grid[minR][minC]!;
  // 按阅读顺序拼接内容
  const seen = new Set<HTMLTableCellElement>();
  let html = '';
  for (let r = minR; r <= maxR; r++) {
    for (let c = minC; c <= maxC; c++) {
      const cell = grid[r][c]!;
      if (seen.has(cell) || cell === first) continue;
      seen.add(cell);
      const inner = cell.innerHTML?.trim();
      if (inner && inner !== '<br>' && inner !== '<p><br></p>' && inner !== '&nbsp;') {
        html += inner;
      }
    }
  }
  first.rowSpan = maxR - minR + 1;
  first.colSpan = maxC - minC + 1;
  first.innerHTML = html || '<br>';

  // 宽度累加（区域首行）
  let w = 0;
  for (let c = minC; c <= maxC; c++) {
    const cell = grid[minR][c];
    if (cell && cells.includes(cell)) {
      w += cell.getBoundingClientRect().width;
    }
  }
  if (w > 0) {
    const px = `${Math.round(w * 100) / 100}px`;
    first.style.width = px;
    first.style.maxWidth = px;
  }
  first.style.height = 'auto';

  cells.forEach(cell => {
    if (cell !== first) cell.remove();
  });
  return true;
}

/** 拆分单元格：重置 span，并按原覆盖区域补齐填充单元格（优先复用旧版合并遗留的隐藏单元格） */
export function splitCell(cell: HTMLTableCellElement) {
  const table = cell.closest('table') as HTMLTableElement | null;
  if (!table) return;
  const grid = buildGrid(table);
  const pos = findCell(grid, cell);
  if (!pos) return;
  const rs = cell.rowSpan || 1;
  const cs = cell.colSpan || 1;
  if (rs === 1 && cs === 1) return;

  const unitW = cell.getBoundingClientRect().width / cs;
  cell.rowSpan = 1;
  cell.colSpan = 1;
  cell.style.height = 'auto';
  if (cell.style.width) {
    cell.style.width = `${Math.round(unitW * 100) / 100}px`;
    cell.style.maxWidth = cell.style.width;
  }

  for (let rr = pos.row; rr < pos.row + rs; rr++) {
    const tr = table.rows[rr];
    if (!tr) continue;
    const need = rr === pos.row ? cs - 1 : cs;
    for (let n = 0; n < need; n++) {
      // 优先复用该行中旧版合并遗留的隐藏单元格
      const hidden = Array.from(tr.cells).find(
        c => c.style.display === 'none' && c !== cell
      );
      if (hidden) {
        hidden.style.display = '';
        hidden.style.height = 'auto';
        hidden.style.width = `${Math.round(unitW * 100) / 100}px`;
        hidden.style.maxWidth = hidden.style.width;
        hidden.innerHTML = '<br>';
        // 移动到正确位置：逻辑起始列 pos.col + n 之后
        let logical = 0;
        let ref: HTMLTableCellElement | null = null;
        Array.from(tr.cells).forEach(tc => {
          if (ref === null && logical > pos.col + n && tc !== hidden) ref = tc;
          logical += tc.colSpan || 1;
        });
        tr.insertBefore(hidden, ref);
        continue;
      }
      const nc = newCell(cell.tagName === 'TH' ? 'th' : 'td');
      nc.style.width = `${Math.round(unitW * 100) / 100}px`;
      nc.style.maxWidth = nc.style.width;
      if (rr === pos.row) {
        // 同行：依次插到 cell 右侧
        tr.insertBefore(nc, cell.nextSibling);
      } else {
        // 下方行：插到逻辑列 pos.col 起始处
        let logical = 0;
        let ref: HTMLTableCellElement | null = null;
        Array.from(tr.cells).forEach(tc => {
          if (ref === null && logical >= pos.col) ref = tc;
          logical += tc.colSpan || 1;
        });
        tr.insertBefore(nc, ref);
      }
    }
  }
}

/** 末尾追加行 / 列 */
export function appendRow(table: HTMLTableElement) {
  insertRowsAt(table, table.rows.length - 1, 1, false);
}
export function appendCol(table: HTMLTableElement) {
  const cols = gridCols(buildGrid(table));
  insertColsAt(table, cols - 1, 1, false);
}

/** 按逻辑列均分列宽（仅覆盖未显式设置 px 宽度的单元格） */
export function normalizeColumnWidths(table: HTMLTableElement) {
  const grid = buildGrid(table);
  const cols = gridCols(grid);
  if (!cols) return;
  const tw = table.getBoundingClientRect().width;
  if (tw < 50) return;
  const unit = tw / cols;
  const seen = new Set<HTMLTableCellElement>();
  grid.forEach(row => row.forEach(cell => {
    if (!cell || seen.has(cell)) return;
    seen.add(cell);
    const cs = cell.colSpan || 1;
    const cur = cell.style.width;
    if (!cur || cur.includes('%')) {
      const w = `${Math.round(unit * cs * 100) / 100}px`;
      cell.style.width = w;
      cell.style.maxWidth = w;
    }
  }));
}

/** 选中列中"自有"单元格（逻辑起始列 === col 且 colSpan === 1） */
export function columnOwnCells(table: HTMLTableElement, col: number): HTMLTableCellElement[] {
  const grid = buildGrid(table);
  const out: HTMLTableCellElement[] = [];
  grid.forEach(row => {
    const cell = row[col];
    if (!cell) return;
    const pos = findCell(grid, cell);
    if (pos && pos.col === col && (cell.colSpan || 1) === 1) out.push(cell);
  });
  return out;
}

/** 逻辑列右边界 x 坐标（用于列宽拖拽手柄定位），无自有单元格时返回 null */
export function columnRightEdge(table: HTMLTableElement, col: number): number | null {
  const cells = columnOwnCells(table, col);
  if (!cells.length) return null;
  return Math.max(...cells.map(c => c.getBoundingClientRect().right));
}

/** 批量设置单元格样式 */
export function setCellsBackground(cells: HTMLTableCellElement[], color: string) {
  cells.forEach(cell => { cell.style.backgroundColor = color; });
}
export function setCellsTextColor(cells: HTMLTableCellElement[], color: string) {
  cells.forEach(cell => { cell.style.color = color; });
}
export function setCellsAlign(cells: HTMLTableCellElement[], align: string) {
  cells.forEach(cell => { cell.style.textAlign = align; });
}
export function clearCellsContent(cells: HTMLTableCellElement[]) {
  cells.forEach(cell => { cell.innerHTML = '<br>'; });
}

/* ---------- 以下为对齐腾讯文档的扩展操作 ---------- */

/** 表头样式开关 */
function applyHeaderStyle(cell: HTMLTableCellElement, on: boolean) {
  cell.style.backgroundColor = on ? '#f5f6f7' : '#ffffff';
  cell.style.fontWeight = on ? '600' : '400';
}

/** 切换某行为表头行（加表头底色与加粗；再次切换恢复普通行） */
export function toggleHeaderRow(table: HTMLTableElement, rowIdx: number) {
  const grid = buildGrid(table);
  const row = grid[rowIdx];
  if (!row) return;
  const cells = Array.from(new Set(row.filter(Boolean) as HTMLTableCellElement[]));
  const isHeader = cells[0]?.style.fontWeight === '600';
  cells.forEach(cell => applyHeaderStyle(cell, !isHeader));
}

/** 切换某列为表头列 */
export function toggleHeaderCol(table: HTMLTableElement, colIdx: number) {
  const cells = columnOwnCells(table, colIdx);
  if (!cells.length) return;
  const isHeader = cells[0].style.fontWeight === '600';
  cells.forEach(cell => applyHeaderStyle(cell, !isHeader));
}

/** 均分行高：按表格总高度平均分配给各逻辑行（rowSpan===1 的自有单元格） */
export function distributeRows(table: HTMLTableElement) {
  const rows = table.rows.length;
  if (!rows) return;
  const th = table.getBoundingClientRect().height;
  if (th < 40) return;
  const unit = Math.max(32, Math.round(th / rows));
  for (let r = 0; r < rows; r++) {
    const grid = buildGrid(table);
    const seen = new Set<HTMLTableCellElement>();
    grid[r]?.forEach(cell => {
      if (!cell || seen.has(cell)) return;
      seen.add(cell);
      const pos = findCell(grid, cell);
      if (pos && pos.row === r && (cell.rowSpan || 1) === 1) {
        cell.style.height = `${unit}px`;
      }
    });
  }
}

/** 均分列宽：按表格总宽度平均分配给各逻辑列（colSpan===1 的自有单元格） */
export function distributeCols(table: HTMLTableElement) {
  const grid = buildGrid(table);
  const cols = gridCols(grid);
  if (!cols) return;
  const tw = table.getBoundingClientRect().width;
  if (tw < 50) return;
  const unit = tw / cols;
  const seen = new Set<HTMLTableCellElement>();
  grid.forEach(row => row.forEach(cell => {
    if (!cell || seen.has(cell)) return;
    seen.add(cell);
    const pos = findCell(grid, cell);
    if (!pos || (cell.colSpan || 1) !== 1) return;
    // 仅当该 cell 的逻辑起始列就是其物理起始列时才设置宽度
    let acc = 0;
    let startCol = -1;
    for (const c of table.rows[pos.row].cells) {
      if (c === cell) { startCol = acc; break; }
      acc += c.colSpan || 1;
    }
    if (startCol === pos.col) {
      const w = `${Math.round(unit * 100) / 100}px`;
      cell.style.width = w;
      cell.style.maxWidth = w;
    }
  }));
}

/** 批量设置垂直对齐 */
export function setCellsVerticalAlign(cells: HTMLTableCellElement[], va: string) {
  cells.forEach(cell => { cell.style.verticalAlign = va; });
}

/** 批量设置边框颜色与粗细 */
export function setCellsBorderStyle(cells: HTMLTableCellElement[], color: string, width = '1px') {
  cells.forEach(cell => {
    cell.style.border = `${width} solid ${color}`;
  });
}
