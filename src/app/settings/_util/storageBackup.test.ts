import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { StorageKey } from '@/utils/storage';

import { createBackupPayload, isBackupPayload, restoreBackupPayload } from './storageBackup';

const TABLE = { rows: [], columns: [], cells: {} };
const MEMOS = { memos: [{ id: 'memo', content: '테스트 메모' }] };
const LEGACY_MAPLE_KEY = 'mapledo-table-state';
const saved = new Map<string, string>();

beforeEach(() => {
  saved.clear();
  saved.set(LEGACY_MAPLE_KEY, 'existing maple data');
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
      removeItem: (key: string) => saved.delete(key),
    },
  });
});

afterEach(() => vi.unstubAllGlobals());

describe('storage backup', () => {
  it.each([1, 2, 3] as const)('restores Loado data from v%i', (version) => {
    const backup = {
      app: 'loam-client',
      version,
      exportedAt: '2026-12-19T00:00:00Z',
      data: {
        [StorageKey.LOADO_TABLE]: TABLE,
        [StorageKey.LOADO_MEMOS]: MEMOS,
        ...(version === 2 && { [LEGACY_MAPLE_KEY]: 'maple backup data' }),
      },
    } as const;

    expect(isBackupPayload(backup)).toBe(true);
    restoreBackupPayload(backup);

    expect(saved.get(StorageKey.LOADO_TABLE)).toBe(JSON.stringify(TABLE));
    expect(saved.get(StorageKey.LOADO_MEMOS)).toBe(JSON.stringify(MEMOS));
    expect(saved.get(LEGACY_MAPLE_KEY)).toBe('existing maple data');
  });

  it('exports only Loado data in v3', () => {
    saved.set(StorageKey.LOADO_TABLE, JSON.stringify(TABLE));
    saved.set(StorageKey.LOADO_MEMOS, JSON.stringify(MEMOS));

    expect(createBackupPayload()).toMatchObject({ version: 3 });
    expect(createBackupPayload().data).toEqual({
      [StorageKey.LOADO_TABLE]: TABLE,
      [StorageKey.LOADO_MEMOS]: MEMOS,
    });
  });
});

it('round-trips combat power and its timestamp in table backups', () => {
  const table = {
    ...TABLE,
    columns: [
      {
        id: 'character',
        name: '캐릭터',
        combatPower: '123,456.78',
        combatPowerUpdatedAt: '2026-12-31T00:00:00.000Z',
      },
    ],
  };
  saved.set(StorageKey.LOADO_TABLE, JSON.stringify(table));
  const backup = createBackupPayload();
  saved.delete(StorageKey.LOADO_TABLE);
  restoreBackupPayload(backup);
  expect(JSON.parse(saved.get(StorageKey.LOADO_TABLE)!)).toEqual(table);
});
