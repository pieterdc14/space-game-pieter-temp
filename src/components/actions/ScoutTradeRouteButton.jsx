// src/components/actions/ScoutTradeRouteButton.jsx
import React from 'react';
import { SCOUT_TRADE_ROUTE_COST, SCOUT_TRADE_ROUTE_REWARD } from '../../utils/constants';

export default function ScoutTradeRouteButton({ energy, onScout }) {
  const canAfford = energy >= SCOUT_TRADE_ROUTE_COST;

  return (
    <div className="bg-[var(--panel)] border border-[var(--hairline)] rounded-sm p-4 flex items-center justify-between gap-4 flex-wrap">
      <div>
        <h3 className="font-display uppercase tracking-wide text-sm font-semibold text-[#c9e8ee]">
          Scout Trade Route
        </h3>
        <p className="text-xs text-[var(--text-dim)] mt-0.5">
          Spend energy to send a scout ship ahead — returns {SCOUT_TRADE_ROUTE_REWARD.min.toLocaleString()}–
          {SCOUT_TRADE_ROUTE_REWARD.max.toLocaleString()} credits.
        </p>
      </div>

      <button
        onClick={onScout}
        disabled={!canAfford}
        className={`
          px-4 py-2 rounded-sm text-xs uppercase tracking-wider font-medium whitespace-nowrap transition-colors
          ${canAfford
            ? 'border'
            : 'bg-[var(--panel-raised)] border border-[var(--hairline)] text-[var(--text-dim)] cursor-not-allowed'}
        `}
        style={
          canAfford
            ? {
                borderColor: 'var(--energy-green)',
                color: 'var(--energy-green)',
                textShadow: '0 0 8px rgba(57, 255, 143, 0.55)',
                backgroundColor: 'rgba(57, 255, 143, 0.08)',
              }
            : undefined
        }
      >
        {canAfford ? `Scout (-${SCOUT_TRADE_ROUTE_COST} energy)` : 'Not enough energy'}
      </button>
    </div>
  );
}
