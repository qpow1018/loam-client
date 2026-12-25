import { storage, StorageKey } from '@/utils/storage';

import type { TTaskTableData } from '@/types/taskTable';
import { TASK_TABLE_CYCLE_POLICIES } from '@/define/taskTable';
import { syncCells } from '@/app/lostark/loado/_util/taskTableCell';

import { syncRestGauge } from './restGauge';

const CYCLE_POLICY = TASK_TABLE_CYCLE_POLICIES.lostark;
const SYNC_OPTIONS = { cyclePolicy: CYCLE_POLICY, syncRestGauge };

const EMPTY_DATA: TTaskTableData = {
  columns: [],
  rows: [],
  cells: {},
};

function migrateRestGaugeCells(data: TTaskTableData): void {
  for (const row of Object.values(data.cells)) {
    for (const [columnId, cell] of Object.entries(row)) {
      if (cell.role !== 'restGauge') continue;

      const { restGaugeSkipThreshold, ...current } = cell as typeof cell & {
        restGaugeSkipThreshold?: number;
      };
      const storedState: string = current.checkboxState;
      row[columnId] = {
        ...current,
        checkboxState:
          storedState === 'skipped' || storedState === 'manualSkip'
            ? 'skip'
            : current.checkboxState,
        restGaugeUnavailableThreshold:
          current.restGaugeUnavailableThreshold ?? restGaugeSkipThreshold ?? 0,
      };
    }
  }
}

// Storage I/O
export function getLoadoTableData(): TTaskTableData {
  const base = storage.local.get<TTaskTableData>(StorageKey.LOADO_TABLE, EMPTY_DATA);
  migrateRestGaugeCells(base);
  return syncCells(base, SYNC_OPTIONS);
}

export function saveLoadoTableData(data: TTaskTableData): void {
  storage.local.set(StorageKey.LOADO_TABLE, data);
}
