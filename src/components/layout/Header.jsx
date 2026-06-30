// src/components/layout/Header.jsx
import React from 'react';

function EnergyBar({ energy, maxEnergy }) {
  const pct = maxEnergy ? Math.max(0, Math.min(100, (energy / maxEnergy) * 100)) : 0;
  const critical = energy === 0;

  return (
    <div className="flex flex-col items-start px-3 sm:px-4 border-l border-[var(--hairline)] min-w-[110px]">
      <div className="flex items-center justify-between w-full mb-1">
        <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--text-dim)]">Energy</span>
        <span
          className={`text-[10px] font-medium ${critical ? 'text-[var(--amber)] text-glow-amber' : 'text-[var(--energy-green)] text-glow-green'}`}
        >
          {Math.round(energy)}/{maxEnergy}
        </span>
      </div>
      <div className="h-1.5 w-24 sm:w-28 bg-[var(--panel-raised)] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${pct}%`,
            backgroundColor: critical ? 'var(--amber)' : 'var(--energy-green)',
            boxShadow: critical ? 'none' : '0 0 6px 0px var(--energy-green)',
          }}
        />
      </div>
    </div>
  );
}

function StatReadout({ label, value, accent = 'cyan', unit = '' }) {
  const accentClass = accent === 'amber' ? 'text-[var(--amber)] text-glow-amber' : 'text-[var(--cyan)] text-glow-cyan';

  return (
    <div className="flex flex-col items-start px-3 sm:px-4 border-l border-[var(--hairline)] first:border-l-0 first:pl-0">
      <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--text-dim)]">{label}</span>
      <span className={`text-sm sm:text-base font-medium ${accentClass}`}>
        {value}
        {unit && <span className="text-[var(--text-dim)] text-xs ml-0.5">{unit}</span>}
      </span>
    </div>
  );
}

export default function Header({ stats, portName = 'OUTPOST THETA-9', onToggleSidebar }) {
  const { credits, energy, maxEnergy, powerUsed, powerCapacity, crewCount, crewCapacity, securityRating } = stats;

  const powerPct = powerCapacity ? powerUsed / powerCapacity : 0;
  const powerAccent = powerPct > 0.85 ? 'amber' : 'cyan';
  const securityAccent = securityRating < 40 ? 'amber' : 'cyan';

  return (
    <header className="relative sticky top-0 z-30 border-b border-[var(--hairline)] bg-[var(--panel)]/95 backdrop-blur">
      {/* signature scanline sweep, fires once on mount */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="scanline-sweep h-full w-1/3 bg-gradient-to-r from-transparent via-[var(--cyan)]/10 to-transparent" />
      </div>

      <div className="relative flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onToggleSidebar}
            className="md:hidden text-[var(--cyan)] border border-[var(--hairline)] rounded px-2 py-1 text-xs shrink-0"
            aria-label="Toggle navigation"
          >
            MENU
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="status-dot inline-block h-2 w-2 rounded-full bg-[var(--cyan)] text-[var(--cyan)]" />
              <h1 className="font-display uppercase tracking-[0.15em] text-[var(--cyan)] text-glow-cyan text-sm sm:text-base font-semibold truncate">
                {portName}
              </h1>
            </div>
            <span className="text-[10px] text-[var(--text-dim)] uppercase tracking-wider hidden sm:block">
              Dockmaster Terminal // Link Stable
            </span>
          </div>
        </div>

        <div className="flex items-center overflow-x-auto no-scrollbar">
          <StatReadout label="Credits" value={credits.toLocaleString()} accent="cyan" unit="cr" />
          <EnergyBar energy={energy} maxEnergy={maxEnergy} />
          <StatReadout
            label="Power Grid"
            value={`${powerUsed}/${powerCapacity}`}
            accent={powerAccent}
            unit="MW"
          />
          <StatReadout label="Crew" value={`${crewCount}/${crewCapacity}`} accent="cyan" />
          <StatReadout label="Security" value={securityRating} accent={securityAccent} unit="%" />
        </div>
      </div>
    </header>
  );
}
