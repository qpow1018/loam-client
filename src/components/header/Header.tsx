'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

import CombatPowerPanel from '@/components/combatPower/CombatPowerPanel';
import CloudBackupReminder from '@/components/header/CloudBackupReminder';
import RewardsPanel from '@/components/rewards/RewardsPanel';

import styles from './header.module.scss';

type THeaderMenu = {
  name: string;
  link: string;
};

const PRIMARY_MENUS: THeaderMenu[] = [
  { name: '할일', link: '/lostark/loado' },
  { name: '메인캐릭터', link: '/lostark/my-characters' },
  { name: '전체캐릭터', link: '/lostark/all-characters' },
  { name: '클리어 골드', link: '/lostark/clear-gold' },
];

const SETTINGS_MENU: THeaderMenu = { name: '설정', link: '/settings' };

export default function Header(props: { isBackupReminderVisible?: boolean }) {
  const { isBackupReminderVisible = true } = props;
  const pathname = usePathname();
  const [openPanel, setOpenPanel] = useState<'combatPower' | 'rewards' | null>(null);
  const isCombatPowerPanelOpen = openPanel === 'combatPower';
  const isRewardsPanelOpen = openPanel === 'rewards';

  function handleClosePanel() {
    setOpenPanel(null);
  }

  function renderMenu(menu: THeaderMenu) {
    const menuPathname = menu.link.split('?')[0];
    const isActive = pathname === menuPathname || pathname.startsWith(`${menuPathname}/`);

    return (
      <Link
        key={menu.link}
        href={menu.link}
        className={`${styles['navigation-link']} ${isActive ? styles['is-active'] : ''}`}
        aria-current={isActive ? 'page' : undefined}
      >
        {menu.name}
      </Link>
    );
  }

  return (
    <header className={styles['header']}>
      <Link href="/lostark/loado" className={styles['logo']} aria-label="LoaM 홈">
        LoaM
      </Link>

      <nav className={styles['primary-navigation']} aria-label="주요 메뉴">
        {PRIMARY_MENUS.map(renderMenu)}

        <span className={styles['tool-divider']} aria-hidden="true" />
        <button
          type="button"
          className={`${styles['navigation-link']} ${isRewardsPanelOpen ? styles['is-active'] : ''}`}
          aria-expanded={isRewardsPanelOpen}
          aria-controls={isRewardsPanelOpen ? 'rewards-panel' : undefined}
          onClick={() => setOpenPanel(isRewardsPanelOpen ? null : 'rewards')}
        >
          보상표
        </button>
        <button
          type="button"
          className={`${styles['navigation-link']} ${isCombatPowerPanelOpen ? styles['is-active'] : ''}`}
          aria-expanded={isCombatPowerPanelOpen}
          aria-controls={isCombatPowerPanelOpen ? 'combat-power-panel' : undefined}
          onClick={() => setOpenPanel(isCombatPowerPanelOpen ? null : 'combatPower')}
        >
          전투력 갱신
        </button>

        <div className={styles['backup-reminder-slot']}>
          {isBackupReminderVisible && <CloudBackupReminder settingsLink="/settings#backup" />}
        </div>
      </nav>

      <nav className={styles['utility-navigation']} aria-label="보조 메뉴">
        {renderMenu(SETTINGS_MENU)}
      </nav>

      {isCombatPowerPanelOpen && (
        <CombatPowerPanel isOpen={isCombatPowerPanelOpen} onClose={handleClosePanel} />
      )}
      {isRewardsPanelOpen && (
        <RewardsPanel isOpen={isRewardsPanelOpen} onClose={handleClosePanel} />
      )}
    </header>
  );
}
