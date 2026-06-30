// src/components/upgrades/UpgradeCard.jsx
import React from 'react';
import { UPGRADE_DEFS, getUpgradeCost, isMaxLevel } from '../../utils/upgrades';

export default function UpgradeCard({ upgradeKey, levelState, credits, titanium, onPurchase }) {
  const def = UPGRADE_DEFS[upgradeKey];
  const level = levelState.level;
  const maxed = isMaxLevel(upgradeKey, level);
  const cost = maxed ? null : getUpgradeCost(upgradeKey, level);

  const canAfford = cost && credits >= cost.credits && titanium >= cost.titanium;

  return (
    <div className="bg-[var(--panel)] border border-[var(--hairline)] rounded-sm p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-lg text-[var(--cyan)] text-glow-cyan shrink-0">{def.glyph}</span>
          <div className="min-w-0">
            <h3 className="font-display uppercase tracking-wide text-sm font-semibold text-[#c9e8ee] truncate">
              {def.label}
            </h3>
            <span className="text-[10px] text-[var(--text-dim)] uppercase tracking-wider">
              Level {level} / {def.maxLevel}
            </span>
          </div>
        </div>
        {maxed && (
          <span className="text-[10px] uppercase tracking-wider text-[var(--amber)] text-glow-amber shrink-0">
            Max
          </span>
        )}
      </div>

      <p className="text-xs text-[var(--text-dim)] leading-relaxed">{def.description}</p>

      <div className="text-xs text-[var(--cyan)]">
        {level > 0 ? `Current: ${def.effectLabel(level)}` : 'Not yet installed'}
        {!maxed && (
          <div className="text-[var(--text-dim)] mt-0.5">
            Next: {def.effectLabel(level + 1)}
          </div>
        )}
      </div>

      <div className="mt-auto pt-2 border-t border-[var(--hairline)] flex items-center justify-between gap-3">
        {maxed ? (
          <span className="text-xs text-[var(--text-dim)] italic">Fully upgraded</span>
        ) : (
          <div className="flex flex-col text-xs">
            <span className={credits >= cost.credits ? 'text-[#c9e8ee]' : 'text-[var(--amber)]'}>
              {cost.credits.toLocaleString()} cr
            </span>
            <span className={titanium >= cost.titanium ? 'text-[#c9e8ee]' : 'text-[var(--amber)]'}>
              {cost.titanium.toLocaleString()} titanium
            </span>
          </div>
        )}

        <button
          onClick={() => onPurchase(upgradeKey)}
          disabled={maxed || !canAfford}
          className={`
            px-3 py-1.5 rounded-sm text-xs uppercase tracking-wider font-medium transition-colors
            ${maxed
              ? 'bg-[var(--panel-raised)] text-[var(--text-dim)] cursor-not-allowed'
              : canAfford
                ? 'bg-[var(--cyan)]/10 border border-[var(--cyan)] text-[var(--cyan)] text-glow-cyan hover:bg-[var(--cyan)]/20'
                : 'bg-[var(--panel-raised)] border border-[var(--hairline)] text-[var(--text-dim)] cursor-not-allowed'}
          `}
        >
          {maxed ? 'Maxed' : 'Upgrade'}
        </button>
      </div>
    </div>
  );
}
