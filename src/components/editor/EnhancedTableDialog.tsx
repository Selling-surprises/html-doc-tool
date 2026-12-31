import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface EnhancedTableDialogProps {
  onInsertTable: (rows: number, cols: number, data: string[][]) => void;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const MAX_GRID = 10;
const MAX_ROWS = 20;

/**
 * 插入表格弹窗：10×10 点选网格（点按设定行列）+ 行/列数字输入 + 确认按钮
 */
export function EnhancedTableDialog({ onInsertTable, trigger, open: externalOpen, onOpenChange: externalOnOpenChange }: EnhancedTableDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = externalOpen ?? internalOpen;
  const setOpen = (v: boolean) => {
    setInternalOpen(v);
    externalOnOpenChange?.(v);
  };
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);
  const { toast } = useToast();

  const clampRows = (v: number) => Math.min(MAX_ROWS, Math.max(1, v || 1));
  const clampCols = (v: number) => Math.min(MAX_GRID, Math.max(1, v || 1));

  /** 点按网格格子：直接设定行列（可点超出当前预选范围的格子，行列随之扩展） */
  const handleGridTap = (r: number, c: number) => {
    setRows(r + 1);
    setCols(c + 1);
  };

  const handleInsert = () => {
    const data = Array.from({ length: rows }, () => Array.from({ length: cols }, () => ''));
    onInsertTable(rows, cols, data);
    setOpen(false);
    toast({ title: '成功', description: `已插入 ${rows}×${cols} 表格` });
  };

  // 网格 hover 预览（桌面端跟随鼠标，移动端点按生效）
  const [hover, setHover] = useState<{ r: number; c: number } | null>(null);
  const preview = hover ? { r: hover.r + 1, c: hover.c + 1 } : { r: rows, c: cols };

  return (
    <>
      {externalOpen === undefined && (
        trigger ? (
          <span onClick={() => setOpen(true)}>{trigger}</span>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            title="插入表格"
            onClick={() => setOpen(true)}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <line x1="3" y1="9" x2="21" y2="9" />
              <line x1="3" y1="15" x2="21" y2="15" />
              <line x1="9" y1="3" x2="9" y2="21" />
              <line x1="15" y1="3" x2="15" y2="21" />
            </svg>
          </Button>
        )
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[95vw] md:max-w-[560px] max-h-[92dvh] flex flex-col p-0 overflow-hidden gap-0">
          <div className="px-5 pt-5 pb-3 flex-shrink-0">
            <DialogHeader>
              <DialogTitle className="text-center text-xl">插入表格</DialogTitle>
              <DialogDescription className="sr-only">点按网格或输入行列数选择表格尺寸</DialogDescription>
            </DialogHeader>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto px-5">
            {/* 10×10 点选网格 */}
            <div className="grid grid-cols-10 gap-1.5 py-2">
              {Array.from({ length: MAX_GRID }).map((_, r) =>
                Array.from({ length: MAX_GRID }).map((_, c) => {
                  const inPreview = r < preview.r && c < preview.c;
                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      aria-label={`第${r + 1}行第${c + 1}列`}
                      onMouseEnter={() => setHover({ r, c })}
                      onMouseLeave={() => setHover(null)}
                      onClick={() => handleGridTap(r, c)}
                      className={cn(
                        'aspect-square rounded-md border transition-colors touch-target',
                        inPreview
                          ? 'bg-primary/15 border-primary'
                          : 'bg-muted/50 border-border hover:border-primary/40',
                        r === preview.r - 1 && c === preview.c - 1 && inPreview && 'border-2 border-foreground'
                      )}
                    />
                  );
                })
              )}
            </div>

            <p className="text-center text-sm text-muted-foreground py-2">
              已选择 {rows} 行 × {cols} 列（点按网格设定）
            </p>
          </div>

          <div className="flex-shrink-0 px-5 pb-5 pt-2 space-y-4">
            {/* 行 / 列输入 */}
            <div className="flex items-center justify-center gap-4">
              <div className="flex items-center gap-2">
                <Label htmlFor="table-rows" className="text-base text-foreground">行</Label>
                <Input
                  id="table-rows"
                  type="number"
                  min="1"
                  max={MAX_ROWS}
                  value={rows}
                  onChange={(e) => setRows(clampRows(parseInt(e.target.value)))}
                  className="h-12 w-24 text-center text-base"
                />
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="table-cols" className="text-base text-foreground">列</Label>
                <Input
                  id="table-cols"
                  type="number"
                  min="1"
                  max={MAX_GRID}
                  value={cols}
                  onChange={(e) => setCols(clampCols(parseInt(e.target.value)))}
                  className="h-12 w-24 text-center text-base"
                />
              </div>
            </div>

            {/* 确认插入 */}
            <Button
              onClick={handleInsert}
              className="w-full h-12 text-base rounded-xl"
            >
              <Plus className="h-5 w-5 mr-1" />
              确认插入 {rows}×{cols}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
