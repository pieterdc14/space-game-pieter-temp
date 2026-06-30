// src/components/upgrades/UpgradesView.jsx
import React from 'react';
import UpgradeCard from './UpgradeCard';
import { UPGRADE_DEFS } from '../../utils/upgrades';

export default function UpgradesView({ gameState, actions }) {
  const { player, resources, spaceport } = gameState;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="font-display uppercase tracking-[0.15em] text-[var(--cyan)] text-glow-cyan text-lg font-semibold">
          Spaceport Upgrades
        </h2>
        <p className="text-xs text-[var(--text-dim)] mt-1">
          Allocate credits and titanium to expand station capabilities.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.keys(UPGRADE_DEFS).map((upgradeKey) => (
          <UpgradeCard
            key={upgradeKey}
            upgradeKey={upgradeKey}
            levelState={spaceport.upgrades[upgradeKey]}
            credits={player.credits}
            titanium={resources.titanium.amount}
            onPurchase={actions.purchaseUpgrade}
          />
        ))}
      </div>
    </div>
  );
}
