type TRewardStage = {
  combatPower: number;
  stage: number;
};

// 사용자가 제공한 전투력별 해금 레이드·단계 보상 이미지 기준.
export const REWARD_STAGES: readonly TRewardStage[] = [
  { combatPower: 0, stage: 1 },
  { combatPower: 1100, stage: 2 },
  { combatPower: 2200, stage: 3 },
  { combatPower: 4750, stage: 4 },
  { combatPower: 6100, stage: 5 },
  { combatPower: 7500, stage: 6 },
  { combatPower: 9600, stage: 7 },
  { combatPower: 12700, stage: 8 },
  { combatPower: 16100, stage: 9 },
];

export const RAID_UNLOCKS = [
  {
    combatPower: 1000,
    name: '지평의 성당',
    difficulty: '노말',
    drop: '장비·장신구',
    grades: [
      ['rare', '희귀', 60],
      ['epic', '영웅', 40],
    ],
    count: 2,
  },
  {
    combatPower: 1250,
    name: '세르카',
    difficulty: '노말',
    drop: '장신구',
    grades: [
      ['rare', '희귀', 60],
      ['epic', '영웅', 40],
    ],
    count: 2,
  },
  {
    combatPower: 2000,
    name: '벨가르딘',
    difficulty: '노말',
    drop: '장비',
    grades: [
      ['rare', '희귀', 60],
      ['epic', '영웅', 40],
    ],
    count: 2,
  },
  {
    combatPower: 2350,
    name: '지평의 성당',
    difficulty: '하드',
    drop: '장비·장신구',
    grades: [
      ['epic', '영웅', 60],
      ['legendary', '전설', 40],
    ],
    count: 2,
  },
  {
    combatPower: 2650,
    name: '세르카',
    difficulty: '하드',
    drop: '장신구',
    grades: [
      ['epic', '영웅', 60],
      ['legendary', '전설', 40],
    ],
    count: 2,
  },
  {
    combatPower: 3400,
    name: '벨가르딘',
    difficulty: '하드',
    drop: '장비',
    grades: [
      ['epic', '영웅', 60],
      ['legendary', '전설', 40],
    ],
    count: 2,
  },
  {
    combatPower: 3900,
    name: '지평의 성당',
    difficulty: '마스터',
    drop: '장비·장신구',
    grades: [
      ['epic', '영웅', 40],
      ['legendary', '전설', 60],
    ],
    count: 2,
  },
  {
    combatPower: 4400,
    name: '세르카',
    difficulty: '마스터',
    drop: '장신구',
    grades: [
      ['legendary', '전설', 70],
      ['relic', '유물', 30],
    ],
    count: 2,
  },
  {
    combatPower: 5700,
    name: '벨가르딘',
    difficulty: '마스터',
    drop: '장비',
    grades: [
      ['legendary', '전설', 60],
      ['relic', '유물', 25],
      ['ancient', '고대', 15],
    ],
    count: 2,
  },
  {
    combatPower: 6900,
    name: '세르카',
    difficulty: '나이트메어',
    drop: '장신구',
    grades: [
      ['relic', '유물', 70],
      ['ancient', '고대', 27],
      ['special', '특수고대', 3],
    ],
    count: 3,
  },
  {
    combatPower: 8800,
    name: '벨가르딘',
    difficulty: '나이트메어',
    drop: '장비',
    grades: [
      ['relic', '유물', 70],
      ['ancient', '고대', 27],
      ['special', '특수고대', 3],
    ],
    count: 3,
  },
] as const;
