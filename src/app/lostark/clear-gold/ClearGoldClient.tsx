'use client';

import { useState } from 'react';

import Tabs from '@/components/common/tabs/Tabs';
import ClearGoldPanel from '@/app/lostark/clear-gold/_component/ClearGoldPanel';
import CombatGoldPanel from '@/app/lostark/clear-gold/_component/CombatGoldPanel';

import styles from './clearGoldClient.module.scss';

type TClearGoldTab = 'clear-gold' | 'combat-gold';

const CLEAR_GOLD_TABS = [
  { value: 'combat-gold', label: '전투력별 골드' },
  { value: 'clear-gold', label: '클리어 골드' },
] as const;

export default function ClearGoldClient() {
  const [activeTab, setActiveTab] = useState<TClearGoldTab>('combat-gold');

  return (
    <div className={styles['clear-gold-client']}>
      <main className={styles['clear-gold-container']}>
        <div className={styles['tab-section']}>
          <Tabs<TClearGoldTab>
            options={CLEAR_GOLD_TABS}
            value={activeTab}
            onChange={(next) => setActiveTab(next)}
          />
        </div>

        {activeTab === 'clear-gold' && <ClearGoldPanel />}
        {activeTab === 'combat-gold' && <CombatGoldPanel />}
      </main>
    </div>
  );
}
