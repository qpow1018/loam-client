import { assert, it } from 'vitest';

import { CLEAR_GOLD_REWARDS } from '@/app/lostark/clear-gold/_define/clearGoldRewards';
import type { TCombatGoldOptions } from '@/app/lostark/clear-gold/_type/clearGold';
import {
  calculateClearGoldSummary,
  createCombatGoldRows,
  createCombatGoldComparisonRows,
  formatGold,
} from './clearGold';

const DEFAULT_OPTIONS: TCombatGoldOptions = {
  mode: 'all',
  priority: 'tradableGold',
  isNightmareExcluded: true,
};

it('sums general and bound gold and handles empty gates', () => {
  assert.deepEqual(calculateClearGoldSummary([]), { tradableGold: 0, boundGold: 0, totalGold: 0 });
  assert.deepEqual(
    calculateClearGoldSummary([
      { name: '1관문', tradableGold: 1000, boundGold: 2000 },
      { name: '2관문', tradableGold: 1500, boundGold: 500 },
    ]),
    { tradableGold: 2500, boundGold: 2500, totalGold: 5000 },
  );
  assert.equal(formatGold(11500), '11,500');
});

it('merges unchanged recommendations into continuous descending power ranges', () => {
  const rows = createCombatGoldRows(CLEAR_GOLD_REWARDS, DEFAULT_OPTIONS);
  const row = rows.find((item) => item.minCombatPower === 3400)!;
  assert.equal(row.maxCombatPower, 4399);
  assert.equal(row.totalGold, 92000);
  assert.equal(row.tradableGold, 35500);
  assert.equal(row.boundGold, 56500);
  assert.deepEqual(
    row.raids.map((raid) => raid.difficultyId),
    ['belgardin-party-hard', 'serka-party-hard'],
  );
  assert.equal(rows[0].maxCombatPower, null);
  assert.equal(rows.at(-1)?.minCombatPower, 1000);
  for (let index = 1; index < rows.length; index++) {
    assert.equal(rows[index].maxCombatPower, rows[index - 1].minCombatPower - 1);
    const ids = (rowIndex: number) => rows[rowIndex].raids.map((raid) => raid.difficultyId).sort();
    assert.notDeepEqual(ids(index), ids(index - 1));
  }
});

it('changes the recommendation at the exact combat power threshold for total gold', () => {
  const rows = createCombatGoldRows(CLEAR_GOLD_REWARDS, {
    ...DEFAULT_OPTIONS,
    priority: 'totalGold',
  });
  const row = rows.find((item) => item.minCombatPower === 3900)!;
  assert.equal(row.totalGold, 100000);
  assert.equal(row.maxCombatPower, 4399);
  assert.deepEqual(
    row.raids.map((raid) => raid.contentId),
    ['belgardin', 'cathedral'],
  );
});

it('allows one raid below the second unlock and no raids below the first unlock', () => {
  const allRows = createCombatGoldRows(CLEAR_GOLD_REWARDS, DEFAULT_OPTIONS);
  const lowest = allRows.at(-1)!;
  assert.equal(lowest.maxCombatPower, 1249);
  assert.equal(lowest.raids.length, 1);
  assert.equal(lowest.totalGold, 30000);
  const partyRows = createCombatGoldRows(CLEAR_GOLD_REWARDS, { ...DEFAULT_OPTIONS, mode: 'party' });
  assert.equal(partyRows.at(-1)?.minCombatPower, 2350);
  assert.equal(partyRows.at(-1)?.raids.length, 1);
  assert.deepEqual(createCombatGoldRows([], DEFAULT_OPTIONS), []);
});

it('includes nightmare only when requested and never in companion-only recommendations', () => {
  const excluded = createCombatGoldRows(CLEAR_GOLD_REWARDS, DEFAULT_OPTIONS);
  assert(
    !excluded.flatMap((row) => row.raids).some((raid) => raid.difficultyName === '나이트메어'),
  );
  const included = createCombatGoldRows(CLEAR_GOLD_REWARDS, {
    ...DEFAULT_OPTIONS,
    isNightmareExcluded: false,
  });
  assert.equal(included[0].minCombatPower, 8800);
  assert.equal(included[0].totalGold, 139000);
  assert.equal(included[0].tradableGold, 123000);
  assert.equal(included[0].boundGold, 16000);
  const companion = createCombatGoldRows(CLEAR_GOLD_REWARDS, {
    ...DEFAULT_OPTIONS,
    mode: 'companion',
    isNightmareExcluded: false,
  });
  assert(companion.every((row) => row.tradableGold === 0));
  assert.equal(companion[0].totalGold, 112000);
});

for (const mode of ['all', 'party', 'companion'] as const) {
  for (const priority of ['tradableGold', 'totalGold'] as const) {
    for (const isNightmareExcluded of [true, false]) {
      it(`maximizes ${priority} for ${mode}, nightmare excluded=${isNightmareExcluded}, without duplicate content`, () => {
        const options = { mode, priority, isNightmareExcluded };
        const rows = createCombatGoldRows(CLEAR_GOLD_REWARDS, options);
        const candidates = CLEAR_GOLD_REWARDS.flatMap((content) =>
          content.difficulties.map((difficulty) => ({
            contentId: content.id,
            ...difficulty,
            ...calculateClearGoldSummary(difficulty.gates),
          })),
        ).filter(
          (raid) =>
            (mode === 'all' || raid.mode === mode) &&
            (!isNightmareExcluded || raid.name !== '나이트메어'),
        );
        const powers = new Set(
          candidates.flatMap((raid) => [raid.minCombatPower - 1, raid.minCombatPower]),
        );
        powers.add(10000);
        for (const power of powers) {
          const eligible = candidates.filter((raid) => raid.minCombatPower <= power);
          const row = rows.find(
            (item) =>
              item.minCombatPower <= power &&
              (item.maxCombatPower === null || item.maxCombatPower >= power),
          );
          if (eligible.length === 0) {
            assert.equal(row, undefined);
            continue;
          }
          assert(row);
          assert(row.raids.length <= 2);
          assert.equal(new Set(row.raids.map((raid) => raid.contentId)).size, row.raids.length);
          assert(
            row.raids.every(
              (raid) =>
                raid.minCombatPower <= power &&
                eligible.some((item) => item.id === raid.difficultyId),
            ),
          );
          const scores = eligible.flatMap((a) => [
            a[priority],
            ...eligible
              .filter((b) => b.contentId !== a.contentId)
              .map((b) => a[priority] + b[priority]),
          ]);
          assert.equal(row[priority], Math.max(...scores));
          assert.equal(row.totalGold, row.tradableGold + row.boundGold);
        }
      });
    }
  }
}

it('aligns both strategies at every recommendation change, including total-only thresholds', () => {
  for (const mode of ['all', 'party', 'companion'] as const) {
    for (const isNightmareExcluded of [true, false]) {
      const options = { mode, isNightmareExcluded };
      const rows = createCombatGoldComparisonRows(CLEAR_GOLD_REWARDS, options);
      const tradable = createCombatGoldRows(CLEAR_GOLD_REWARDS, {
        ...options,
        priority: 'tradableGold',
      });
      const total = createCombatGoldRows(CLEAR_GOLD_REWARDS, { ...options, priority: 'totalGold' });
      assert.deepEqual(
        rows.map((row) => row.minCombatPower),
        [...new Set([...tradable, ...total].map((row) => row.minCombatPower))].sort(
          (a, b) => b - a,
        ),
      );
      for (const row of rows) {
        assert.deepEqual(
          row.tradable,
          tradable.find((item) => item.minCombatPower <= row.minCombatPower),
        );
        assert.deepEqual(
          row.total,
          total.find((item) => item.minCombatPower <= row.minCombatPower),
        );
      }
    }
  }
  const row3900 = createCombatGoldComparisonRows(CLEAR_GOLD_REWARDS, {
    mode: 'all',
    isNightmareExcluded: true,
  }).find((row) => row.minCombatPower === 3900)!;
  assert.equal(row3900.tradable.totalGold, 92000);
  assert.equal(row3900.total.totalGold, 100000);
  assert.deepEqual(
    createCombatGoldComparisonRows([], { mode: 'all', isNightmareExcluded: false }),
    [],
  );
});
