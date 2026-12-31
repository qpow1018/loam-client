'use client';

import { useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

import type {
  TTaskTableData,
  TTaskTableColumn,
  TTaskTableRow,
  TTaskTableCellValue,
} from '@/types/taskTable';
import { TASK_TABLE_CYCLE_POLICIES } from '@/define/taskTable';
import { createEmptyCell, syncCells } from '@/utils/taskTableCell';
import {
  addColumn,
  updateColumn,
  deleteColumn,
  reorderColumns,
  addRow,
  updateRow,
  deleteRow,
  reorderRows,
  updateCell,
} from '@/app/lostark/loado/_util/taskTableData';
import { useLoadoTableData } from '@/hooks/useLoadoTableData';

import DraggableList from '@/components/common/draggableList/DraggableList';
import RowDivider from '@/app/lostark/loado/_component/loadoTable/RowDivider';
import LoaCornerCell from './LoaCornerCell';
import LoaHeaderCell from './LoaHeaderCell';
import LoaRowLabelCell from './LoaRowLabelCell';
import LoaContentCell from './LoaContentCell';

import styles from './loadoTable.module.scss';

const CYCLE_POLICY = TASK_TABLE_CYCLE_POLICIES.lostark;
const SYNC_OPTIONS = { cyclePolicy: CYCLE_POLICY };

export default function LoadoTable() {
  const [data, setData] = useLoadoTableData();

  useEffect(() => {
    function resync() {
      setData((previous) => syncCells(previous, SYNC_OPTIONS));
    }

    resync();
    document.addEventListener('visibilitychange', resync);
    window.addEventListener('focus', resync);
    const intervalId = window.setInterval(resync, 5 * 60 * 1000);

    return () => {
      document.removeEventListener('visibilitychange', resync);
      window.removeEventListener('focus', resync);
      window.clearInterval(intervalId);
    };
  }, [setData]);

  if (data === null) return null;

  return <LoadoTableContent data={data} setData={setData} />;
}

function LoadoTableContent(props: {
  data: TTaskTableData;
  setData: React.Dispatch<React.SetStateAction<TTaskTableData>>;
}) {
  const { data, setData } = props;

  const handleAddColumn = (next: TTaskTableColumn) =>
    setData((prev) => addColumn(prev, next, CYCLE_POLICY));
  const handleUpdateColumn = (next: TTaskTableColumn) =>
    setData((prev) => updateColumn(prev, next));
  const handleDeleteColumn = (colId: string) => setData((prev) => deleteColumn(prev, colId));
  const handleReorderColumns = (columns: TTaskTableColumn[]) =>
    setData((prev) => reorderColumns(prev, columns));

  const handleAddRow = (next: TTaskTableRow) => setData((prev) => addRow(prev, next, CYCLE_POLICY));
  const handleUpdateRow = (next: TTaskTableRow) => setData((prev) => updateRow(prev, next));
  const handleDeleteRow = (rowId: string) => setData((prev) => deleteRow(prev, rowId));
  const handleReorderRows = (rows: TTaskTableRow[]) => setData((prev) => reorderRows(prev, rows));

  const handleUpdateCell = (rowId: string, colId: string, next: TTaskTableCellValue) =>
    setData((prev) => updateCell(prev, rowId, colId, next));

  return (
    <div className={styles['loado-table']}>
      <div className={styles['header-row']}>
        <LoaCornerCell
          onAddCharacter={handleAddColumn}
          onAddTask={handleAddRow}
          onAddDivider={() => handleAddRow({ kind: 'divider', id: uuidv4() })}
        />

        <DraggableList<TTaskTableColumn>
          items={data.columns}
          getId={(c) => c.id}
          direction="horizontal"
          onReorder={handleReorderColumns}
        >
          {(col, { dragHandleProps }) => (
            <LoaHeaderCell
              column={col}
              dragHandleProps={dragHandleProps}
              onChange={handleUpdateColumn}
              onDelete={() => handleDeleteColumn(col.id)}
            />
          )}
        </DraggableList>
      </div>

      <DraggableList<TTaskTableRow>
        items={data.rows}
        getId={(r) => r.id}
        direction="vertical"
        onReorder={handleReorderRows}
      >
        {(row, { dragHandleProps }) =>
          row.kind === 'divider' ? (
            <RowDivider
              dragHandleProps={dragHandleProps}
              onDelete={() => handleDeleteRow(row.id)}
            />
          ) : (
            <div className={styles['row']}>
              <LoaRowLabelCell
                dragHandleProps={dragHandleProps}
                row={row}
                onChange={handleUpdateRow}
                onDelete={() => handleDeleteRow(row.id)}
              />
              {data.columns.map((col) => (
                <LoaContentCell
                  key={col.id}
                  cell={data.cells[row.id]?.[col.id] ?? createEmptyCell(row, CYCLE_POLICY)}
                  onChange={(next) => handleUpdateCell(row.id, col.id, next)}
                />
              ))}
            </div>
          )
        }
      </DraggableList>
    </div>
  );
}
