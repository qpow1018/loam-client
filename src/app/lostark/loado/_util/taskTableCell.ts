import type {
  TTaskTableCellRole,
  TTaskTableCellValue,
  TTaskTableCheckboxState,
  TTaskTableCyclePolicy,
  TTaskTableData,
  TTaskTableDataRow,
} from '@/types/taskTable';
import { getCurrentCycleKey } from '@/app/lostark/loado/_util/taskTableCycle';

type TSyncCellsOptions = {
  cyclePolicy: TTaskTableCyclePolicy;
};

const DEFAULT_END_CONTENT_SETTINGS = {
  raidMode: 'party',
  difficulty: 'normal',
  isGoldRewardEnabled: true,
} as const;

export function commitCellWrite<T extends TTaskTableCellValue>(
  updated: T,
  cyclePolicy: TTaskTableCyclePolicy,
): T {
  const cycleKey = getCurrentCycleKey(updated.resetPeriod, cyclePolicy);
  return { ...updated, cycleKey, lastAccumulatedCycleKey: cycleKey };
}

export function createEmptyCell(
  row: TTaskTableDataRow,
  cyclePolicy: TTaskTableCyclePolicy,
  now: Date = new Date(),
): TTaskTableCellValue {
  const cycleKey = getCurrentCycleKey(row.resetPeriod, cyclePolicy, now);
  const base = {
    cycleKey,
    lastAccumulatedCycleKey: cycleKey,
    resetPeriod: row.resetPeriod,
  };

  switch (row.role) {
    case 'text':
      return { ...base, role: 'text', text: '' };
    case 'endContent':
      return {
        ...base,
        ...DEFAULT_END_CONTENT_SETTINGS,
        role: 'endContent',
        checkboxState: 'unchecked',
        checkboxLabel: '',
      };
    case 'weekdayContent':
      return {
        ...base,
        role: 'weekdayContent',
        checkboxState: 'unchecked',
        checkboxLabel: '',
        weekdays: [],
      };
    case 'checkbox':
      return {
        ...base,
        role: 'checkbox',
        checkboxState: 'unchecked',
        checkboxLabel: '',
      };
  }
}

export function changeCellRole(
  cell: TTaskTableCellValue,
  newRole: TTaskTableCellRole,
): TTaskTableCellValue {
  if (cell.role === newRole) return cell;

  const base = {
    cycleKey: cell.cycleKey,
    lastAccumulatedCycleKey: cell.lastAccumulatedCycleKey,
    resetPeriod: cell.resetPeriod,
  };
  const checkboxState: TTaskTableCheckboxState =
    cell.role !== 'text' && cell.checkboxState === 'checked' ? 'checked' : 'unchecked';
  const checkboxLabel = cell.role === 'text' ? '' : cell.checkboxLabel;

  switch (newRole) {
    case 'text':
      return { ...base, role: 'text', text: '' };
    case 'endContent':
      return {
        ...base,
        ...DEFAULT_END_CONTENT_SETTINGS,
        role: 'endContent',
        checkboxState,
        checkboxLabel,
      };
    case 'weekdayContent':
      return {
        ...base,
        role: 'weekdayContent',
        checkboxState,
        checkboxLabel,
        weekdays: [],
      };
    case 'checkbox':
      return { ...base, role: 'checkbox', checkboxState, checkboxLabel };
  }
}

export function syncCells(
  state: TTaskTableData,
  options: TSyncCellsOptions,
  now: Date = new Date(),
): TTaskTableData {
  const { cyclePolicy } = options;
  let changed = false;
  const nextCells: typeof state.cells = {};

  for (const row of state.rows) {
    if (row.kind !== 'data') {
      const existing = state.cells[row.id];
      if (existing) nextCells[row.id] = existing;
      continue;
    }

    const rowCells = state.cells[row.id] ?? {};
    const colIds = new Set(state.columns.map((col) => col.id));
    const nextRow: Record<string, TTaskTableCellValue> = {};
    let rowChanged = Object.keys(rowCells).some((colId) => !colIds.has(colId));

    for (const col of state.columns) {
      const cell = rowCells[col.id] ?? createEmptyCell(row, cyclePolicy, now);
      if (rowCells[col.id] === undefined) rowChanged = true;

      const currentCycleKey = getCurrentCycleKey(cell.resetPeriod, cyclePolicy, now);
      if (cell.lastAccumulatedCycleKey === currentCycleKey) {
        nextRow[col.id] = cell;
        continue;
      }

      nextRow[col.id] = syncCell(cell, currentCycleKey);
      rowChanged = true;
    }

    if (rowChanged) {
      changed = true;
      nextCells[row.id] = nextRow;
    } else {
      nextCells[row.id] = rowCells;
    }
  }

  if (!changed) return state;
  return { ...state, cells: nextCells };
}

function syncCell(cell: TTaskTableCellValue, currentCycleKey: string): TTaskTableCellValue {
  switch (cell.role) {
    case 'checkbox':
    case 'endContent':
    case 'weekdayContent':
      return {
        ...cell,
        checkboxState: 'unchecked',
        cycleKey: currentCycleKey,
        lastAccumulatedCycleKey: currentCycleKey,
      };
    case 'text':
      return {
        ...cell,
        text: '',
        cycleKey: currentCycleKey,
        lastAccumulatedCycleKey: currentCycleKey,
      };
  }
}
