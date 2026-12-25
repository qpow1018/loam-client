import { assert, it as test } from 'vitest';

import { CLEAR_GOLD_CATEGORIES } from '@/app/lostark/clear-gold/_define/clearGoldContents';
import type { TClearGoldCategory, TClearGoldGate } from '@/app/lostark/clear-gold/_type/clearGold';
import {
  calculateClearGoldSummary,
  calculateLevelGoldRaidSummary,
  createLevelGoldRows,
  formatGold,
} from '@/app/lostark/clear-gold/_util/clearGold';

test('returns zero totals for empty gates', () => {
  assert.deepEqual(calculateClearGoldSummary([]), {
    tradableGold: 0,
    boundGold: 0,
    totalGold: 0,
  });
});

test('sums tradable and bound gold separately and together', () => {
  const gates: readonly TClearGoldGate[] = [
    { name: '1관문', tradableGold: 1_000, boundGold: 2_000 },
    { name: '2관문', tradableGold: 1_500, boundGold: 500 },
  ];

  assert.deepEqual(calculateClearGoldSummary(gates), {
    tradableGold: 2_500,
    boundGold: 2_500,
    totalGold: 5_000,
  });
});

test('formats gold with locale separators', () => {
  assert.equal(formatGold(11_500), '11,500');
  assert.equal(formatGold(0), '0');
});

test('creates level gold rows from actual raid entry levels between 1700 and 1780', () => {
  const rows = createLevelGoldRows(CLEAR_GOLD_CATEGORIES);

  assert.deepEqual(
    rows.map((row) => row.level),
    [1780, 1770, 1750, 1740, 1730, 1720, 1710, 1700],
  );
});

test('selects available raids by total gold for each entry level', () => {
  const rows = createLevelGoldRows(CLEAR_GOLD_CATEGORIES, {
    includeNonPreferred: true,
  });
  const level1740 = rows.find((row) => row.level === 1740);

  if (!level1740) {
    throw new Error('Level 1740 row was not created.');
  }

  assert.equal(level1740.withBound.totalGold, 94_000);
  assert.deepEqual(
    level1740.withBound.raids.map((raid) => raid.difficultyId),
    ['shadow-serka-nightmare', 'horizon-cathedral-stage-2'],
  );
});

test('selects available raids by tradable gold when bound gold is excluded', () => {
  const rows = createLevelGoldRows(CLEAR_GOLD_CATEGORIES, {
    includeNonPreferred: true,
  });
  const level1740 = rows.find((row) => row.level === 1740);

  if (!level1740) {
    throw new Error('Level 1740 row was not created.');
  }

  assert.equal(level1740.withoutBound.totalGold, 54_000);
  assert.deepEqual(
    level1740.withoutBound.raids.map((raid) => raid.difficultyId),
    ['shadow-serka-nightmare', 'horizon-cathedral-stage-2'],
  );
});

test('keeps the actual total reward for raids selected by tradable gold', () => {
  const level1720 = createLevelGoldRows(CLEAR_GOLD_CATEGORIES).find((row) => row.level === 1720);

  if (!level1720) {
    throw new Error('Level 1720 row was not created.');
  }

  assert.equal(level1720.withoutBound.totalGold, 16_000);
  assert.deepEqual(calculateLevelGoldRaidSummary(level1720.withoutBound.raids), {
    tradableGold: 16_000,
    boundGold: 56_000,
    totalGold: 72_000,
  });
});

test('includes non-preferred raids only on request', () => {
  const rows = createLevelGoldRows(CLEAR_GOLD_CATEGORIES, {
    includeNonPreferred: true,
  });
  const defaultRows = createLevelGoldRows(CLEAR_GOLD_CATEGORIES);
  const level1780 = rows.find((row) => row.level === 1780);
  const defaultLevel1780 = defaultRows.find((row) => row.level === 1780);

  if (!level1780 || !defaultLevel1780) {
    throw new Error('Level 1780 row was not created.');
  }

  assert.equal(defaultLevel1780.withBound.totalGold, 156_000);
  assert.deepEqual(
    defaultLevel1780.withBound.raids.map((raid) => raid.difficultyId),
    ['shadow-belgardin-hard', 'horizon-cathedral-stage-3', 'shadow-serka-hard'],
  );
  assert.equal(level1780.withBound.totalGold, 179_000);
  assert.deepEqual(
    level1780.withBound.raids.map((raid) => raid.difficultyId),
    ['shadow-belgardin-nightmare', 'shadow-serka-nightmare', 'horizon-cathedral-stage-3'],
  );
});

test('assigns the intended tones to horizon cathedral stages', () => {
  const cathedral = CLEAR_GOLD_CATEGORIES.find(
    (category) => category.id === 'abyss-dungeon',
  )?.contents.find((content) => content.id === 'horizon-cathedral');

  assert.deepEqual(
    cathedral?.difficulties.map(({ name, tone }) => ({ name, tone })),
    [
      { name: '3단계', tone: 'nightmare' },
      { name: '2단계', tone: 'hard' },
      { name: '1단계', tone: 'normal' },
    ],
  );
});

function serializeClearGoldCategories(categories: readonly TClearGoldCategory[]) {
  return categories
    .map((category) => {
      const contents = category.contents
        .map((content) => {
          const difficulties = content.difficulties
            .map((difficulty) => {
              const gates = difficulty.gates
                .map((gate) => `${gate.name}:${gate.tradableGold}:${gate.boundGold}`)
                .join(',');

              return `    ${difficulty.id}|${difficulty.name}|${difficulty.entryItemLevel}|${difficulty.updatedAt}|${gates}`;
            })
            .join('\n');

          return `  ${content.id}|${content.name}\n${difficulties}`;
        })
        .join('\n');

      return `${category.id}|${category.name}\n${contents}`;
    })
    .join('\n');
}

test('provides the approved categorized clear gold fixture', () => {
  assert.equal(
    serializeClearGoldCategories(CLEAR_GOLD_CATEGORIES),
    `shadow-raid|그림자 레이드
  shadow-belgardin|죽음의 계율자, 벨가르딘
    shadow-belgardin-nightmare|나이트메어|1780|2026.06.24|1관문:30000:0,2관문:45000:0
    shadow-belgardin-hard|하드|1770|2026.06.24|1관문:25000:0,2관문:37000:0
    shadow-belgardin-normal|노말|1750|2026.06.24|1관문:20000:0,2관문:30000:0
  shadow-serka|고통의 마녀, 세르카
    shadow-serka-nightmare|나이트메어|1740|2026.06.24|1관문:21000:0,2관문:33000:0
    shadow-serka-hard|하드|1730|2026.06.24|1관문:17500:0,2관문:26500:0
    shadow-serka-normal|노말|1710|2026.06.24|1관문:6500:6500,2관문:9500:9500
abyss-dungeon|어비스 던전
  horizon-cathedral|지평의 성당
    horizon-cathedral-stage-3|3단계|1750|2026.06.24|1관문:0:20000,2관문:0:30000
    horizon-cathedral-stage-2|2단계|1720|2026.06.24|1관문:0:16000,2관문:0:24000
    horizon-cathedral-stage-1|1단계|1700|2026.06.24|1관문:0:13500,2관문:0:16500`,
  );
});
