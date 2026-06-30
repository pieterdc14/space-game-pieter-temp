// src/components/market/TradePanel.jsx
import React, { useState } from 'react';
import PriceTicker from './PriceTicker';
import { COMMODITIES, quoteBuy, quoteSell } from '../../utils/economy';

export default function TradePanel({ resourceKey, marketEntry, resourceState, credits, onBuy, onSell }) {
  const def = COMMODITIES[resourceKey];
  const [qty, setQty] = useState(10);

  const { price, trend, history, activeEvent } = marketEntry;
  const spaceAvailable = resourceState.capacity - resourceState.amount;

  const buyCost = quoteBuy({ [resourceKey]: marketEntry }, resourceKey, qty);
  const sellProceeds = quoteSell({ [resourceKey]: marketEntry }, resourceKey, qty);

  const canBuy = qty > 0 && qty <= spaceAvailable && credits >= buyCost;
  const canSell = qty > 0 && qty <= resourceState.amount;

  const trendColor = trend === 'up' ? 'text-[var(--cyan)] text-glow-cyan' : trend === 'down' ? 'text-[var(--amber)] text-glow-amber' : 'text-[var(--text-dim)]';
  const trendGlyph = trend === 'up' ? '▲' : trend === 'down' ? '▼' : '▬';

  const clampQty = (val) => {
    const n = Math.max(0, Math.floor(Number(val) || 0));
    setQty(n);
  };

  return (
    <div className="bg-[var(--panel)] border border-[var(--hairline)] rounded-sm p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-lg text-[var(--cyan)] text-glow-cyan">{def.glyph}</span>
          <div>
            <h3 className="font-display uppercase tracking-wide text-sm font-semibold text-[#c9e8ee]">
              {def.label}
            </h3>
            <span className="text-[10px] text-[var(--text-dim)] uppercase tracking-wider">
              Hold: {Math.round(resourceState.amount)} / {resourceState.capacity}
            </span>
          </div>
        </div>
        <div className="text-right">
          <div className={`text-sm font-medium ${trendColor}`}>
            {trendGlyph} {price.toFixed(2)} cr
          </div>
        </div>
      </div>

      {activeEvent && (
        <div
          className={`
            text-[10px] uppercase tracking-wider px-2 py-1 rounded-sm border
            ${activeEvent.multiplier > 1
              ? 'border-[var(--amber)] text-[var(--amber)] text-glow-amber bg-[var(--amber)]/5'
              : 'border-[var(--cyan)] text-[var(--cyan)] text-glow-cyan bg-[var(--cyan)]/5'}
          `}
        >
          {activeEvent.label} — {activeEvent.description} ({activeEvent.cyclesRemaining} cycle
          {activeEvent.cyclesRemaining !== 1 ? 's' : ''} left)
        </div>
      )}

      <PriceTicker history={history} accent={trend === 'down' ? 'amber' : 'cyan'} />

      <div className="flex items-center gap-2">
        <button
          onClick={() => clampQty(qty - 10)}
          className="px-2 py-1 text-xs border border-[var(--hairline)] rounded-sm text-[var(--text-dim)] hover:text-[var(--cyan)]"
        >
          −10
        </button>
        <input
          type="number"
          value={qty}
          onChange={(e) => clampQty(e.target.value)}
          className="w-full bg-[var(--panel-raised)] border border-[var(--hairline)] rounded-sm px-2 py-1 text-center text-sm text-[#c9e8ee] focus:outline-none focus:border-[var(--cyan)]"
        />
        <button
          onClick={() => clampQty(qty + 10)}
          className="px-2 py-1 text-xs border border-[var(--hairline)] rounded-sm text-[var(--text-dim)] hover:text-[var(--cyan)]"
        >
          +10
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => onBuy(resourceKey, qty)}
          disabled={!canBuy}
          className={`
            py-1.5 rounded-sm text-xs uppercase tracking-wider font-medium transition-colors
            ${canBuy
              ? 'bg-[var(--cyan)]/10 border border-[var(--cyan)] text-[var(--cyan)] text-glow-cyan hover:bg-[var(--cyan)]/20'
              : 'bg-[var(--panel-raised)] border border-[var(--hairline)] text-[var(--text-dim)] cursor-not-allowed'}
          `}
        >
          Buy · {buyCost.toLocaleString()} cr
        </button>
        <button
          onClick={() => onSell(resourceKey, qty)}
          disabled={!canSell}
          className={`
            py-1.5 rounded-sm text-xs uppercase tracking-wider font-medium transition-colors
            ${canSell
              ? 'bg-[var(--amber)]/10 border border-[var(--amber)] text-[var(--amber)] text-glow-amber hover:bg-[var(--amber)]/20'
              : 'bg-[var(--panel-raised)] border border-[var(--hairline)] text-[var(--text-dim)] cursor-not-allowed'}
          `}
        >
          Sell · {sellProceeds.toLocaleString()} cr
        </button>
      </div>

      {qty > spaceAvailable && (
        <span className="text-[10px] text-[var(--amber)]">Cargo hold too small for this order.</span>
      )}
    </div>
  );
}
