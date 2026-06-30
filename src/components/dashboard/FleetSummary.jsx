// src/components/dashboard/FleetSummary.jsx
import React from 'react';
import { SHIP_DEFS } from '../../utils/ships';

export default function FleetSummary({ dockedShips, activeMissions }) {
  const ships = dockedShips || [];
  const missions = activeMissions || [];

  const activeShips = ships.filter((s) => s.status === 'mission').length;
  const dockedActiveShips = ships.filter((s) => s.status === 'docked').length;
  const fullyCrewedShips = ships.filter(
    (s) => {
      const def = SHIP_DEFS[s.defKey];
      return def && (s.assignedCrew?.length || 0) >= def.crewRequired;
    }
  ).length;

  return (
    <div className="bg-[var(--panel)] border border-[var(--hairline)] rounded-sm p-4">
      <h3 className="font-display uppercase tracking-wide text-sm font-semibold text-[var(--cyan)] text-glow-cyan mb-3">
        Fleet Status
      </h3>

      {ships.length === 0 ? (
        <div className="text-xs text-[var(--text-dim)]">
          <p className="mb-2">No ships in your fleet.</p>
          <p>Visit the Ship Ledger to purchase and manage vessels.</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-medium text-[var(--cyan)] text-glow-cyan">{ships.length}</div>
            <div className="text-[10px] uppercase text-[var(--text-dim)]">Total Ships</div>
          </div>
          <div>
            <div className="text-2xl font-medium text-[var(--amber)] text-glow-amber">{activeShips}</div>
            <div className="text-[10px] uppercase text-[var(--text-dim)]">On Mission</div>
          </div>
          <div>
            <div className="text-2xl font-medium text-[var(--energy-green)]">{fullyCrewedShips}</div>
            <div className="text-[10px] uppercase text-[var(--text-dim)]">Generating</div>
          </div>
        </div>
      )}

      {missions.length > 0 && (
        <div className="mt-3 pt-3 border-t border-[var(--hairline)]">
          <span className="text-[10px] uppercase text-[var(--amber)]">
            {missions.length} active faction mission{missions.length !== 1 ? 's' : ''}
          </span>
        </div>
      )}
    </div>
  );
}
