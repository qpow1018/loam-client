import type { TClearGoldRewardContent } from '@/app/lostark/clear-gold/_type/clearGold';

// 출처: https://cdn-lostark.game.onstove.com/uploadfiles/97f8fbe1de1f40a4ad8fd25d347c96f4.html
export const CLEAR_GOLD_REWARDS = [
  {
    id: 'belgardin',
    name: '죽음의 계율자, 벨가르딘',
    category: '그림자 레이드',
    equipmentReward: '티어 4 장비',
    difficulties: [
      {
        id: 'belgardin-party-hard',
        name: '하드',
        mode: 'party',
        minCombatPower: 3400,
        gates: [
          { name: '1관문', tradableGold: 10000, boundGold: 10000, extraRewardCost: 6400 },
          { name: '2관문', tradableGold: 15000, boundGold: 15000, extraRewardCost: 9600 },
        ],
      },
      {
        id: 'belgardin-party-master',
        name: '마스터',
        mode: 'party',
        minCombatPower: 5700,
        gates: [
          { name: '1관문', tradableGold: 18600, boundGold: 6200, extraRewardCost: 7940 },
          { name: '2관문', tradableGold: 27900, boundGold: 9300, extraRewardCost: 11900 },
        ],
      },
      {
        id: 'belgardin-party-nightmare',
        name: '나이트메어',
        mode: 'party',
        minCombatPower: 8800,
        gates: [
          { name: '1관문', tradableGold: 30000, boundGold: 0, extraRewardCost: 9600 },
          { name: '2관문', tradableGold: 45000, boundGold: 0, extraRewardCost: 14400 },
        ],
      },
      {
        id: 'belgardin-companion-normal',
        name: '노말',
        mode: 'companion',
        minCombatPower: 2000,
        gates: [
          { name: '1관문', tradableGold: 0, boundGold: 16000, extraRewardCost: 5120 },
          { name: '2관문', tradableGold: 0, boundGold: 24000, extraRewardCost: 7680 },
        ],
      },
      {
        id: 'belgardin-companion-hard',
        name: '하드',
        mode: 'companion',
        minCombatPower: 3400,
        gates: [
          { name: '1관문', tradableGold: 0, boundGold: 20000, extraRewardCost: 6400 },
          { name: '2관문', tradableGold: 0, boundGold: 30000, extraRewardCost: 9600 },
        ],
      },
      {
        id: 'belgardin-companion-master',
        name: '마스터',
        mode: 'companion',
        minCombatPower: 5700,
        gates: [
          { name: '1관문', tradableGold: 0, boundGold: 24800, extraRewardCost: 7940 },
          { name: '2관문', tradableGold: 0, boundGold: 37200, extraRewardCost: 11900 },
        ],
      },
    ],
  },
  {
    id: 'serka',
    name: '고통의 마녀, 세르카',
    category: '그림자 레이드',
    equipmentReward: '티어 4 장신구',
    difficulties: [
      {
        id: 'serka-party-hard',
        name: '하드',
        mode: 'party',
        minCombatPower: 2650,
        gates: [
          { name: '1관문', tradableGold: 4125, boundGold: 12375, extraRewardCost: 5280 },
          { name: '2관문', tradableGold: 6375, boundGold: 19125, extraRewardCost: 8160 },
        ],
      },
      {
        id: 'serka-party-master',
        name: '마스터',
        mode: 'party',
        minCombatPower: 4400,
        gates: [
          { name: '1관문', tradableGold: 10000, boundGold: 10000, extraRewardCost: 6400 },
          { name: '2관문', tradableGold: 15000, boundGold: 15000, extraRewardCost: 9600 },
        ],
      },
      {
        id: 'serka-party-nightmare',
        name: '나이트메어',
        mode: 'party',
        minCombatPower: 6900,
        gates: [
          { name: '1관문', tradableGold: 19200, boundGold: 6400, extraRewardCost: 8190 },
          { name: '2관문', tradableGold: 28800, boundGold: 9600, extraRewardCost: 12290 },
        ],
      },
      {
        id: 'serka-companion-normal',
        name: '노말',
        mode: 'companion',
        minCombatPower: 1250,
        gates: [
          { name: '1관문', tradableGold: 0, boundGold: 13500, extraRewardCost: 4320 },
          { name: '2관문', tradableGold: 0, boundGold: 16500, extraRewardCost: 5280 },
        ],
      },
      {
        id: 'serka-companion-hard',
        name: '하드',
        mode: 'companion',
        minCombatPower: 2650,
        gates: [
          { name: '1관문', tradableGold: 0, boundGold: 16500, extraRewardCost: 5280 },
          { name: '2관문', tradableGold: 0, boundGold: 25500, extraRewardCost: 8160 },
        ],
      },
      {
        id: 'serka-companion-master',
        name: '마스터',
        mode: 'companion',
        minCombatPower: 4400,
        gates: [
          { name: '1관문', tradableGold: 0, boundGold: 20000, extraRewardCost: 6400 },
          { name: '2관문', tradableGold: 0, boundGold: 30000, extraRewardCost: 9600 },
        ],
      },
    ],
  },
  {
    id: 'cathedral',
    name: '지평의 성당',
    category: '어비스 던전',
    equipmentReward: '티어 4 장비·장신구',
    difficulties: [
      {
        id: 'cathedral-party-hard',
        name: '하드',
        mode: 'party',
        minCombatPower: 2350,
        gates: [
          { name: '1관문', tradableGold: 0, boundGold: 16000, extraRewardCost: 5120 },
          { name: '2관문', tradableGold: 0, boundGold: 24000, extraRewardCost: 7680 },
        ],
      },
      {
        id: 'cathedral-party-master',
        name: '마스터',
        mode: 'party',
        minCombatPower: 3900,
        gates: [
          { name: '1관문', tradableGold: 0, boundGold: 20000, extraRewardCost: 6400 },
          { name: '2관문', tradableGold: 0, boundGold: 30000, extraRewardCost: 9600 },
        ],
      },
      {
        id: 'cathedral-companion-normal',
        name: '노말',
        mode: 'companion',
        minCombatPower: 1000,
        gates: [
          { name: '1관문', tradableGold: 0, boundGold: 13500, extraRewardCost: 4320 },
          { name: '2관문', tradableGold: 0, boundGold: 16500, extraRewardCost: 5280 },
        ],
      },
      {
        id: 'cathedral-companion-hard',
        name: '하드',
        mode: 'companion',
        minCombatPower: 2350,
        gates: [
          { name: '1관문', tradableGold: 0, boundGold: 16000, extraRewardCost: 5120 },
          { name: '2관문', tradableGold: 0, boundGold: 24000, extraRewardCost: 7680 },
        ],
      },
      {
        id: 'cathedral-companion-master',
        name: '마스터',
        mode: 'companion',
        minCombatPower: 3900,
        gates: [
          { name: '1관문', tradableGold: 0, boundGold: 20000, extraRewardCost: 6400 },
          { name: '2관문', tradableGold: 0, boundGold: 30000, extraRewardCost: 9600 },
        ],
      },
    ],
  },
] as const satisfies readonly TClearGoldRewardContent[];
