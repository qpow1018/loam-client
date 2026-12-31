import type {
  TTaskTableCyclePolicy,
  TTaskTableResetPeriod,
  TTaskTableCellRole,
  TEndContentRaidMode,
  TEndContentDifficulty,
} from '@/types/taskTable';

export const PERIOD_OPTIONS: { value: TTaskTableResetPeriod; label: string }[] = [
  { value: 'permanent', label: '무기한' },
  { value: 'daily', label: '일일' },
  { value: 'weekly', label: '주간' },
];

export const TYPE_OPTIONS: { value: TTaskTableCellRole; label: string }[] = [
  { value: 'text', label: '텍스트' },
  { value: 'checkbox', label: '체크박스' },
  { value: 'endContent', label: '엔드컨텐츠' },
  { value: 'weekdayContent', label: '요일 컨텐츠' },
];

export const END_CONTENT_MODE_OPTIONS: { value: TEndContentRaidMode; label: string }[] = [
  { value: 'party', label: '파티' },
  { value: 'companion', label: '동료' },
];

export const END_CONTENT_DIFFICULTY_OPTIONS: { value: TEndContentDifficulty; label: string }[] = [
  { value: 'normal', label: '노말' },
  { value: 'hard', label: '하드' },
  { value: 'master', label: '마스터' },
  { value: 'nightmare', label: '나메' },
];

export const TASK_TABLE_CYCLE_POLICIES = {
  lostark: {
    utcOffsetMinutes: 9 * 60,
    dailyResetHour: 6,
    weeklyResetDay: 3,
  },
} as const satisfies Record<string, TTaskTableCyclePolicy>;
