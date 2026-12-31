import { assert, it } from 'vitest';

import { CLEAR_GOLD_REWARDS } from '@/define/clearGoldRewards';
import { calculateClearGoldSummary } from '@/utils/clearGold';

it('matches official combat power, tradable gold, bound gold and extra reward totals for all 17 mode/difficulty combinations', () => {
  const actual = CLEAR_GOLD_REWARDS.flatMap((content) =>
    content.difficulties.map((difficulty) => {
      const summary = calculateClearGoldSummary(difficulty.gates);
      return [
        difficulty.id,
        difficulty.minCombatPower,
        summary.tradableGold,
        summary.boundGold,
        difficulty.gates.reduce((total, gate) => total + gate.extraRewardCost, 0),
      ];
    }),
  );
  assert.deepEqual(actual, [
    ['belgardin-party-hard', 3400, 25000, 25000, 16000],
    ['belgardin-party-master', 5700, 46500, 15500, 19840],
    ['belgardin-party-nightmare', 8800, 75000, 0, 24000],
    ['belgardin-companion-normal', 2000, 0, 40000, 12800],
    ['belgardin-companion-hard', 3400, 0, 50000, 16000],
    ['belgardin-companion-master', 5700, 0, 62000, 19840],
    ['serka-party-hard', 2650, 10500, 31500, 13440],
    ['serka-party-master', 4400, 25000, 25000, 16000],
    ['serka-party-nightmare', 6900, 48000, 16000, 20480],
    ['serka-companion-normal', 1250, 0, 30000, 9600],
    ['serka-companion-hard', 2650, 0, 42000, 13440],
    ['serka-companion-master', 4400, 0, 50000, 16000],
    ['cathedral-party-hard', 2350, 0, 40000, 12800],
    ['cathedral-party-master', 3900, 0, 50000, 16000],
    ['cathedral-companion-normal', 1000, 0, 30000, 9600],
    ['cathedral-companion-hard', 2350, 0, 40000, 12800],
    ['cathedral-companion-master', 3900, 0, 50000, 16000],
  ]);
});
