import type {
  TClearGoldGate,
  TClearGoldSummary,
  TClearGoldRewardContent,
  TCombatGoldOptions,
  TCombatGoldRaid,
  TCombatGoldRow,
  TCombatGoldComparisonRow,
} from '@/app/lostark/clear-gold/_type/clearGold';

const GOLD_NUMBER_FORMATTER = new Intl.NumberFormat('ko-KR');
const MAX_REWARD_RAID_COUNT = 2;

export function calculateClearGoldSummary(gates: readonly TClearGoldGate[]): TClearGoldSummary {
  const summary = gates.reduce(
    (accumulator, gate) => ({
      tradableGold: accumulator.tradableGold + gate.tradableGold,
      boundGold: accumulator.boundGold + gate.boundGold,
    }),
    { tradableGold: 0, boundGold: 0 },
  );

  return {
    ...summary,
    totalGold: summary.tradableGold + summary.boundGold,
  };
}

export function formatGold(value: number) {
  return GOLD_NUMBER_FORMATTER.format(value);
}

export function createCombatGoldRows(
  contents: readonly TClearGoldRewardContent[],
  options: TCombatGoldOptions,
): TCombatGoldRow[] {
  const candidates = contents.flatMap((content) =>
    content.difficulties
      .filter(
        (difficulty) =>
          (options.mode === 'all' || difficulty.mode === options.mode) &&
          (!options.isNightmareExcluded || difficulty.name !== '나이트메어'),
      )
      .map<TCombatGoldRaid>((difficulty) => ({
        contentId: content.id,
        contentName: content.name,
        difficultyId: difficulty.id,
        difficultyName: difficulty.name,
        mode: difficulty.mode,
        minCombatPower: difficulty.minCombatPower,
        ...calculateClearGoldSummary(difficulty.gates),
      })),
  );
  const thresholds = [...new Set(candidates.map((raid) => raid.minCombatPower))].sort(
    (a, b) => a - b,
  );
  const rows: TCombatGoldRow[] = [];

  for (const [index, minCombatPower] of thresholds.entries()) {
    const eligible = candidates
      .filter((raid) => raid.minCombatPower <= minCombatPower)
      .toSorted((a, b) => compareCombatGoldRaids(a, b, options.priority));
    const bestByContent = new Map<string, TCombatGoldRaid>();
    for (const raid of eligible) {
      if (!bestByContent.has(raid.contentId)) bestByContent.set(raid.contentId, raid);
    }
    const raids = [...bestByContent.values()].slice(0, MAX_REWARD_RAID_COUNT);
    const maxCombatPower = thresholds[index + 1] === undefined ? null : thresholds[index + 1] - 1;
    const previous = rows.at(-1);
    if (previous && haveSameRaids(previous.raids, raids)) {
      previous.maxCombatPower = maxCombatPower;
      continue;
    }
    const tradableGold = raids.reduce((total, raid) => total + raid.tradableGold, 0);
    const boundGold = raids.reduce((total, raid) => total + raid.boundGold, 0);
    rows.push({
      minCombatPower,
      maxCombatPower,
      raids,
      tradableGold,
      boundGold,
      totalGold: tradableGold + boundGold,
    });
  }
  return rows.reverse();
}

export function createCombatGoldComparisonRows(
  contents: readonly TClearGoldRewardContent[],
  options: Omit<TCombatGoldOptions, 'priority'>,
): TCombatGoldComparisonRow[] {
  const tradableRows = createCombatGoldRows(contents, { ...options, priority: 'tradableGold' });
  const totalRows = createCombatGoldRows(contents, { ...options, priority: 'totalGold' });
  const thresholds = [
    ...new Set([...tradableRows, ...totalRows].map((row) => row.minCombatPower)),
  ].sort((a, b) => b - a);

  return thresholds.map((minCombatPower) => ({
    minCombatPower,
    tradable: tradableRows.find((row) => row.minCombatPower <= minCombatPower)!,
    total: totalRows.find((row) => row.minCombatPower <= minCombatPower)!,
  }));
}

function compareCombatGoldRaids(
  a: TCombatGoldRaid,
  b: TCombatGoldRaid,
  priority: TCombatGoldOptions['priority'],
) {
  const secondary = priority === 'tradableGold' ? 'totalGold' : 'tradableGold';
  return (
    b[priority] - a[priority] ||
    b[secondary] - a[secondary] ||
    a.minCombatPower - b.minCombatPower ||
    (a.mode === b.mode ? 0 : a.mode === 'party' ? -1 : 1) ||
    a.difficultyId.localeCompare(b.difficultyId)
  );
}

function haveSameRaids(a: readonly TCombatGoldRaid[], b: readonly TCombatGoldRaid[]) {
  return (
    a.length === b.length &&
    a.every((raid) => b.some((item) => item.difficultyId === raid.difficultyId))
  );
}
