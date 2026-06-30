// src/components/crew/CrewPanel.jsx
import React from 'react';

const CREW_HIRE_COST = 500;

export default function CrewPanel({ crew, credits, onHire }) {
  const available = crew.current;
  const capacity = crew.capacity;
  const pct = capacity ? Math.min(100, (available / capacity) * 100) : 0;
  const nearFull = pct >= 85;

  const canHire = available < capacity && credits >= CREW_HIRE_COST;

  return (
    <div className="bg-[var(--panel)] border border-[var(--hairline)] rounded-sm p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="font-display uppercase tracking-wide text-sm font-semibold text-[#c9e8ee]">
            Crew Roster
          </h3>
          <span className="text-[10px] text-[var(--text-dim)] uppercase tracking-wider">
            {available} / {capacity} crew
          </span>
        </div>
        <button
          onClick={() => onHire(1)}
          disabled={!canHire}
          className={`
            px-3 py-1.5 rounded-sm text-xs uppercase tracking-wider font-medium transition-colors
            ${canHire
              ? 'bg-[var(--cyan)]/10 border border-[var(--cyan)] text-[var(--cyan)] text-glow-cyan hover:bg-[var(--cyan)]/20'
              : 'bg-[var(--panel-raised)] border border-[var(--hairline)] text-[var(--text-dim)] cursor-not-allowed'}
          `}
        >
          Hire ({CREW_HIRE_COST} cr)
        </button>
      </div>

      <div className="h-2 w-full bg-[var(--panel-raised)] rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${nearFull ? 'bg-[var(--amber)]' : 'bg-[var(--cyan)]'}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {nearFull && (
        <span className="text-[10px] text-[var(--amber)] mt-2 block">
          Crew quarters nearly full. Upgrade Cargo Bay for more capacity.
        </span>
      )}

      <div className="mt-3 pt-3 border-t border-[var(--hairline)] text-xs text-[var(--text-dim)]">
        <div className="flex justify-between">
          <span>Upkeep per 30s:</span>
          <span className="text-[var(--amber)]">-{available * 12} cr</span>
        </div>
        <div className="flex justify-between mt-1">
          <span>Assigned to ships:</span>
          <span className="text-[#c9e8ee]">{available} crew</span>
        </div>
      </div>
    </div>
  );
}
