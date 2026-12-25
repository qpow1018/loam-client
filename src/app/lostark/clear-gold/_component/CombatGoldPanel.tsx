'use client';

import { useState } from 'react';

import { CLEAR_GOLD_REWARDS } from '@/app/lostark/clear-gold/_define/clearGoldRewards';
import type { TCombatGoldOptions, TCombatGoldRow } from '@/app/lostark/clear-gold/_type/clearGold';
import {
  createCombatGoldComparisonRows,
  formatGold,
} from '@/app/lostark/clear-gold/_util/clearGold';
import Checkbox from '@/components/common/form/Checkbox';

import styles from './combatGoldPanel.module.scss';

const MODE_OPTIONS = [
  { value: 'all', label: '전체' },
  { value: 'party', label: '파티' },
  { value: 'companion', label: '동료' },
] as const;
export default function CombatGoldPanel() {
  const [mode, setMode] = useState<TCombatGoldOptions['mode']>('all');
  const [isNightmareExcluded, setIsNightmareExcluded] = useState(false);
  const rows = createCombatGoldComparisonRows(CLEAR_GOLD_REWARDS, { mode, isNightmareExcluded });

  return (
    <section className={styles['combat-gold-panel']}>
      <div className={styles['filters']}>
        <div className={styles['mode-selector']} role="group" aria-label="플레이 방식">
          {MODE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={mode === option.value}
              onClick={() => setMode(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
        <Checkbox
          label="나이트메어 제외"
          size="small"
          isChecked={isNightmareExcluded}
          onChange={setIsNightmareExcluded}
        />
      </div>

      <div className={styles['card-list']}>
        {rows.map((row) => (
          <article
            key={row.minCombatPower}
            className={styles['power-card']}
            aria-label={`최저 전투력 ${formatGold(row.minCombatPower)} 추천`}
          >
            <div className={styles['power-rail']}>
              <strong className={styles['power-value']}>{formatGold(row.minCombatPower)}</strong>
            </div>
            <div className={styles['strategy-list']}>
              <GoldStrategy row={row.tradable} priority="tradableGold" />
              <GoldStrategy row={row.total} priority="totalGold" />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function GoldStrategy({
  row,
  priority,
}: {
  row: TCombatGoldRow;
  priority: TCombatGoldOptions['priority'];
}) {
  return (
    <section
      className={`${styles['recommendation']} ${styles[priority === 'tradableGold' ? 'tone-tradable' : 'tone-total']}`}
      aria-label={priority === 'tradableGold' ? '일반 골드 우선' : '총 골드 우선'}
    >
      <header className={styles['gold-summary']}>
        <span className={styles['gold-label']}>
          {priority === 'tradableGold' ? '일반 골드 우선' : '총 골드 우선'}
        </span>
        <strong className={styles['total-gold']}>{formatGold(row.totalGold)} G</strong>
        <p className={styles['gold-breakdown']}>
          <span>
            일반 <strong>{formatGold(row.tradableGold)}</strong>
          </span>
          <span>
            귀속 <strong>{formatGold(row.boundGold)}</strong>
          </span>
        </p>
      </header>
      <ul className={styles['raid-list']}>
        {row.raids.map((raid) => (
          <li key={raid.contentId}>
            <span className={styles['raid-name']} title={raid.contentName}>
              {raid.contentName}
            </span>
            <span className={styles['raid-mode']}>{raid.mode === 'party' ? '파티' : '동료'}</span>
            <span className={styles['difficulty']}>{raid.difficultyName}</span>
            <span className={styles['raid-gold']}>{formatGold(raid.totalGold)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
