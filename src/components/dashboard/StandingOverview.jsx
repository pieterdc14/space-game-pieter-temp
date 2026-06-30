// src/components/dashboard/StandingOverview.jsx
import React from 'react';

const FACTIONS = [
  { key: 'freeTradersGuild', label: 'Free Traders', color: 'cyan' },
  { key: 'coreWorldsNavy', label: 'Core Worlds Navy', color: 'cyan' },
  { key: 'outerRimSyndicate', label: 'Outer Rim Syndicate', color: 'amber' },
];

export default function StandingOverview({ factionStanding }) {
  return (
    <div className="bg-[var(--panel)] border border-[var(--hairline)] rounded-sm p-4">
      <h3 className="font-display uppercase tracking-wide text-sm font-semibold text-[var(--cyan)] text-glow-cyan mb-3">
        Faction Standing
      </h3>

      <div className="space-y-3">
        {FACTIONS.map((faction) => {
          const standing = factionStanding[faction.key] || 0;
          const pct = Math.min(100, Math.max(0, (standing + 50) / 100 * 100));
          const level = standing >= 50 ? 'Allied' : standing >= 20 ? 'Friendly' : standing >= -10 ? 'Neutral' : 'Hostile';
          const accentColor = faction.color === 'amber' ? 'var(--amber)' : 'var(--cyan)';
          const textColor = faction.color === 'amber' ? 'text-[var(--amber)] text-glow-amber' : 'text-[var(--cyan)] text-glow-cyan';

          return (
            <div key={faction.key} className="flex flex-col gap-1">
              <div className="flex justify-between text-xs">
                <span className="text-[var(--text-dim)]">{faction.label}</span>
                <span className={textColor}>{standing} ({level})</span>
              </div>
              <div className="h-1.5 w-full bg-[var(--panel-raised)] rounded-full overflow-hidden">
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: standing >= 20 ? accentColor : standing >= -10 ? 'var(--text-dim)' : 'var(--amber)',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
