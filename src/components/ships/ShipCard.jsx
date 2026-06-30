// src/components/ships/ShipCard.jsx
import React, { useMemo } from 'react';

export default function ShipCard({ ship, shipDef, crew, onAssignCrew }) {
  const statusColor = ship.status === 'docked'
    ? 'border-[var(--cyan)] text-[var(--cyan)]'
    : ship.status === 'mission'
      ? 'border-[var(--amber)] text-[var(--amber)]'
      : 'border-[var(--hairline)] text-[var(--text-dim)]';

  const crewAssigned = ship.assignedCrew?.length || 0;
  const crewRequired = shipDef.crewRequired;
  const isFullyCrewed = crewAssigned >= crewRequired;

  const availableCrew = useMemo(() => {
    return crew.current - crewAssigned;
  }, [crew.current, crewAssigned]);

  const handleAddCrew = () => {
    if (availableCrew <= 0 || isFullyCrewed) return;
    const newCrewIds = [...(ship.assignedCrew || []), `crew_${Date.now()}`];
    onAssignCrew(ship.id, newCrewIds);
  };

  const handleRemoveCrew = () => {
    if (crewAssigned <= 0) return;
    onAssignCrew(ship.id, ship.assignedCrew.slice(0, -1));
  };

  return (
    <div className="bg-[var(--panel)] border border-[var(--hairline)] rounded-sm p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-lg text-[var(--cyan)] text-glow-cyan shrink-0">
            {shipDef.glyph}
          </span>
          <div className="min-w-0">
            <h3 className="font-display uppercase tracking-wide text-sm font-semibold text-[#c9e8ee] truncate">
              {ship.name}
            </h3>
            <span className="text-[10px] text-[var(--text-dim)] uppercase tracking-wider">
              {shipDef.label}
            </span>
          </div>
        </div>
        <span className={`text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-sm border ${statusColor}`}>
          {ship.status}
        </span>
      </div>

      <p className="text-xs text-[var(--text-dim)] leading-relaxed">{shipDef.description}</p>

      {/* Ship stats */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <span className="text-[var(--text-dim)]">Cargo:</span>{' '}
          <span className="text-[#c9e8ee]">{shipDef.cargoCapacity}</span>
        </div>
        <div>
          <span className="text-[var(--text-dim)]">Income:</span>{' '}
          <span className="text-[var(--cyan)]">
            {shipDef.incomePerCycle.min}-{shipDef.incomePerCycle.max} cr
          </span>
        </div>
        <div>
          <span className="text-[var(--text-dim)]">Cycle:</span>{' '}
          <span className="text-[#c9e8ee]">{Math.round(shipDef.cycleTimeMs / 1000)}s</span>
        </div>
        <div>
          <span className="text-[var(--text-dim)]">Maint:</span>{' '}
          <span className="text-[var(--amber)]">-{shipDef.maintenancePerCycle} cr</span>
        </div>
      </div>

      {/* Crew assignment */}
      {ship.status === 'docked' && (
        <div className="border-t border-[var(--hairline)] pt-3 mt-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase tracking-wider text-[var(--text-dim)]">
              Crew: {crewAssigned}/{crewRequired}
            </span>
            <div className="flex gap-1.5">
              <button
                onClick={handleRemoveCrew}
                disabled={crewAssigned <= 0}
                className="px-2 py-0.5 text-[10px] border border-[var(--hairline)] rounded-sm text-[var(--text-dim)] hover:text-[var(--cyan)] hover:border-[var(--cyan)] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                −
              </button>
              <button
                onClick={handleAddCrew}
                disabled={availableCrew <= 0 || isFullyCrewed}
                className="px-2 py-0.5 text-[10px] border border-[var(--hairline)] rounded-sm text-[var(--text-dim)] hover:text-[var(--cyan)] hover:border-[var(--cyan)] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                +
              </button>
            </div>
          </div>
          <div className="h-1.5 w-full bg-[var(--panel-raised)] rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${isFullyCrewed ? 'bg-[var(--cyan)]' : 'bg-[var(--amber)]'}`}
              style={{ width: `${(crewAssigned / crewRequired) * 100}%` }}
            />
          </div>
          {!isFullyCrewed && crewAssigned > 0 && (
            <span className="text-[10px] text-[var(--amber)] mt-1 block">
              Undercrewed — reduced income
            </span>
          )}
          {isFullyCrewed && (
            <span className="text-[10px] text-[var(--cyan)] mt-1 block">
              Fully crewed — generating income
            </span>
          )}
        </div>
      )}

      {ship.status === 'mission' && (
        <div className="border-t border-[var(--hairline)] pt-3 mt-1">
          <span className="text-[10px] text-[var(--amber)] text-glow-amber block">
            Ship on active mission
          </span>
        </div>
      )}

      {/* Lifetime stats */}
      <div className="border-t border-[var(--hairline)] pt-3 mt-auto text-[10px] text-[var(--text-dim)]">
        Total income: <span className="text-[var(--cyan)]">{(ship.totalIncome || 0).toLocaleString()} cr</span>
        <span className="mx-2">|</span>
        Runs: <span className="text-[#c9e8ee]">{ship.missionsCompleted || 0}</span>
      </div>
    </div>
  );
}
