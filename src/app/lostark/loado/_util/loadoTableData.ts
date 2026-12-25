import { storage, StorageKey } from '@/utils/storage';

import type {
  TTaskTableCellValueCheckbox,
  TTaskTableData,
  TTaskTableDataRow,
} from '@/types/taskTable';
import { TASK_TABLE_CYCLE_POLICIES } from '@/define/taskTable';
import { syncCells } from '@/app/lostark/loado/_util/taskTableCell';

const CYCLE_POLICY = TASK_TABLE_CYCLE_POLICIES.lostark;
const SYNC_OPTIONS = { cyclePolicy: CYCLE_POLICY };

// 이전 로컬 데이터와 클라우드/파일 백업을 읽기 위한 호환 타입.
type TLegacyRestGaugeCell = Omit<TTaskTableCellValueCheckbox, 'role' | 'checkboxState'> & {
  role: 'restGauge';
  checkboxState: 'checked' | 'unchecked' | 'skip' | 'skipped' | 'manualSkip';
};

type TStoredTaskTableData = Omit<TTaskTableData, 'rows' | 'cells'> & {
  rows: (
    | TTaskTableData['rows'][number]
    | (Omit<TTaskTableDataRow, 'role'> & { role: 'restGauge' })
  )[];
  cells: Record<
    string,
    Record<string, TTaskTableData['cells'][string][string] | TLegacyRestGaugeCell>
  >;
};

const EMPTY_DATA: TTaskTableData = {
  columns: [],
  rows: [],
  cells: {},
};

export function migrateLoadoTableData(data: TStoredTaskTableData): TTaskTableData {
  return {
    ...data,
    rows: data.rows.map((row) =>
      row.kind === 'data' && row.role === 'restGauge' ? { ...row, role: 'checkbox' } : row,
    ),
    cells: Object.fromEntries(
      Object.entries(data.cells).map(([rowId, cells]) => [
        rowId,
        Object.fromEntries(
          Object.entries(cells).map(([columnId, cell]) => [
            columnId,
            cell.role === 'restGauge'
              ? {
                  role: 'checkbox',
                  cycleKey: cell.cycleKey,
                  lastAccumulatedCycleKey: cell.lastAccumulatedCycleKey,
                  resetPeriod: cell.resetPeriod,
                  checkboxLabel: cell.checkboxLabel,
                  checkboxState: cell.checkboxState === 'checked' ? 'checked' : 'unchecked',
                }
              : cell,
          ]),
        ),
      ]),
    ),
  };
}

// Storage I/O
export function getLoadoTableData(): TTaskTableData {
  const base = storage.local.get<TStoredTaskTableData>(StorageKey.LOADO_TABLE, EMPTY_DATA);
  return syncCells(migrateLoadoTableData(base), SYNC_OPTIONS);
}

export function saveLoadoTableData(data: TTaskTableData): void {
  storage.local.set(StorageKey.LOADO_TABLE, data);
}
