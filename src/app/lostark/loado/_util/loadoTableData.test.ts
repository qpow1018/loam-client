import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { TASK_TABLE_CYCLE_POLICIES } from '@/define/taskTable';
import { restoreBackupPayload } from '@/app/settings/_util/storageBackup';
import { StorageKey } from '@/utils/storage';

import { getLoadoTableData, migrateLoadoTableData, saveLoadoTableData } from './loadoTableData';
import { createEmptyCell } from './taskTableCell';

function createLegacyData(state: 'checked' | 'unchecked' | 'skip' | 'skipped' | 'manualSkip') {
  return {
    columns: [{ id: 'character', name: '테스트 캐릭터' }],
    rows: [
      {
        kind: 'data' as const,
        id: 'task',
        name: '기존 할일',
        role: 'restGauge' as const,
        resetPeriod: 'daily' as const,
        iconUrl: '/lostark/guardian.png',
      },
      { kind: 'divider' as const, id: 'divider' },
    ],
    cells: {
      task: {
        character: {
          role: 'restGauge' as const,
          cycleKey: '2026-12-25',
          lastAccumulatedCycleKey: '2026-12-25',
          resetPeriod: 'daily' as const,
          checkboxLabel: '  기존 라벨  ',
          checkboxState: state,
          restGauge: 40,
          restGaugeUnavailableThreshold: 60,
          restGaugeSkipThreshold: 20,
        },
      },
    },
  };
}

const saved = new Map<string, string>();

beforeEach(() => {
  saved.clear();
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-25T03:00:00Z'));
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
      removeItem: (key: string) => saved.delete(key),
    },
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('retired rest gauge migration', () => {
  it.each(['checked', 'unchecked', 'skip', 'skipped', 'manualSkip'] as const)(
    'converts %s while preserving the label and reset metadata',
    (state) => {
      const original = createLegacyData(state);
      const migrated = migrateLoadoTableData(original);

      expect(migrated.cells.task.character).toEqual({
        role: 'checkbox',
        cycleKey: '2026-12-25',
        lastAccumulatedCycleKey: '2026-12-25',
        resetPeriod: 'daily',
        checkboxLabel: '  기존 라벨  ',
        checkboxState: state === 'checked' ? 'checked' : 'unchecked',
      });
      expect(migrated.rows[0]).toEqual({ ...original.rows[0], role: 'checkbox' });
      expect(migrated.rows[1]).toEqual(original.rows[1]);
      expect(migrated.columns).toEqual(original.columns);
      expect(original.cells.task.character.role).toBe('restGauge');
      expect(migrateLoadoTableData(migrated)).toEqual(migrated);
    },
  );

  it('preserves independently configured cells and creates checkbox cells for new characters', () => {
    const original = createLegacyData('checked');
    const text = {
      role: 'text' as const,
      text: '유지할 메모',
      cycleKey: 'permanent',
      lastAccumulatedCycleKey: 'permanent',
      resetPeriod: 'permanent' as const,
    };
    const weekday = {
      role: 'weekdayContent' as const,
      checkboxState: 'checked' as const,
      checkboxLabel: '월드보스',
      weekdays: [0, 2, 4],
      cycleKey: '2026-12-25',
      lastAccumulatedCycleKey: '2026-12-25',
      resetPeriod: 'daily' as const,
    };
    const checkbox = {
      ...weekday,
      role: 'checkbox' as const,
    };
    const migrated = migrateLoadoTableData({
      ...original,
      cells: { task: { text, weekday, checkbox } },
    });
    expect(migrated.cells.task).toEqual({ text, weekday, checkbox });
    const row = migrated.rows[0];
    if (row.kind !== 'data') throw new Error('Expected a task row');
    expect(createEmptyCell(row, TASK_TABLE_CYCLE_POLICIES.lostark)).toMatchObject({
      role: 'checkbox',
      checkboxState: 'unchecked',
    });
  });

  it.each([1, 2, 3] as const)(
    'loads and saves converted cells after restoring a v%i backup',
    (version) => {
      restoreBackupPayload({
        app: 'loam-client',
        version,
        exportedAt: '2026-12-25T03:00:00Z',
        data: { [StorageKey.LOADO_TABLE]: createLegacyData('checked') },
      });
      const migrated = getLoadoTableData();
      expect(migrated.cells.task.character).toMatchObject({
        role: 'checkbox',
        checkboxState: 'checked',
        checkboxLabel: '  기존 라벨  ',
      });
      saveLoadoTableData(migrated);
      expect(saved.get(StorageKey.LOADO_TABLE)).not.toContain('restGauge');
      expect(getLoadoTableData()).toEqual(migrated);
    },
  );

  it('retains normal cycle resets after conversion', () => {
    saved.set(StorageKey.LOADO_TABLE, JSON.stringify(createLegacyData('checked')));
    vi.setSystemTime(new Date('2026-12-26T03:00:00Z'));
    expect(getLoadoTableData().cells.task.character).toMatchObject({
      role: 'checkbox',
      checkboxState: 'unchecked',
      checkboxLabel: '  기존 라벨  ',
      cycleKey: '2026-12-26',
    });
  });
});
