import { describe, expect, it } from 'vitest';

import { TASK_TABLE_CYCLE_POLICIES } from '@/define/taskTable';
import type { TTaskTableCellValueEndContent, TTaskTableData } from '@/types/taskTable';
import { migrateLoadoTableData } from './loadoTableData';
import { changeCellRole, commitCellWrite, createEmptyCell, syncCells } from './taskTableCell';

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

  it('resets only completion at the next week and retains settings through backup migration', () => {
    const data: TTaskTableData = {
      columns: [{ id: 'character', name: '캐릭터' }],
      rows: [ROW],
      cells: { raid: { character: CELL } },
    };
    expect(migrateLoadoTableData(data)).toEqual(data);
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
