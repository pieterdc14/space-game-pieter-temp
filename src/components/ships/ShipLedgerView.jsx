// src/components/ships/ShipLedgerView.jsx
import React from 'react';
import ShipCard from './ShipCard';
import ShipPurchasePanel from './ShipPurchasePanel';
import { SHIP_DEFS } from '../../utils/ships';

export default function ShipLedgerView({ gameState, actions }) {
  const { player, resources, spaceport, dockedShips } = gameState;
  const occupiedDocks = dockedShips?.length || 0;
  const totalDocks = spaceport.docks.total;
  const availableDocks = totalDocks - occupiedDocks;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h2 className="font-display uppercase tracking-[0.15em] text-[var(--cyan)] text-glow-cyan text-lg font-semibold">
            Ship Ledger
          </h2>
          <p className="text-xs text-[var(--text-dim)] mt-1">
            Manage your fleet. Assign crew to ships for passive income.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <span className="text-[var(--text-dim)]">
            Docks: <span className="text-[#c9e8ee]">{occupiedDocks}/{totalDocks}</span>
          </span>
          <span className="text-[var(--text-dim)]">
            Available Crew:{' '}
            <span className="text-[#c9e8ee]">
              {resources.crew.current - (dockedShips || []).reduce((sum, s) => sum + (s.assignedCrew?.length || 0), 0)}
            </span>
          </span>
        </div>
      </div>

      {/* Fleet status */}
      {dockedShips && dockedShips.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {dockedShips.map((ship) => (
            <ShipCard
              key={ship.id}
              ship={ship}
              shipDef={SHIP_DEFS[ship.defKey]}
              crew={resources.crew}
              onAssignCrew={actions.assignCrew}
            />
          ))}
        </div>
      ) : (
        <div className="bg-[var(--panel)] border border-[var(--hairline)] rounded-sm p-6 text-center">
          <span className="text-lg text-[var(--text-dim)]">No ships in dock</span>
          <p className="text-xs text-[var(--text-dim)] mt-1">Purchase a ship below to begin fleet operations.</p>
        </div>
      )}

      {/* Ship purchase */}
      {availableDocks > 0 && (
        <ShipPurchasePanel
          shipDefs={SHIP_DEFS}
          credits={player.credits}
          titanium={resources.titanium.amount}
          onPurchase={actions.purchaseShip}
        />
      )}

      {availableDocks === 0 && dockedShips?.length > 0 && (
        <div className="bg-[var(--panel)] border border-[var(--amber)]/50 rounded-sm p-4">
          <span className="text-xs text-[var(--amber)] text-glow-amber">
            All docks occupied. Upgrade spaceport to expand fleet capacity.
          </span>
        </div>
      )}
    </div>
  );
}
