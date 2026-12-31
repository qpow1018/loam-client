import { RAID_UNLOCKS, REWARD_STAGES } from './rewardFlowData';

import styles from './combatPowerRewards.module.scss';

const RAID_CLASSES = {
  '지평의 성당': 'raid-cathedral',
  세르카: 'raid-serka',
  벨가르딘: 'raid-belgardin',
} as const;

const RAID_CONTENT_IDS = {
  '지평의 성당': 'cathedral',
  세르카: 'serka',
  벨가르딘: 'belgardin',
} as const;

const REWARD_FLOW = [
  ...REWARD_STAGES.filter((stage) => stage.combatPower > 0).map((stage) => ({
    kind: 'stage' as const,
    ...stage,
  })),
  ...RAID_UNLOCKS.map((raid) => {
    const content = CLEAR_GOLD_REWARDS.find((item) => item.id === RAID_CONTENT_IDS[raid.name])!;
    const difficulties = content.difficulties.filter((item) => item.name === raid.difficulty);
    const difficulty = difficulties.find((item) => item.mode === 'party') ?? difficulties[0];
    return { kind: 'raid' as const, ...raid, gold: calculateClearGoldSummary(difficulty.gates) };
  }),
].sort((a, b) => a.combatPower - b.combatPower);

export default function CombatPowerRewards(props: { combatPower: number | null }) {
  const { combatPower } = props;
  return (
    <section className={styles['reward-flow']} aria-label="전투력별 보상">
      <div className={styles['table-container']}>
        <table>
          <caption>전투력별 콘텐츠 · 단계 보상</caption>
          <thead>
            <tr>
              <th scope="col">전투력</th>
              <th scope="col">콘텐츠</th>
              <th scope="col">
                골드<span>일반 / 귀속</span>
              </th>
              <th scope="col">드롭</th>
              <th scope="col">장비 등급 확률</th>
            </tr>
          </thead>
          <tbody>
            {REWARD_FLOW.map((row) => (
              <tr
                key={`${row.kind}-${row.combatPower}`}
                className={[
                  row.kind === 'raid' ? styles[RAID_CLASSES[row.name]] : '',
                  combatPower !== null && row.combatPower <= combatPower
                    ? styles['is-available']
                    : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <th scope="row" className={styles['combat-power']}>
                  {row.combatPower.toLocaleString('ko-KR')}
                </th>
                {row.kind === 'stage' ? (
                  <td colSpan={4}>
                    <strong className={styles['stage-title']}>보상 {row.stage}단계</strong>
                  </td>
                ) : (
                  <>
                    <td>
                      <div className={styles['raid-name']}>
                        {row.name}
                        <span className={styles['difficulty']}>{row.difficulty}</span>
                      </div>
                    </td>
                    <td className={styles['gold']}>
                      <strong>{formatGold(row.gold.totalGold)}</strong>
                      <span>
                        ({formatGold(row.gold.tradableGold)} / {formatGold(row.gold.boundGold)})
                      </span>
                    </td>
                    <td className={styles['drop']}>{row.drop}</td>
                    <td>
                      <div className={styles['grades']}>
                        {row.grades.map(([grade, name, chance]) => (
                          <span key={grade} className={styles[`grade-${grade}`]}>
                            {name} {chance}%
                          </span>
                        ))}
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={styles['gold-note']}>
        전체 관문 합계 · 파티 기준 (노말은 동료) · 더보기 비용 차감 전
      </p>
    </section>
  );
}
import { CLEAR_GOLD_REWARDS } from '@/define/clearGoldRewards';
import { calculateClearGoldSummary, formatGold } from '@/utils/clearGold';
