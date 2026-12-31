import { storage, StorageKey } from '@/utils/storage';
import { isClient } from '@/utils/common';

import type { TTaskTableData } from '@/types/taskTable';
import { TASK_TABLE_CYCLE_POLICIES } from '@/define/taskTable';
import { syncCells } from '@/utils/taskTableCell';

const CYCLE_POLICY = TASK_TABLE_CYCLE_POLICIES.lostark;
const SYNC_OPTIONS = { cyclePolicy: CYCLE_POLICY };

const EMPTY_DATA: TTaskTableData = {
  columns: [],
  rows: [],
  cells: {},
};

const listeners = new Set<() => void>();

export function notifyLoadoTableDataChange(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeLoadoTableData(onChange: () => void): () => void {
  if (!isClient()) return () => {};
  listeners.add(onChange);

  function handleStorage(event: StorageEvent) {
    if (
      event.storageArea === window.localStorage &&
      (event.key === StorageKey.LOADO_TABLE || event.key === null)
    ) {
      onChange();
    }
  }

  window.addEventListener('storage', handleStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', handleStorage);
  };
}

// Storage I/O
export function getLoadoTableData(): TTaskTableData {
  const base = storage.local.get<TTaskTableData>(StorageKey.LOADO_TABLE, EMPTY_DATA);
  return syncCells(base, SYNC_OPTIONS);
}

export function saveLoadoTableData(data: TTaskTableData): void {
  storage.local.set(StorageKey.LOADO_TABLE, data);
  notifyLoadoTableDataChange();
}

// 요청 이후 변경된 할일·정렬·캐릭터를 보존하고, 요청 당시의 캐릭터 열만 갱신한다.
export function applyCombatPowerUpdate(
  data: TTaskTableData,
  targets: TTaskTableData['columns'],
  combatPower: string,
  updatedAt: string,
): TTaskTableData {
  return {
    ...data,
    columns: data.columns.map((column) =>
      targets.some((target) => target.id === column.id && target.name === column.name)
        ? { ...column, combatPower, combatPowerUpdatedAt: updatedAt }
        : column,
    ),
  };
}
