'use client';

import { useState } from 'react';

import type { TTaskTableCellValue } from '@/types/taskTable';
import { TASK_TABLE_CYCLE_POLICIES } from '@/define/taskTable';
import { commitCellWrite } from '@/app/lostark/loado/_util/taskTableCell';
import { isWeekdayActive } from '@/app/lostark/loado/_util/taskTableCycle';
import {
  END_CONTENT_DIFFICULTY_OPTIONS,
  END_CONTENT_MODE_OPTIONS,
} from '@/app/lostark/loado/_define/options';

import TextEditModal from './textEditModal/TextEditModal';
import CellSettingsModal from './cellSettingsModal/CellSettingsModal';

import styles from './loaContentCell.module.scss';

import { MdCheckBox, MdCheckBoxOutlineBlank, MdPause } from 'react-icons/md';
import { LuCoins, LuGift, LuUserRound, LuUsers } from 'react-icons/lu';

type TDisplayState = 'checked' | 'unchecked' | 'unavailable' | null;

const CYCLE_POLICY = TASK_TABLE_CYCLE_POLICIES.lostark;

export default function LoaContentCell(props: {
  cell: TTaskTableCellValue;
  onChange: (next: TTaskTableCellValue) => void;
}) {
  const { cell, onChange } = props;

  const [isTextEditModalOpen, setIsTextEditModalOpen] = useState(false);
  const [isCellSettingsModalOpen, setIsCellSettingsModalOpen] = useState(false);

  const isInactiveWeekday =
    cell.role === 'weekdayContent' && !isWeekdayActive(cell.weekdays, CYCLE_POLICY);
  const displayedState: TDisplayState =
    cell.role === 'text' ? null : isInactiveWeekday ? 'unavailable' : cell.checkboxState;
  const displayedText = cell.role === 'text' ? cell.text : cell.checkboxLabel;

  function handleChange(next: TTaskTableCellValue) {
    onChange(commitCellWrite(next, CYCLE_POLICY));
  }

  function handleCellSettingsSubmit(next: TTaskTableCellValue) {
    handleChange(next);
    setIsCellSettingsModalOpen(false);
  }

  function handleClick() {
    if (cell.role === 'text') {
      setIsTextEditModalOpen(true);
      return;
    }
    if (isInactiveWeekday) return;

    handleChange({
      ...cell,
      checkboxState: cell.checkboxState === 'checked' ? 'unchecked' : 'checked',
    });
  }

  function handleSaveText(next: string) {
    if (cell.role !== 'text') return;
    handleChange({ ...cell, text: next });
    setIsTextEditModalOpen(false);
  }

  function handleContextMenu(e: React.MouseEvent) {
    e.preventDefault();
    setIsCellSettingsModalOpen(true);
  }

  return (
    <>
      <div
        className={`${styles['content-cell']} ${cell.role === 'endContent' ? styles['is-end-content'] : ''}`}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
      >
        {renderStateIcon(displayedState)}

        {cell.role === 'endContent' ? (
          <>
            <span className={styles['end-content-info']}>
              <span className={styles['raid-chip']}>
                <span className={styles['raid-mode']}>
                  {cell.raidMode === 'party' ? (
                    <LuUsers aria-hidden="true" />
                  ) : (
                    <LuUserRound aria-hidden="true" />
                  )}
                  {END_CONTENT_MODE_OPTIONS.find((option) => option.value === cell.raidMode)?.label}
                </span>
                <span
                  className={`${styles['difficulty']} ${styles[`difficulty-${cell.difficulty}`]}`}
                >
                  {
                    END_CONTENT_DIFFICULTY_OPTIONS.find(
                      (option) => option.value === cell.difficulty,
                    )?.label
                  }
                </span>
              </span>
              <span
                className={`${styles['gold-indicator']} ${!cell.isGoldRewardEnabled ? styles['is-disabled'] : ''}`}
                role="img"
                aria-label={cell.isGoldRewardEnabled ? '골드 수령' : '골드 미수령 · 추가 보상만'}
                title={cell.isGoldRewardEnabled ? '골드 수령' : '골드 미수령 · 추가 보상만'}
              >
                {cell.isGoldRewardEnabled ? (
                  <LuCoins aria-hidden="true" />
                ) : (
                  <LuGift aria-hidden="true" />
                )}
              </span>
            </span>
            {displayedText && <span className={styles['text']}>{displayedText}</span>}
          </>
        ) : (
          displayedText && <span className={styles['text']}>{displayedText}</span>
        )}
      </div>

      {isTextEditModalOpen && cell.role === 'text' && (
        <TextEditModal
          isOpen={isTextEditModalOpen}
          onClose={() => setIsTextEditModalOpen(false)}
          initialText={cell.text}
          onSubmit={handleSaveText}
        />
      )}

      {isCellSettingsModalOpen && (
        <CellSettingsModal
          isOpen={isCellSettingsModalOpen}
          cell={cell}
          onClose={() => setIsCellSettingsModalOpen(false)}
          onSubmit={handleCellSettingsSubmit}
        />
      )}
    </>
  );
}

function renderStateIcon(state: TDisplayState) {
  switch (state) {
    case 'checked':
      return <MdCheckBox size={18} />;
    case 'unchecked':
      return <MdCheckBoxOutlineBlank size={18} />;
    case 'unavailable':
      return <MdPause size={18} />;
    case null:
      return null;
  }
}
