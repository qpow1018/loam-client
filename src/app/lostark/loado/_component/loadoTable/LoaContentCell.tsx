'use client';

import { useState } from 'react';

import type { TTaskTableCellValue } from '@/types/taskTable';
import { commitCellWrite, isWeekdayActive } from '@/utils/taskTable';
import {
  TASK_TABLE_CYCLE_POLICIES,
  END_CONTENT_DIFFICULTY_OPTIONS,
  END_CONTENT_MODE_OPTIONS,
} from '@/define/loado';

import TextEditModal from './textEditModal/TextEditModal';
import CellSettingsModal from './cellSettingsModal/CellSettingsModal';

import styles from './loaContentCell.module.scss';

import { GiTwoCoins } from 'react-icons/gi';
import { MdCheckBox, MdCheckBoxOutlineBlank, MdPause } from 'react-icons/md';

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
  const tooltip =
    cell.role === 'endContent'
      ? `${END_CONTENT_MODE_OPTIONS.find((option) => option.value === cell.raidMode)?.label} · ${cell.isGoldRewardEnabled ? '골드 수령' : '골드 미수령'}`
      : undefined;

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
          <span className={styles['end-content-info']}>
            <span className={`${styles['difficulty']} ${styles[`difficulty-${cell.difficulty}`]}`}>
              {
                END_CONTENT_DIFFICULTY_OPTIONS.find((option) => option.value === cell.difficulty)
                  ?.label
              }
              {cell.isGoldRewardEnabled && (
                <GiTwoCoins
                  className={styles['gold-icon']}
                  size={12}
                  role="img"
                  aria-label="골드 수령"
                />
              )}
            </span>
          </span>
        ) : (
          displayedText && <span className={styles['text']}>{displayedText}</span>
        )}
        {tooltip && <span className={styles['tooltip']}>{tooltip}</span>}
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
