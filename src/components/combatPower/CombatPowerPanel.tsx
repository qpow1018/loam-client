import SidePanel from '@/components/common/sidePanel/SidePanel';

export default function CombatPowerPanel(props: { isOpen: boolean; onClose: () => void }) {
  const { isOpen, onClose } = props;

  return (
    <SidePanel id="combat-power-panel" isOpen={isOpen} onClose={onClose} title="전투력 갱신">
      {null}
    </SidePanel>
  );
}
