// src/components/dashboard/MarketSnapshot.jsx
import React from 'react';
import { COMMODITIES } from '../../utils/economy';

export default function MarketSnapshot({ market }) {
  return (
    <div className="bg-[var(--panel)] border border-[var(--hairline)] rounded-sm p-4">
      <h3 className="font-display uppercase tracking-wide text-sm font-semibold text-[var(--cyan)] text-glow-cyan mb-3">
        Market Prices
      </h3>

      <div className="space-y-2">
        {Object.entries(COMMODITIES).map(([key, def]) => {
          const entry = market[key];
          if (!entry) return null;

          const trendGlyph = entry.trend === 'up' ? '▲' : entry.trend === 'down' ? '▼' : '▬';
          const trendColor = entry.trend === 'up'
            ? 'text-[var(--cyan)]'
            : entry.trend === 'down'
              ? 'text-[var(--amber)]'
              : 'text-[var(--text-dim)]';

          return (
            <div key={key} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="text-[var(--cyan)] text-glow-cyan">{def.glyph}</span>
                <span className="text-[var(--text-dim)]">{def.label}</span>
              </div>
              <div className="flex items-center gap-2">
                {entry.activeEvent && (
                  <span className={`text-[10px] uppercase ${entry.activeEvent.multiplier > 1 ? 'text-[var(--amber)] text-glow-amber' : 'text-[var(--cyan)]'}`}>
                    {entry.activeEvent.label}
                  </span>
                )}
                <span className={`${trendColor}`}>{trendGlyph}</span>
                <span className="text-[#c9e8ee]">{entry.price.toFixed(1)} cr</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
