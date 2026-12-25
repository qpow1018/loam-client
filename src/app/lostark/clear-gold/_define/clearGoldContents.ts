import type { TClearGoldCategory } from '@/app/lostark/clear-gold/_type/clearGold';

const UPDATED_AT = '2026.06.24';

export const CLEAR_GOLD_CATEGORIES = [
  {
    id: 'shadow-raid',
    name: '그림자 레이드',
    contents: [
      {
        id: 'shadow-belgardin',
        name: '죽음의 계율자, 벨가르딘',
        difficulties: [
          {
            id: 'shadow-belgardin-nightmare',
            name: '나이트메어',
            tone: 'nightmare',
            levelGoldStatus: 'non-preferred',
            entryItemLevel: 1780,
            updatedAt: UPDATED_AT,
            gates: [
              { name: '1관문', tradableGold: 30000, boundGold: 0 },
              { name: '2관문', tradableGold: 45000, boundGold: 0 },
            ],
          },
          {
            id: 'shadow-belgardin-hard',
            name: '하드',
            tone: 'hard',
            entryItemLevel: 1770,
            updatedAt: UPDATED_AT,
            gates: [
              { name: '1관문', tradableGold: 25000, boundGold: 0 },
              { name: '2관문', tradableGold: 37000, boundGold: 0 },
            ],
          },
          {
            id: 'shadow-belgardin-normal',
            name: '노말',
            tone: 'normal',
            entryItemLevel: 1750,
            updatedAt: UPDATED_AT,
            gates: [
              { name: '1관문', tradableGold: 20000, boundGold: 0 },
              { name: '2관문', tradableGold: 30000, boundGold: 0 },
            ],
          },
        ],
      },
      {
        id: 'shadow-serka',
        name: '고통의 마녀, 세르카',
        difficulties: [
          {
            id: 'shadow-serka-nightmare',
            name: '나이트메어',
            tone: 'nightmare',
            levelGoldStatus: 'non-preferred',
            entryItemLevel: 1740,
            updatedAt: UPDATED_AT,
            gates: [
              { name: '1관문', tradableGold: 21000, boundGold: 0 },
              { name: '2관문', tradableGold: 33000, boundGold: 0 },
            ],
          },
          {
            id: 'shadow-serka-hard',
            name: '하드',
            tone: 'hard',
            entryItemLevel: 1730,
            updatedAt: UPDATED_AT,
            gates: [
              { name: '1관문', tradableGold: 17500, boundGold: 0 },
              { name: '2관문', tradableGold: 26500, boundGold: 0 },
            ],
          },
          {
            id: 'shadow-serka-normal',
            name: '노말',
            tone: 'normal',
            entryItemLevel: 1710,
            updatedAt: UPDATED_AT,
            gates: [
              { name: '1관문', tradableGold: 6500, boundGold: 6500 },
              { name: '2관문', tradableGold: 9500, boundGold: 9500 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'abyss-dungeon',
    name: '어비스 던전',
    contents: [
      {
        id: 'horizon-cathedral',
        name: '지평의 성당',
        difficulties: [
          {
            id: 'horizon-cathedral-stage-3',
            name: '3단계',
            tone: 'nightmare',
            entryItemLevel: 1750,
            updatedAt: UPDATED_AT,
            gates: [
              { name: '1관문', tradableGold: 0, boundGold: 20000 },
              { name: '2관문', tradableGold: 0, boundGold: 30000 },
            ],
          },
          {
            id: 'horizon-cathedral-stage-2',
            name: '2단계',
            tone: 'hard',
            entryItemLevel: 1720,
            updatedAt: UPDATED_AT,
            gates: [
              { name: '1관문', tradableGold: 0, boundGold: 16000 },
              { name: '2관문', tradableGold: 0, boundGold: 24000 },
            ],
          },
          {
            id: 'horizon-cathedral-stage-1',
            name: '1단계',
            tone: 'normal',
            entryItemLevel: 1700,
            updatedAt: UPDATED_AT,
            gates: [
              { name: '1관문', tradableGold: 0, boundGold: 13500 },
              { name: '2관문', tradableGold: 0, boundGold: 16500 },
            ],
          },
        ],
      },
    ],
  },
] as const satisfies readonly TClearGoldCategory[];
