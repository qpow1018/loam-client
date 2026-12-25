import type { TTaskTableCellValueEndContent } from '@/types/taskTable';
import {
  END_CONTENT_DIFFICULTY_OPTIONS,
  END_CONTENT_MODE_OPTIONS,
} from '@/app/lostark/loado/_define/options';
import ButtonGroup from '@/components/common/buttonGroup/ButtonGroup';
import FormRow from '@/app/lostark/loado/_component/loadoTable/FormRow';

export default function EndContentFields(props: {
  cell: TTaskTableCellValueEndContent;
  onChange: (next: TTaskTableCellValueEndContent) => void;
}) {
  const { cell, onChange } = props;

  return (
    <>
      <FormRow label="상태">
        <ButtonGroup
          options={[
            { value: 'unchecked', label: '미체크' },
            { value: 'checked', label: '체크' },
          ]}
          value={cell.checkboxState}
          onChange={(checkboxState) => onChange({ ...cell, checkboxState })}
        />
      </FormRow>
      <FormRow label="파티 타입">
        <ButtonGroup
          options={END_CONTENT_MODE_OPTIONS}
          value={cell.raidMode}
          onChange={(raidMode) => onChange({ ...cell, raidMode })}
        />
      </FormRow>
      <FormRow label="난이도">
        <ButtonGroup
          options={END_CONTENT_DIFFICULTY_OPTIONS}
          value={cell.difficulty}
          onChange={(difficulty) => onChange({ ...cell, difficulty })}
        />
      </FormRow>
      <FormRow label="골드 수령">
        <ButtonGroup
          options={[
            { value: 'enabled', label: '받음' },
            { value: 'disabled', label: '받지 않음' },
          ]}
          value={cell.isGoldRewardEnabled ? 'enabled' : 'disabled'}
          onChange={(value) => onChange({ ...cell, isGoldRewardEnabled: value === 'enabled' })}
        />
      </FormRow>
    </>
  );
}
