import type {
  TTaskTableCellRole,
  TTaskTableCellValue,
  TTaskTableCheckboxState,
  TTaskTableColumn,
  TTaskTableCyclePolicy,
  TTaskTableData,
  TTaskTableDataRow,
  TTaskTableResetPeriod,
  TTaskTableRow,
} from '@/types/taskTable';

type TSyncCellsOptions = {
  cyclePolicy: TTaskTableCyclePolicy;
};

const DEFAULT_END_CONTENT_SETTINGS = {
  raidMode: 'party',
  difficulty: 'normal',
  isGoldRewardEnabled: true,
} as const;

export function addColumn(
  data: TTaskTableData,
  next: TTaskTableColumn,
  cyclePolicy: TTaskTableCyclePolicy,
): TTaskTableData {
  const nextCells = { ...data.cells };
  for (const row of data.rows) {
    if (row.kind !== 'data') continue;
    nextCells[row.id] = {
      ...(nextCells[row.id] ?? {}),
      [next.id]: createEmptyCell(row, cyclePolicy),
    };
  }

  return { ...data, columns: [...data.columns, next], cells: nextCells };
}

export function updateColumn(data: TTaskTableData, next: TTaskTableColumn): TTaskTableData {
  if (!data.columns.some((column) => column.id === next.id)) return data;
  return {
    ...data,
    columns: data.columns.map((column) => (column.id === next.id ? next : column)),
  };
}

export function deleteColumn(data: TTaskTableData, columnId: string): TTaskTableData {
  const nextCells: typeof data.cells = {};
  for (const [rowId, rowCells] of Object.entries(data.cells)) {
    const { [columnId]: _removed, ...rest } = rowCells;
    if (Object.keys(rest).length > 0) nextCells[rowId] = rest;
  }

  return {
    ...data,
    columns: data.columns.filter((column) => column.id !== columnId),
    cells: nextCells,
  };
}

export function reorderColumns(data: TTaskTableData, columns: TTaskTableColumn[]): TTaskTableData {
  return { ...data, columns };
}

export function addRow(
  data: TTaskTableData,
  next: TTaskTableRow,
  cyclePolicy: TTaskTableCyclePolicy,
): TTaskTableData {
  if (next.kind !== 'data') return { ...data, rows: [...data.rows, next] };

  const nextRowCells: Record<string, TTaskTableCellValue> = {};
  for (const column of data.columns) {
    nextRowCells[column.id] = createEmptyCell(next, cyclePolicy);
  }

  return {
    ...data,
    rows: [...data.rows, next],
    cells: { ...data.cells, [next.id]: nextRowCells },
  };
}

export function updateRow(data: TTaskTableData, next: TTaskTableRow): TTaskTableData {
  if (!data.rows.some((row) => row.id === next.id)) return data;
  return {
    ...data,
    rows: data.rows.map((row) => (row.id === next.id ? next : row)),
  };
}

export function deleteRow(data: TTaskTableData, rowId: string): TTaskTableData {
  const nextCells = { ...data.cells };
  delete nextCells[rowId];

  return {
    ...data,
    rows: data.rows.filter((row) => row.id !== rowId),
    cells: nextCells,
  };
}

export function reorderRows(data: TTaskTableData, rows: TTaskTableRow[]): TTaskTableData {
  return { ...data, rows };
}

export function updateCell(
  data: TTaskTableData,
  rowId: string,
  columnId: string,
  next: TTaskTableCellValue,
): TTaskTableData {
  const previousRow = data.cells[rowId] ?? {};
  return {
    ...data,
    cells: {
      ...data.cells,
      [rowId]: { ...previousRow, [columnId]: next },
    },
  };
}

export function parseCombatPower(value: string | undefined): number | null {
  if (!value?.trim()) return null;
  const numericValue = Number(value.replaceAll(',', ''));
  return Number.isFinite(numericValue) && numericValue >= 0 ? numericValue : null;
}

// 요청 이후 변경된 할일·정렬·캐릭터를 보존하고, 요청 당시의 캐릭터 열만 갱신한다.
export function applyCombatPowerUpdate(
  data: TTaskTableData,
  targets: TTaskTableData['columns'],
  combatPower: string,
  updatedAt: string,
): TTaskTableData {
  const nextPower = parseCombatPower(combatPower);
  if (nextPower === null) return data;

  return {
    ...data,
    columns: data.columns.map((column) =>
      targets.some((target) => target.id === column.id && target.name === column.name)
        ? { ...column, combatPower, combatPowerUpdatedAt: updatedAt }
        : column,
    ),
  };
}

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

function shiftToCycleDate(now: Date, policy: TTaskTableCyclePolicy): Date {
  const localTime = now.getTime() + policy.utcOffsetMinutes * 60 * 1000;
  const cycleTime = localTime - policy.dailyResetHour * 60 * 60 * 1000;
  return new Date(cycleTime);
}

function formatYmd(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function alignToWeeklyReset(date: Date, weeklyResetDay: number): Date {
  const offset = (date.getUTCDay() - weeklyResetDay + 7) % 7;
  const result = new Date(date.getTime());
  result.setUTCDate(date.getUTCDate() - offset);
  return result;
}

function alignToMonthlyReset(date: Date): Date {
  const result = new Date(date.getTime());
  result.setUTCDate(1);
  return result;
}

export function getCurrentCycleKey(
  resetPeriod: TTaskTableResetPeriod,
  policy: TTaskTableCyclePolicy,
  now: Date = new Date(),
): string {
  if (resetPeriod === 'permanent') return 'permanent';

  const cycleDate = shiftToCycleDate(now, policy);

  switch (resetPeriod) {
    case 'daily':
      return formatYmd(cycleDate);
    case 'weekly':
      return formatYmd(alignToWeeklyReset(cycleDate, policy.weeklyResetDay));
    case 'monthly':
      return formatYmd(alignToMonthlyReset(cycleDate));
  }
}

export function isWeekdayActive(
  weekdays: number[],
  policy: TTaskTableCyclePolicy,
  now: Date = new Date(),
): boolean {
  if (weekdays.length === 0) return true;

  const cycleDate = shiftToCycleDate(now, policy);
  const mondayBasedDay = (cycleDate.getUTCDay() + 6) % 7;
  return weekdays.includes(mondayBasedDay);
}
