'use client';

import { useState } from 'react';

import { CLEAR_GOLD_REWARDS } from '@/app/lostark/clear-gold/_define/clearGoldRewards';
import type {
  TClearGoldMode,
  TClearGoldRewardDifficulty,
  TClearGoldRewardContent,
} from '@/app/lostark/clear-gold/_type/clearGold';
import { calculateClearGoldSummary, formatGold } from '@/app/lostark/clear-gold/_util/clearGold';

import styles from './clearGoldPanel.module.scss';

const MODES = [
  { value: 'party', label: '파티 레이드' },
  { value: 'companion', label: '동료 레이드' },
] as const;

export default function ClearGoldPanel() {
  const [selectedContentId, setSelectedContentId] = useState<string>(CLEAR_GOLD_REWARDS[0].id);
  const [mode, setMode] = useState<TClearGoldMode>('party');
  const content = CLEAR_GOLD_REWARDS.find((item) => item.id === selectedContentId)!;
  const difficulties = content.difficulties
    .filter((difficulty) => difficulty.mode === mode)
    .toSorted((a, b) => b.minCombatPower - a.minCombatPower);

  return (
    <section className={styles['clear-gold-panel']}>
      <nav className={styles['content-list']} aria-label="클리어 골드 콘텐츠">
        {CLEAR_GOLD_REWARDS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === selectedContentId}
            className={`${styles['content-chip']} ${item.id === selectedContentId ? styles['is-selected'] : ''}`}
            onClick={() => setSelectedContentId(item.id)}
          >
            {item.name}
          </button>
        ))}
      </nav>
      <div className={styles['selected-content']}>
        <OverviewContent content={content} />
        <section className={styles['detail-section']} aria-label="콘텐츠별 상세 보상">
          <div className={styles['detail-panel']}>
            <p className={styles['equipment-reward']}>
              <span>주요 보상</span>
              <strong>{content.equipmentReward}</strong>
            </p>
            <div className={styles['mode-selector']} role="group" aria-label="레이드 모드">
              {MODES.map((item) => (
                <button
                  type="button"
                  key={item.value}
                  aria-pressed={mode === item.value}
                  onClick={() => setMode(item.value)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className={styles['difficulty-list']} key={`${content.id}-${mode}`}>
              {difficulties.map((difficulty) => (
                <DifficultyReward key={difficulty.id} difficulty={difficulty} />
              ))}
            </div>
          </div>
        </section>
      </div>
    </section>
  );
}

function OverviewContent({ content }: { content: TClearGoldRewardContent }) {
  const difficulties = Array.from(
    new Map(content.difficulties.map((difficulty) => [difficulty.name, difficulty])).values(),
  ).toSorted((a, b) => b.minCombatPower - a.minCombatPower);

  return (
    <section className={styles['overview']} aria-label={`${content.name} 보상 요약`}>
      <header className={styles['raid-header']}>
        <h2>{content.name}</h2>
      </header>
      <table className={styles['overview-table']}>
        <caption>{content.name} 난이도별 파티·동료 레이드 보상</caption>
        <thead>
          <tr>
            <th scope="col">난이도</th>
            <th scope="col">최소 전투력</th>
            <th scope="col">
              파티 골드 <span>일반 / 귀속</span>
            </th>
            <th scope="col">
              동료 골드 <span>귀속</span>
            </th>
            <th scope="col">더보기 비용</th>
          </tr>
        </thead>
        <tbody>
          {difficulties.map((difficulty) => {
            const party = content.difficulties.find(
              (item) => item.name === difficulty.name && item.mode === 'party',
            );
            const companion = content.difficulties.find(
              (item) => item.name === difficulty.name && item.mode === 'companion',
            );
            const partyGold = party ? calculateClearGoldSummary(party.gates) : null;
            const companionGold = companion ? calculateClearGoldSummary(companion.gates) : null;
            const extraRewardCost = difficulty.gates.reduce(
              (total, gate) => total + gate.extraRewardCost,
              0,
            );

            return (
              <tr key={difficulty.name}>
                <th scope="row">{difficulty.name}</th>
                <td>{formatGold(difficulty.minCombatPower)}</td>
                <td>
                  {partyGold ? (
                    <>
                      <strong className={styles['gold-value']}>
                        {formatGold(partyGold.totalGold)}
                      </strong>
                      <span className={styles['gold-breakdown']}>
                        {formatGold(partyGold.tradableGold)} / {formatGold(partyGold.boundGold)}
                      </span>
                    </>
                  ) : (
                    <span aria-label="파티 레이드 미제공">—</span>
                  )}
                </td>
                <td>
                  {companionGold ? (
                    <strong className={styles['gold-value']}>
                      {formatGold(companionGold.totalGold)}
                    </strong>
                  ) : (
                    <span aria-label="동료 레이드 미제공">—</span>
                  )}
                </td>
                <td>{formatGold(extraRewardCost)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

function DifficultyReward({ difficulty }: { difficulty: TClearGoldRewardDifficulty }) {
  const summary = calculateClearGoldSummary(difficulty.gates);
  const extraRewardCost = difficulty.gates.reduce((total, gate) => total + gate.extraRewardCost, 0);

  return (
    <details className={styles['difficulty-item']}>
      <summary className={styles['difficulty-summary']}>
        <strong className={styles['difficulty-name']}>{difficulty.name}</strong>
        <div>
          <span>최소 전투력</span>
          <strong>{formatGold(difficulty.minCombatPower)}</strong>
        </div>
        <div>
          <span>총 골드</span>
          <strong className={styles['gold-value']}>{formatGold(summary.totalGold)} G</strong>
        </div>
        <div>
          <span>일반 / 귀속</span>
          <strong>
            {formatGold(summary.tradableGold)} / {formatGold(summary.boundGold)}
          </strong>
        </div>
      </summary>
      <div className={styles['gate-region']}>
        <table>
          <caption>{difficulty.name} 관문별 보상 · 단위 G</caption>
          <thead>
            <tr>
              <th scope="col">관문</th>
              <th scope="col">일반 골드</th>
              <th scope="col">귀속 골드</th>
              <th scope="col">합계</th>
              <th scope="col">더보기 비용</th>
            </tr>
          </thead>
          <tbody>
            {difficulty.gates.map((gate) => (
              <tr key={gate.name}>
                <th scope="row">{gate.name}</th>
                <td>{formatGold(gate.tradableGold)}</td>
                <td>{formatGold(gate.boundGold)}</td>
                <td className={styles['gold-value']}>
                  {formatGold(gate.tradableGold + gate.boundGold)}
                </td>
                <td>{formatGold(gate.extraRewardCost)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">합계</th>
              <td>{formatGold(summary.tradableGold)}</td>
              <td>{formatGold(summary.boundGold)}</td>
              <td className={styles['gold-value']}>{formatGold(summary.totalGold)}</td>
              <td>{formatGold(extraRewardCost)}</td>
            </tr>
          </tfoot>
        </table>
        <p className={styles['extra-note']}>
          더보기 후 {formatGold(summary.totalGold - extraRewardCost)} G
        </p>
      </div>
    </details>
  );
}
