'use client';

import { useMemo, useSyncExternalStore } from 'react';
import type { Dispatch, SetStateAction } from 'react';

import type { TTaskTableData } from '@/types/taskTable';
import {
  getLoadoTableData,
  saveLoadoTableData,
  subscribeLoadoTableData,
} from '@/utils/loadoTableData';

function getSnapshot() {
  return JSON.stringify(getLoadoTableData());
}

function getServerSnapshot() {
  return null;
}

function setLoadoTableData(action: SetStateAction<TTaskTableData>) {
  const previous = getLoadoTableData();
  saveLoadoTableData(typeof action === 'function' ? action(previous) : action);
}

export function useLoadoTableData(): [
  TTaskTableData | null,
  Dispatch<SetStateAction<TTaskTableData>>,
] {
  const snapshot = useSyncExternalStore(subscribeLoadoTableData, getSnapshot, getServerSnapshot);
  const data = useMemo(
    () => (snapshot === null ? null : (JSON.parse(snapshot) as TTaskTableData)),
    [snapshot],
  );

  return [data, setLoadoTableData];
}
