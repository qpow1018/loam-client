'use client';

import { useRef, useState } from 'react';

import api from '@/api';
import Button from '@/components/common/button/Button';
import Checkbox from '@/components/common/form/Checkbox';
import SidePanel from '@/components/common/sidePanel/SidePanel';
import { useLoadoTableData } from '@/hooks/useLoadoTableData';
import type { TTaskTableColumn } from '@/types/taskTable';
import { getLoadoTableData, saveLoadoTableData } from '@/utils/loadoTableData';
import { applyCombatPowerUpdate } from '@/utils/taskTable';

import styles from './combatPowerPanel.module.scss';

type TRefreshStatus = 'pending' | 'updating' | 'success' | 'error';

const STATUS_LABELS: Record<TRefreshStatus, string> = {
  pending: '대기 중',
  updating: '갱신 중',
  success: '갱신 완료',
  error: '갱신 실패',
};

export default function CombatPowerPanel(props: { isOpen: boolean; onClose: () => void }) {
  const { isOpen, onClose } = props;
  const [data] = useLoadoTableData();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [statuses, setStatuses] = useState<Record<string, TRefreshStatus>>({});
  const isRefreshingRef = useRef(false);
  // 같은 캐릭터가 여러 열에 있어도 한 번만 조회한다.
  const characters = [
    ...new Map((data?.columns ?? []).map((column) => [column.name, column])).values(),
  ];

  async function handleRefresh(names: string[]) {
    if (isRefreshingRef.current || names.length === 0) return;
    isRefreshingRef.current = true;
    setIsRefreshing(true);
    const targets = getLoadoTableData().columns.filter((column) => names.includes(column.name));
    setStatuses(Object.fromEntries(names.map((name) => [name, 'pending' as const])));

    try {
      for (const name of names) {
        setStatuses((previous) => ({ ...previous, [name]: 'updating' }));
        try {
          const response = await api.lostark.getCharacterDetails(name);
          const combatPower = response.data.summary.profiles.combatPower;
          if (!combatPower?.trim()) throw new Error('전투력 정보가 없습니다.');

          const latest = getLoadoTableData();
          saveLoadoTableData(
            applyCombatPowerUpdate(
              latest,
              targets.filter((column) => column.name === name),
              combatPower,
              new Date().toISOString(),
            ),
          );
          setStatuses((previous) => ({ ...previous, [name]: 'success' }));
        } catch {
          setStatuses((previous) => ({ ...previous, [name]: 'error' }));
        }
      }
    } finally {
      isRefreshingRef.current = false;
      setIsRefreshing(false);
    }
  }

  return (
    <SidePanel id="combat-power-panel" isOpen={isOpen} onClose={onClose} title="전투력 갱신">
      <CombatPowerSelection
        characters={characters}
        isRefreshing={isRefreshing}
        statuses={statuses}
        onRefresh={handleRefresh}
      />
    </SidePanel>
  );
}

function CombatPowerSelection(props: {
  characters: TTaskTableColumn[];
  isRefreshing: boolean;
  statuses: Record<string, TRefreshStatus>;
  onRefresh: (names: string[]) => Promise<void>;
}) {
  const { characters, isRefreshing, statuses, onRefresh } = props;
  const [excludedNames, setExcludedNames] = useState<string[]>([]);
  const selectedNames = characters
    .filter((character) => !excludedNames.includes(character.name))
    .map((character) => character.name);
  const isAllSelected = characters.length > 0 && selectedNames.length === characters.length;
  const isPartiallySelected = selectedNames.length > 0 && !isAllSelected;
  const statusValues = Object.values(statuses);
  const successCount = statusValues.filter((status) => status === 'success').length;
  const errorCount = statusValues.filter((status) => status === 'error').length;
  const completedCount = successCount + errorCount;

  function handleToggleCharacter(name: string, isChecked: boolean) {
    setExcludedNames((previous) =>
      isChecked ? previous.filter((item) => item !== name) : [...previous, name],
    );
  }

  return (
    <div className={styles['combat-power-content']}>
      <div className={styles['intro']}>
        <p>갱신할 캐릭터를 선택하세요.</p>
        <span>할일 테이블에 등록된 캐릭터의 전투력을 불러옵니다.</span>
      </div>

      {characters.length === 0 ? (
        <div className={styles['empty']}>
          <p>등록된 캐릭터가 없습니다.</p>
          <span>할일 테이블에 캐릭터를 추가하면 여기에 표시됩니다.</span>
        </div>
      ) : (
        <>
          <div className={styles['selection-header']}>
            <Checkbox
              isChecked={isAllSelected}
              isIndeterminate={isPartiallySelected}
              isDisabled={isRefreshing}
              onChange={(isChecked) =>
                setExcludedNames(isChecked ? [] : characters.map((character) => character.name))
              }
              label="전체 선택"
            />
            <span>
              <strong>{selectedNames.length}</strong> / {characters.length}명 선택
            </span>
          </div>
          <ul className={styles['character-list']} aria-label="갱신할 캐릭터">
            {characters.map((character) => {
              const status = statuses[character.name];
              return (
                <li key={character.name}>
                  <Checkbox
                    className={styles['character-row']}
                    isChecked={!excludedNames.includes(character.name)}
                    isDisabled={isRefreshing}
                    onChange={(isChecked) => handleToggleCharacter(character.name, isChecked)}
                    ariaLabel={`${character.name} 선택`}
                    label={
                      <span className={styles['character-content']}>
                        <span className={styles['character-info']}>
                          {character.imageUrl && <img src={character.imageUrl} alt="" />}
                          <span className={styles['character-name']}>{character.name}</span>
                        </span>
                        <span className={styles['character-metrics']}>
                          <span className={styles['combat-power']}>
                            전투력 <strong>{character.combatPower ?? '—'}</strong>
                          </span>
                          <span className={styles['updated-at']}>
                            {character.combatPowerUpdatedAt
                              ? `최근 갱신 ${new Date(character.combatPowerUpdatedAt).toLocaleString('ko-KR')}`
                              : '아직 갱신하지 않음'}
                          </span>
                          {status && (
                            <span
                              className={`${styles['refresh-status']} ${styles[`is-${status}`]}`}
                            >
                              {STATUS_LABELS[status]}
                            </span>
                          )}
                        </span>
                      </span>
                    }
                  />
                </li>
              );
            })}
          </ul>
        </>
      )}

      <div className={styles['action-bar']}>
        <div className={styles['summary']} role="status" aria-live="polite">
          {isRefreshing
            ? `갱신 중 ${completedCount} / ${statusValues.length}명`
            : statusValues.length > 0
              ? `갱신 완료 ${successCount}명${errorCount > 0 ? ` · 실패 ${errorCount}명` : ''}`
              : `${selectedNames.length}명의 전투력을 갱신합니다.`}
          {errorCount > 0 && !isRefreshing && (
            <span>실패한 캐릭터는 다시 선택해 갱신할 수 있습니다.</span>
          )}
        </div>
        <Button
          size="large"
          isLoading={isRefreshing}
          isDisabled={selectedNames.length === 0}
          onClick={() => void onRefresh(selectedNames)}
        >
          {isRefreshing ? '갱신 중' : `선택한 ${selectedNames.length}명 갱신`}
        </Button>
      </div>
    </div>
  );
}
