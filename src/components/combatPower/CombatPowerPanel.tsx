'use client';

import { useRef, useState } from 'react';
import { IoTriangle } from 'react-icons/io5';

import api from '@/api';
import Button from '@/components/common/button/Button';
import Checkbox from '@/components/common/form/Checkbox';
import SidePanel from '@/components/common/sidePanel/SidePanel';
import { useLoadoTableData } from '@/hooks/useLoadoTableData';
import type { TTaskTableColumn } from '@/types/taskTable';
import { getLoadoTableData, saveLoadoTableData } from '@/utils/loadoTableData';
import { applyCombatPowerUpdate, parseCombatPower } from '@/utils/taskTable';
import toast from '@/utils/toast';

import styles from './combatPowerPanel.module.scss';

type TCombatPowerPreview = {
  targets: TTaskTableColumn[];
  status: 'pending' | 'loading' | 'success' | 'error';
  combatPower?: string;
  fetchedAt?: string;
};

export default function CombatPowerPanel(props: { isOpen: boolean; onClose: () => void }) {
  const { isOpen, onClose } = props;
  const [data] = useLoadoTableData();
  const [previews, setPreviews] = useState<Record<string, TCombatPowerPreview>>({});
  const [excludedNames, setExcludedNames] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const isLoadingRef = useRef(false);
  const characters = [
    ...new Map((data?.columns ?? []).map((column) => [column.name, column])).values(),
  ];
  const selectableCharacters = characters.filter((character) =>
    isPreviewSelectable(character, previews[character.name]),
  );
  const selectedNames = selectableCharacters
    .filter((character) => !excludedNames.includes(character.name))
    .map((character) => character.name);

  async function handleLoad() {
    if (isLoadingRef.current) return;
    const columns = getLoadoTableData().columns;
    const names = [...new Set(columns.map((column) => column.name))];
    if (names.length === 0) return;

    isLoadingRef.current = true;
    setIsLoading(true);
    setExcludedNames([]);
    const pending: Record<string, TCombatPowerPreview> = Object.fromEntries(
      names.map((name) => [
        name,
        {
          targets: columns.filter((column) => column.name === name),
          status: 'pending',
        },
      ]),
    );
    setPreviews(pending);
    let failedCount = 0;

    try {
      for (const name of names) {
        setPreviews((previous) => ({
          ...previous,
          [name]: { ...pending[name], status: 'loading' },
        }));
        try {
          const response = await api.lostark.getCharacterDetails(name);
          const combatPower = response.data.summary.profiles.combatPower;
          const nextPower = parseCombatPower(combatPower ?? undefined);
          if (!combatPower || nextPower === null) throw new Error('전투력 정보가 없습니다.');
          const isNotIncreased = getLoadoTableData().columns.some(
            (column) =>
              column.name === name && (parseCombatPower(column.combatPower) ?? -1) >= nextPower,
          );
          if (isNotIncreased) setExcludedNames((previous) => [...previous, name]);
          setPreviews((previous) => ({
            ...previous,
            [name]: {
              ...pending[name],
              status: 'success',
              combatPower,
              fetchedAt: new Date().toISOString(),
            },
          }));
        } catch {
          failedCount++;
          setPreviews((previous) => ({
            ...previous,
            [name]: { ...pending[name], status: 'error' },
          }));
        }
      }
      if (failedCount > 0) {
        toast.error(`${names.length}명 중 ${failedCount}명의 전투력을 불러오지 못했습니다.`);
      } else {
        toast.success('전투력 정보를 불러왔습니다.');
      }
    } finally {
      isLoadingRef.current = false;
      setIsLoading(false);
    }
  }

  function handleApply() {
    if (isLoadingRef.current || selectedNames.length === 0) return;
    let next = getLoadoTableData();
    let appliedCount = 0;

    for (const name of selectedNames) {
      const preview = previews[name];
      if (preview?.status !== 'success' || preview.combatPower === undefined || !preview.fetchedAt)
        continue;
      const targets = next.columns.filter(
        (column) => column.name === name && isPreviewSelectable(column, preview),
      );
      if (targets.length === 0) continue;
      next = applyCombatPowerUpdate(next, targets, preview.combatPower, preview.fetchedAt);
      appliedCount++;
    }

    try {
      if (appliedCount === 0) return;
      saveLoadoTableData(next);
      toast.success('전투력을 적용했습니다.');
    } catch {
      toast.error('저장하지 못했습니다. 다시 적용해주세요.');
    }
  }

  function handleToggleCharacter(name: string, isChecked: boolean) {
    setExcludedNames((previous) =>
      isChecked ? previous.filter((item) => item !== name) : [...previous, name],
    );
  }

  return (
    <SidePanel id="combat-power-panel" isOpen={isOpen} onClose={onClose} title="전투력 갱신">
      <div className={styles['combat-power-content']}>
        <div className={styles['action-bar']}>
          <div className={styles['load-actions']}>
            <Button
              color="gray"
              size="large"
              isLoading={isLoading}
              isDisabled={characters.length === 0}
              onClick={() => void handleLoad()}
            >
              전투력 불러오기
            </Button>
            <Button
              size="large"
              isDisabled={isLoading || selectedNames.length === 0}
              onClick={handleApply}
            >
              적용하기
            </Button>
          </div>
        </div>

        {characters.length === 0 ? (
          <div className={styles['empty']}>
            <p>등록된 캐릭터가 없습니다.</p>
            <span>할일 테이블에 캐릭터를 추가하면 여기에 표시됩니다.</span>
          </div>
        ) : (
          <ul className={styles['character-list']} aria-label="전투력 비교 및 적용할 캐릭터">
            {characters.map((character) => {
              const preview = previews[character.name];
              const currentPower = parseCombatPower(character.combatPower);
              const nextPower = parseCombatPower(preview?.combatPower);
              const isDecreased =
                currentPower !== null && nextPower !== null && nextPower < currentPower;
              const isIncreased =
                currentPower !== null && nextPower !== null && nextPower > currentPower;
              const isChanged = nextPower !== null && nextPower !== currentPower;
              return (
                <li key={character.name}>
                  <Checkbox
                    className={styles['character-row']}
                    isChecked={selectedNames.includes(character.name)}
                    isDisabled={isLoading || !isPreviewSelectable(character, preview)}
                    onChange={(isChecked) => handleToggleCharacter(character.name, isChecked)}
                    ariaLabel={`${character.name} 적용 선택`}
                    label={
                      <span className={styles['character-content']}>
                        <span className={styles['character-info']}>
                          {character.imageUrl && <img src={character.imageUrl} alt="" />}
                          <span className={styles['character-name']}>{character.name}</span>
                        </span>
                        <span className={styles['combat-power']}>
                          전투력 <strong>{character.combatPower ?? '—'}</strong>
                          {isChanged && (
                            <strong
                              className={`${styles['power-change']} ${isDecreased ? styles['is-decreased'] : isIncreased ? styles['is-increased'] : ''}`}
                            >
                              {(isDecreased || isIncreased) && (
                                <IoTriangle aria-label={isDecreased ? '하락' : '상승'} size={10} />
                              )}
                              {preview?.combatPower}
                            </strong>
                          )}
                        </span>
                      </span>
                    }
                  />
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </SidePanel>
  );
}

function isPreviewSelectable(
  character: TTaskTableColumn,
  preview: TCombatPowerPreview | undefined,
): boolean {
  if (
    preview?.status !== 'success' ||
    !preview.targets.some((target) => target.id === character.id && target.name === character.name)
  )
    return false;
  return parseCombatPower(preview.combatPower) !== null;
}
