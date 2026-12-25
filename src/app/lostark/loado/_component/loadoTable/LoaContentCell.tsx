'use client';

import { useState } from 'react';

import type { TTaskTableCellValue } from '@/types/taskTable';
import { TASK_TABLE_CYCLE_POLICIES } from '@/define/taskTable';
import { commitCellWrite } from '@/app/lostark/loado/_util/taskTableCell';
import { isWeekdayActive } from '@/app/lostark/loado/_util/taskTableCycle';

import TextEditModal from './textEditModal/TextEditModal';
import CellSettingsModal from './cellSettingsModal/CellSettingsModal';

import styles from './loaContentCell.module.scss';

import {
  MdCheckBox,
  MdCheckBoxOutlineBlank,
  MdIndeterminateCheckBox,
  MdPause,
} from 'react-icons/md';

type TDisplayState = 'checked' | 'unchecked' | 'unavailable' | 'skip' | null;

const REST_GAUGE_NEXT_STATE = {
  unchecked: 'checked',
  checked: 'skip',
  skip: 'unchecked',
} as const;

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
  const isRestGaugeBelowThreshold =
    cell.role === 'restGauge' && cell.restGauge < cell.restGaugeUnavailableThreshold;
  const isUnavailable = isInactiveWeekday || isRestGaugeBelowThreshold;
  const tooltip =
    cell.role === 'restGauge'
      ? `휴식게이지 ${cell.restGauge}${
          !isRestGaugeBelowThreshold && cell.checkboxState === 'skip' ? ' · 수동 스킵' : ''
        }`
      : undefined;

  const displayedState: TDisplayState =
    cell.role === 'text' ? null : isUnavailable ? 'unavailable' : cell.checkboxState;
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
    if (isUnavailable) return;

    if (cell.role === 'restGauge') {
      handleChange({ ...cell, checkboxState: REST_GAUGE_NEXT_STATE[cell.checkboxState] });
      return;
    }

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
        className={styles['content-cell']}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
      >
        {renderStateIcon(displayedState)}

        {displayedText && <span className={styles['text']}>{displayedText}</span>}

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
    case 'skip':
      return <MdIndeterminateCheckBox size={18} aria-label="수동 스킵" />;
    case null:
      return null;
  }
}
