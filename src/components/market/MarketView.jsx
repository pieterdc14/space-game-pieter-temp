// src/components/market/MarketView.jsx
import React from 'react';
import TradePanel from './TradePanel';
import { COMMODITIES } from '../../utils/economy';

export default function MarketView({ gameState, actions }) {
  const { player, resources, market } = gameState;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="font-display uppercase tracking-[0.15em] text-[var(--cyan)] text-glow-cyan text-lg font-semibold">
          Commodity Market
        </h2>
        <p className="text-xs text-[var(--text-dim)] mt-1">
          Prices update every 30s. Watch for Booms, Blockades, and Gluts.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.keys(COMMODITIES).map((resourceKey) => (
          <TradePanel
            key={resourceKey}
            resourceKey={resourceKey}
            marketEntry={market[resourceKey]}
            resourceState={resources[resourceKey]}
            credits={player.credits}
            onBuy={actions.buyResource}
            onSell={actions.sellResource}
          />
        ))}
      </div>
    </div>
  );
}
