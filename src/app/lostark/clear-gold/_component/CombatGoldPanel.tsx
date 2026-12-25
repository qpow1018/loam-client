'use client';

import { useId, useState } from 'react';

import { CLEAR_GOLD_REWARDS } from '@/app/lostark/clear-gold/_define/clearGoldRewards';
import type { TCombatGoldOptions } from '@/app/lostark/clear-gold/_type/clearGold';
import { createCombatGoldRows, formatGold } from '@/app/lostark/clear-gold/_util/clearGold';
import Select from '@/components/common/form/Select';
import Checkbox from '@/components/common/form/Checkbox';

import styles from './combatGoldPanel.module.scss';

const MODE_OPTIONS = [
  { value: 'all', label: '파티·동료 모두' },
  { value: 'party', label: '파티만' },
  { value: 'companion', label: '동료만' },
] as const;
const PRIORITY_OPTIONS = [
  { value: 'tradableGold', label: '일반 골드 우선' },
  { value: 'totalGold', label: '총 골드 우선' },
] as const;

export default function CombatGoldPanel() {
  const modeLabelId = useId();
  const priorityLabelId = useId();
  const [mode, setMode] = useState<TCombatGoldOptions['mode']>('all');
  const [priority, setPriority] = useState<TCombatGoldOptions['priority']>('tradableGold');
  const [isNightmareExcluded, setIsNightmareExcluded] = useState(true);
  const rows = createCombatGoldRows(CLEAR_GOLD_REWARDS, { mode, priority, isNightmareExcluded });

  return (
    <section className={styles['combat-gold-panel']}>
      <div className={styles['filters']}>
        <div className={styles['filter']}>
          <span id={modeLabelId}>플레이 방식</span>
          <Select
            labelId={modeLabelId}
            value={mode}
            options={MODE_OPTIONS}
            onChange={(value) => setMode(value as TCombatGoldOptions['mode'])}
          />
        </div>
        <div className={styles['filter']}>
          <span id={priorityLabelId}>골드 기준</span>
          <Select
            labelId={priorityLabelId}
            value={priority}
            options={PRIORITY_OPTIONS}
            onChange={(value) => setPriority(value as TCombatGoldOptions['priority'])}
          />
        </div>
        <Checkbox
          label="나이트메어 제외"
          size="small"
          isChecked={isNightmareExcluded}
          onChange={setIsNightmareExcluded}
        />
      </div>

      <table className={styles['gold-table']}>
        <caption>전투력 구간별 주간 추천 콘텐츠와 골드</caption>
        <colgroup>
          <col className={styles['power-column']} />
          <col />
          <col className={styles['gold-column']} />
          <col className={styles['gold-column']} />
          <col className={styles['gold-column']} />
        </colgroup>
        <thead>
          <tr>
            <th scope="col">전투력</th>
            <th scope="col">추천 콘텐츠</th>
            <th scope="col">일반 골드</th>
            <th scope="col">귀속 골드</th>
            <th scope="col">총 골드</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.minCombatPower}>
              <th scope="row" className={styles['power-range']}>
                {formatGold(row.minCombatPower)}
                {row.maxCombatPower === null ? ' 이상' : `–${formatGold(row.maxCombatPower)}`}
              </th>
              <td>
                <ul className={styles['raid-list']}>
                  {row.raids.map((raid) => (
                    <li key={raid.contentId}>
                      <span className={styles['raid-name']}>{raid.contentName}</span>
                      <span className={styles['raid-mode']}>
                        {raid.mode === 'party' ? '파티' : '동료'}
                      </span>
                      <span className={styles['difficulty']}>{raid.difficultyName}</span>
                    </li>
                  ))}
                </ul>
              </td>
              <td>{formatGold(row.tradableGold)}</td>
              <td>{formatGold(row.boundGold)}</td>
              <td className={styles['total-gold']}>{formatGold(row.totalGold)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
