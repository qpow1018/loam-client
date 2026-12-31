import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { restoreBackupPayload } from '@/app/settings/_util/storageBackup';
import { resetStorageTarget } from '@/app/settings/_util/storageReset';
import { storage, StorageKey } from './storage';
import { saveLoadoTableData, subscribeLoadoTableData } from './loadoTableData';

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
