import { RAID_UNLOCKS, REWARD_STAGES } from './rewardFlowData';

import styles from './combatPowerRewards.module.scss';

const RAID_CLASSES = {
  '지평의 성당': 'raid-cathedral',
  세르카: 'raid-serka',
  벨가르딘: 'raid-belgardin',
} as const;

const REWARD_FLOW = [
  ...REWARD_STAGES.filter((stage) => stage.combatPower > 0).map((stage) => ({
    kind: 'stage' as const,
    ...stage,
  })),
  ...RAID_UNLOCKS.map((raid) => ({ kind: 'raid' as const, ...raid })),
].sort((a, b) => a.combatPower - b.combatPower);

export default function CombatPowerRewards(props: { combatPower: number | null }) {
  const { combatPower } = props;
  return (
    <section className={styles['reward-flow']} aria-label="전투력별 보상">
      <div className={styles['table-container']}>
        <table>
          <caption>전투력별 해금 레이드 · 단계 보상</caption>
          <thead>
            <tr>
              <th scope="col">전투력</th>
              <th scope="col">해금 레이드</th>
              <th scope="col">드롭</th>
              <th scope="col">장비 등급 확률</th>
              <th scope="col">
                장비 획득<span>관문당 · 기본 (+더보기)</span>
              </th>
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
                    <td className={styles['equipment-count']}>
                      {row.count}개 <span>(+{row.count}개)</span>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
