// src/components/ships/ShipPurchasePanel.jsx
import React from 'react';

export default function ShipPurchasePanel({ shipDefs, credits, titanium, onPurchase }) {
  const entries = Object.entries(shipDefs);

  return (
    <div className="bg-[var(--panel)] border border-[var(--hairline)] rounded-sm p-4">
      <h3 className="font-display uppercase tracking-wide text-sm font-semibold text-[#c9e8ee] mb-3">
        Shipyard
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {entries.map(([defKey, def]) => {
          const canAfford = credits >= def.purchaseCost.credits && titanium >= def.purchaseCost.titanium;

          return (
            <div
              key={defKey}
              className="bg-[var(--panel-raised)] border border-[var(--hairline)] rounded-sm p-3 flex flex-col gap-2"
            >
              <div className="flex items-center gap-2">
                <span className="text-base text-[var(--cyan)] text-glow-cyan">{def.glyph}</span>
                <span className="text-xs font-medium text-[#c9e8ee] truncate">{def.label}</span>
              </div>

              <div className="text-[10px] text-[var(--text-dim)] space-y-0.5">
                <div>Crew needed: <span className="text-[#c9e8ee]">{def.crewRequired}</span></div>
                <div>Cargo: <span className="text-[#c9e8ee]">{def.cargoCapacity}</span></div>
                <div>
                  Cost:{' '}
                  <span className={credits >= def.purchaseCost.credits ? 'text-[#c9e8ee]' : 'text-[var(--amber)]'}>
                    {def.purchaseCost.credits.toLocaleString()} cr
                  </span>
                  {' + '}
                  <span className={titanium >= def.purchaseCost.titanium ? 'text-[#c9e8ee]' : 'text-[var(--amber)]'}>
                    {def.purchaseCost.titanium} ti
                  </span>
                </div>
              </div>

              <button
                onClick={() => onPurchase(defKey)}
                disabled={!canAfford}
                className={`
                  mt-auto py-1.5 rounded-sm text-[10px] uppercase tracking-wider font-medium transition-colors
                  ${canAfford
                    ? 'bg-[var(--cyan)]/10 border border-[var(--cyan)] text-[var(--cyan)] text-glow-cyan hover:bg-[var(--cyan)]/20'
                    : 'bg-[var(--panel)] border border-[var(--hairline)] text-[var(--text-dim)] cursor-not-allowed opacity-60'}
                `}
              >
                {canAfford ? 'Purchase' : 'Insufficient'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
