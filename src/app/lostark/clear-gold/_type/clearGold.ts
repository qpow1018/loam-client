export type TClearGoldGate = {
  name: string;
  tradableGold: number;
  boundGold: number;
};

export type TClearGoldSummary = {
  tradableGold: number;
  boundGold: number;
  totalGold: number;
};

export type TClearGoldMode = 'party' | 'companion';

export type TClearGoldRewardDifficulty = {
  id: string;
  name: string;
  mode: TClearGoldMode;
  minCombatPower: number;
  gates: readonly (TClearGoldGate & { extraRewardCost: number })[];
};

export type TClearGoldRewardContent = {
  id: string;
  name: string;
  category: string;
  equipmentReward: string;
  difficulties: readonly TClearGoldRewardDifficulty[];
};

export type TCombatGoldOptions = {
  mode: TClearGoldMode | 'all';
  priority: 'tradableGold' | 'totalGold';
  isNightmareExcluded: boolean;
};

export type TCombatGoldRaid = TClearGoldSummary & {
  contentId: string;
  contentName: string;
  difficultyId: string;
  difficultyName: string;
  mode: TClearGoldMode;
  minCombatPower: number;
};

export type TCombatGoldRow = TClearGoldSummary & {
  minCombatPower: number;
  maxCombatPower: number | null;
  raids: TCombatGoldRaid[];
};

export type TCombatGoldComparisonRow = {
  minCombatPower: number;
  tradable: TCombatGoldRow;
  total: TCombatGoldRow;
};
