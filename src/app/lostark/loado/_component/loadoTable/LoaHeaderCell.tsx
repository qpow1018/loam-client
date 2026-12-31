'use client';

import { useState } from 'react';
import { GiCrossedSwords } from 'react-icons/gi';

import type { TTaskTableColumn } from '@/types/taskTable';

import type { TDragHandleProps } from '@/components/common/draggableList/DraggableList';
import CharacterModal from './characterModal/CharacterModal';

import styles from './loaHeaderCell.module.scss';

export default function LoaHeaderCell(props: {
  column: TTaskTableColumn;
  dragHandleProps: TDragHandleProps;
  onChange: (next: TTaskTableColumn) => void;
  onDelete: () => void;
}) {
  const { column, dragHandleProps, onChange, onDelete } = props;

  const [isModalOpen, setIsModalOpen] = useState(false);

  function handleSubmit(next: TTaskTableColumn) {
    onChange(next);
    setIsModalOpen(false);
  }

  function handleDelete() {
    setIsModalOpen(false);
    onDelete();
  }

  function handleContextMenu(e: React.MouseEvent) {
    e.preventDefault();
    setIsModalOpen(true);
  }

  return (
    <>
      <div {...dragHandleProps} className={styles['header-cell']} onContextMenu={handleContextMenu}>
        <div className={styles['character-info']}>
          {column.imageUrl && (
            <div className={styles['icon-box']}>
              <img src={column.imageUrl} alt="" />
            </div>
          )}
          <div className={styles['character-text']}>
            <span className={styles['nickname']}>{column.name}</span>
            <span
              className={styles['combat-power']}
              aria-label={`전투력 ${column.combatPower ?? '미조회'}`}
            >
              <GiCrossedSwords size={10} aria-hidden="true" />
              {column.combatPower ?? '—'}
            </span>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <CharacterModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          editingData={column}
          onSubmit={handleSubmit}
          onDelete={handleDelete}
        />
      )}
    </>
  );
}
