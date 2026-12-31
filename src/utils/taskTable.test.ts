import { describe, expect, it } from 'vitest';

import { TASK_TABLE_CYCLE_POLICIES } from '@/define/loado';
import type { TTaskTableCellValueEndContent, TTaskTableData } from '@/types/taskTable';
import {
  applyCombatPowerUpdate,
  changeCellRole,
  commitCellWrite,
  createEmptyCell,
  parseCombatPower,
  syncCells,
} from '@/utils/taskTable';

const POLICY = TASK_TABLE_CYCLE_POLICIES.lostark;
const ROW = {
  kind: 'data',
  id: 'raid',
  name: '지평의 성당',
  role: 'endContent',
  resetPeriod: 'weekly',
} as const;
const CELL: TTaskTableCellValueEndContent = {
  role: 'endContent',
  cycleKey: '2026-12-23',
  lastAccumulatedCycleKey: '2026-12-23',
  resetPeriod: 'weekly',
  checkboxState: 'checked',
  checkboxLabel: '추가 보상',
  raidMode: 'companion',
  difficulty: 'master',
  isGoldRewardEnabled: false,
};

describe('end content cells', () => {
  it('creates an unchecked end content cell from the task default', () => {
    expect(createEmptyCell(ROW, POLICY, new Date('2026-12-25T03:00:00Z'))).toEqual({
      ...CELL,
      checkboxState: 'unchecked',
      checkboxLabel: '',
      raidMode: 'party',
      difficulty: 'normal',
      isGoldRewardEnabled: true,
    });
  });

  it('preserves label, completion and cycle metadata when converting a checkbox', () => {
    const checkbox = { ...CELL, role: 'checkbox' as const };
    const converted = changeCellRole(checkbox, 'endContent');
    expect(converted).toMatchObject({
      role: 'endContent',
      checkboxState: 'checked',
      checkboxLabel: CELL.checkboxLabel,
      cycleKey: CELL.cycleKey,
      lastAccumulatedCycleKey: CELL.lastAccumulatedCycleKey,
      resetPeriod: CELL.resetPeriod,
      raidMode: 'party',
      difficulty: 'normal',
      isGoldRewardEnabled: true,
    });
    expect(changeCellRole(CELL, 'endContent')).toBe(CELL);
    expect(changeCellRole(CELL, 'checkbox')).toEqual({
      role: 'checkbox',
      checkboxState: 'checked',
      checkboxLabel: CELL.checkboxLabel,
      cycleKey: CELL.cycleKey,
      lastAccumulatedCycleKey: CELL.lastAccumulatedCycleKey,
      resetPeriod: CELL.resetPeriod,
    });
  });

  it('toggles completion without changing raid and gold settings', () => {
    const updated = commitCellWrite({ ...CELL, checkboxState: 'unchecked' }, POLICY);
    expect(updated).toMatchObject({
      checkboxState: 'unchecked',
      checkboxLabel: CELL.checkboxLabel,
      raidMode: 'companion',
      difficulty: 'master',
      isGoldRewardEnabled: false,
    });
  });

  it('resets only completion at the next week and retains settings', () => {
    const data: TTaskTableData = {
      columns: [{ id: 'character', name: '캐릭터' }],
      rows: [ROW],
      cells: { raid: { character: CELL } },
    };
    expect(syncCells(data, { cyclePolicy: POLICY }, new Date('2026-12-25T03:00:00Z'))).toBe(data);
    const next = syncCells(data, { cyclePolicy: POLICY }, new Date('2026-12-30T03:00:00Z'));
    expect(next.cells.raid.character).toEqual({
      ...CELL,
      checkboxState: 'unchecked',
      cycleKey: '2026-12-30',
      lastAccumulatedCycleKey: '2026-12-30',
    });
  });

  it('allows three raid cells with independent gold selection', () => {
    const data: TTaskTableData = {
      columns: [{ id: 'character', name: '캐릭터' }],
      rows: ['cathedral', 'serka', 'belgardin'].map((id) => ({ ...ROW, id })),
      cells: {
        cathedral: { character: CELL },
        serka: { character: { ...CELL, raidMode: 'party', isGoldRewardEnabled: true } },
        belgardin: {
          character: {
            ...CELL,
            raidMode: 'party',
            difficulty: 'hard',
            isGoldRewardEnabled: true,
          },
        },
      },
    };
    const next = syncCells(data, { cyclePolicy: POLICY }, new Date('2026-12-25T03:00:00Z'));
    expect(next.cells).toEqual(data.cells);
    expect(next.rows).toHaveLength(3);
  });
});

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

describe('combat power parsing', () => {
  it.each([
    ['8,769.95', 8769.95],
    [' 9,000 ', 9000],
    ['0', 0],
    [undefined, null],
    ['', null],
    ['invalid', null],
    ['-1', null],
  ] as const)('parses %s for comparison', (value, expected) => {
    expect(parseCombatPower(value)).toBe(expected);
  });
});

it.each(['invalid'])(
  'does not replace stored combat power with an invalid value %s',
  (combatPower) => {
    const data: TTaskTableData = {
      columns: [
        {
          id: 'character',
          name: '캐릭터',
          combatPower: '8,788.25',
          combatPowerUpdatedAt: '2026-12-31T00:00:00.000Z',
        },
      ],
      rows: [],
      cells: {},
    };
    const targets = [{ id: 'character', name: '캐릭터', combatPower: '8,000' }];
    expect(applyCombatPowerUpdate(data, targets, combatPower, '2026-12-31T01:00:00.000Z')).toEqual(
      data,
    );
  },
);

it('allows applying an explicitly selected lower combat power', () => {
  const data: TTaskTableData = {
    columns: [{ id: 'character', name: '캐릭터', combatPower: '9,000' }],
    rows: [],
    cells: {},
  };
  expect(applyCombatPowerUpdate(data, data.columns, '8,700', UPDATED_AT).columns[0]).toMatchObject({
    combatPower: '8,700',
    combatPowerUpdatedAt: UPDATED_AT,
  });
});

it('allows applying an unchanged combat power and updates its timestamp', () => {
  const data: TTaskTableData = {
    columns: [
      {
        id: 'character',
        name: '캐릭터',
        combatPower: '8,700',
        combatPowerUpdatedAt: '2026-12-30T00:00:00.000Z',
      },
    ],
    rows: [],
    cells: {},
  };
  expect(applyCombatPowerUpdate(data, data.columns, '8,700', UPDATED_AT).columns[0]).toMatchObject({
    combatPower: '8,700',
    combatPowerUpdatedAt: UPDATED_AT,
  });
});
