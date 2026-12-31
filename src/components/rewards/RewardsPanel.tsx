'use client';

import { useState } from 'react';

import Select from '@/components/common/form/Select';
import SidePanel from '@/components/common/sidePanel/SidePanel';
import { useLoadoTableData } from '@/hooks/useLoadoTableData';
import { parseCombatPower } from '@/utils/taskTable';

import CombatPowerRewards from './CombatPowerRewards';
import { REWARD_STAGES } from './rewardFlowData';

import styles from './rewardsPanel.module.scss';

export default function RewardsPanel(props: { isOpen: boolean; onClose: () => void }) {
  const { isOpen, onClose } = props;
  const [data] = useLoadoTableData();
  const [selectedName, setSelectedName] = useState('');
  const characters = [
    ...new Map((data?.columns ?? []).map((column) => [column.name, column])).values(),
  ];
  const character = characters.find((item) => item.name === selectedName);
  const combatPower = parseCombatPower(character?.combatPower);
  const currentStage =
    combatPower === null
      ? undefined
      : REWARD_STAGES.findLast((stage) => stage.combatPower <= combatPower);
  const nextStage =
    combatPower === null
      ? undefined
      : REWARD_STAGES.find((stage) => stage.combatPower > combatPower);

  return (
    <SidePanel id="rewards-panel" isOpen={isOpen} onClose={onClose} title="보상표">
      <div className={styles['rewards-content']}>
        <div className={styles['character-selector']}>
          <span id="rewards-character-label">캐릭터 선택</span>
          <Select
            labelId="rewards-character-label"
            value={character?.name ?? ''}
            options={[
              { value: '', label: '캐릭터 선택' },
              ...characters.map((item) => ({ value: item.name, label: item.name })),
            ]}
            onChange={setSelectedName}
            isDisabled={characters.length === 0}
          />
        </div>
        <div className={styles['character-summary']} aria-live="polite">
          {characters.length === 0 ? (
            <p>할일 테이블에 캐릭터를 추가하면 내 보상을 확인할 수 있습니다.</p>
          ) : !character ? (
            <p>캐릭터를 선택하면 현재 보상 단계와 입장 가능한 레이드가 표시됩니다.</p>
          ) : combatPower === null ? (
            <p>등록된 전투력이 없습니다. 전투력을 갱신해주세요.</p>
          ) : (
            <>
              <p>
                전투력 <strong>{combatPower.toLocaleString('ko-KR')}</strong> · 현재 보상{' '}
                <strong>{currentStage?.stage}단계</strong>
              </p>
              <p>
                {nextStage ? (
                  <>
                    다음 {nextStage.stage}단계까지{' '}
                    <strong>{(nextStage.combatPower - combatPower).toLocaleString('ko-KR')}</strong>{' '}
                    필요 · 전투력 {nextStage.combatPower.toLocaleString('ko-KR')}
                  </>
                ) : (
                  '최고 보상 단계에 도달했습니다.'
                )}
              </p>
            </>
          )}
        </div>
        <CombatPowerRewards combatPower={combatPower} />
      </div>
    </SidePanel>
  );
}
