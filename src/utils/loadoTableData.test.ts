import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { TTaskTableData } from '@/types/taskTable';

import { restoreBackupPayload } from '@/app/settings/_util/storageBackup';
import { resetStorageTarget } from '@/app/settings/_util/storageReset';
import { storage, StorageKey } from './storage';
import {
  applyCombatPowerUpdate,
  saveLoadoTableData,
  subscribeLoadoTableData,
} from './loadoTableData';

const UPDATED_AT = '2026-12-31T00:00:00.000Z';

describe('combat power updates', () => {
  it('merges into the latest table without replacing tasks or other characters', () => {
    const data: TTaskTableData = {
      columns: [
        { id: 'b', name: '다른 캐릭터', combatPower: '100' },
        { id: 'a', name: '대상 캐릭터', imageUrl: '/class.png' },
        { id: 'duplicate', name: '대상 캐릭터' },
      ],
      rows: [
        { id: 'task', kind: 'data', name: '추가한 할일', role: 'text', resetPeriod: 'permanent' },
      ],
      cells: {
        task: {
          a: {
            role: 'text',
            text: '갱신 중 수정한 메모',
            cycleKey: 'permanent',
            lastAccumulatedCycleKey: 'permanent',
            resetPeriod: 'permanent',
          },
        },
      },
    };
    const result = applyCombatPowerUpdate(
      data,
      data.columns.filter((column) => column.name === '대상 캐릭터'),
      '123,456.78',
      UPDATED_AT,
    );

    expect(result.columns.map((column) => column.id)).toEqual(['b', 'a', 'duplicate']);
    expect(result.columns[0]).toBe(data.columns[0]);
    expect(result.columns[1]).toMatchObject({
      imageUrl: '/class.png',
      combatPower: '123,456.78',
      combatPowerUpdatedAt: UPDATED_AT,
    });
    expect(result.columns[2]).toMatchObject({ combatPower: '123,456.78' });
    expect(result.rows).toBe(data.rows);
    expect(result.cells).toBe(data.cells);
    expect(data.columns[1].combatPower).toBeUndefined();
  });

  it('does not restore deleted columns or overwrite a replacement character', () => {
    const targets = [
      { id: 'deleted', name: '삭제한 캐릭터' },
      { id: 'replaced', name: '기존 캐릭터' },
    ];
    const latest: TTaskTableData = {
      columns: [{ id: 'replaced', name: '새 캐릭터' }],
      rows: [],
      cells: {},
    };

    expect(applyCombatPowerUpdate(latest, targets, '999', UPDATED_AT)).toEqual(latest);
  });
});

describe('Loado table subscriptions', () => {
  const saved = new Map<string, string>();

  beforeEach(() => {
    saved.clear();
    const browser = new EventTarget();
    Object.assign(browser, {
      localStorage: {
        getItem: (key: string) => saved.get(key) ?? null,
        setItem: (key: string, value: string) => saved.set(key, value),
        removeItem: (key: string) => saved.delete(key),
      },
    });
    vi.stubGlobal('window', browser);
  });

  afterEach(() => vi.unstubAllGlobals());

  it('notifies table consumers on saves and resets, and supports unsubscribe', () => {
    const table = vi.fn();
    const panel = vi.fn();
    const unsubscribeTable = subscribeLoadoTableData(table);
    const unsubscribePanel = subscribeLoadoTableData(panel);
    try {
      storage.local.set(StorageKey.LOADO_MEMOS, {});
      expect(table).not.toHaveBeenCalled();
      saveLoadoTableData({ columns: [], rows: [], cells: {} });
      expect(table).toHaveBeenCalledTimes(1);
      expect(panel).toHaveBeenCalledTimes(1);
      unsubscribeTable();
      resetStorageTarget('loado');
      expect(table).toHaveBeenCalledTimes(1);
      expect(panel).toHaveBeenCalledTimes(2);
    } finally {
      unsubscribeTable();
      unsubscribePanel();
    }
  });

  it('notifies after backup restore, but not after resetting only memos', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeLoadoTableData(listener);
    try {
      resetStorageTarget('loadoMemo');
      expect(listener).not.toHaveBeenCalled();
      restoreBackupPayload({
        app: 'loam-client',
        version: 3,
        exportedAt: '2026-12-31T00:00:00.000Z',
        data: { [StorageKey.LOADO_TABLE]: { columns: [], rows: [], cells: {} } },
      });
      expect(listener).toHaveBeenCalledTimes(1);
    } finally {
      unsubscribe();
    }
  });

  it('notifies on another tab changing or clearing the same storage', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeLoadoTableData(listener);
    try {
      for (const key of [StorageKey.LOADO_MEMOS, StorageKey.LOADO_TABLE, null]) {
        const event = Object.assign(new Event('storage'), {
          key,
          storageArea: window.localStorage,
        });
        window.dispatchEvent(event);
      }
      expect(listener).toHaveBeenCalledTimes(2);
    } finally {
      unsubscribe();
    }
  });
});
