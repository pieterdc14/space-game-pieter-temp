// src/components/dashboard/DashboardView.jsx
import React from 'react';
import StatCard from './StatCard';
import FleetSummary from './FleetSummary';
import MarketSnapshot from './MarketSnapshot';
import StandingOverview from './StandingOverview';

export default function DashboardView({ gameState }) {
  const { player, resources, spaceport, market, eventLog } = gameState;
  const dockedShips = gameState.dockedShips || [];
  const activeMissions = gameState.activeMissions || [];

  const totalCrewAssigned = dockedShips.reduce(
    (sum, ship) => sum + (ship.assignedCrew?.length || 0),
    0
  );

  const fleetIncome = dockedShips
    .filter((ship) => ship.status === 'docked' && (ship.assignedCrew?.length || 0) >= 2)
    .reduce((sum, ship) => {
      const base = 100; // approximate
      return sum + base;
    }, 0);

  const recentEvents = (eventLog || []).slice(0, 5);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="font-display uppercase tracking-[0.15em] text-[var(--cyan)] text-glow-cyan text-lg font-semibold">
          Dockmaster Dashboard
        </h2>
        <p className="text-xs text-[var(--text-dim)] mt-1">
          Welcome back, {player.name}. Spaceport status at a glance.
        </p>
      </div>

      {/* Primary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard
          label="Credits"
          value={player.credits.toLocaleString()}
          unit="cr"
          accent="cyan"
        />
        <StatCard
          label="Energy"
          value={`${player.energy}/${player.maxEnergy}`}
          accent="cyan"
        />
        <StatCard
          label="Raid Risk"
          value={`${spaceport.raidRisk}%`}
          accent={spaceport.raidRisk > 50 ? 'amber' : 'cyan'}
        />
        <StatCard
          label="Crew"
          value={`${resources.crew.current}/${resources.crew.capacity}`}
          accent="cyan"
        />
      </div>

      {/* Resource overview */}
      <div className="bg-[var(--panel)] border border-[var(--hairline)] rounded-sm p-4">
        <h3 className="font-display uppercase tracking-wide text-sm font-semibold text-[var(--cyan)] text-glow-cyan mb-3">
          Resource Stores
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {['fuel', 'titanium', 'luxuryGoods', 'energy'].map((key) => {
            const res = resources[key];
            if (!res) return null;
            const pct = res.capacity ? Math.min(100, (res.amount / res.capacity) * 100) : 0;
            const nearFull = pct >= 85;

            return (
              <div key={key} className="flex flex-col gap-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[var(--text-dim)] capitalize">{key}</span>
                  <span className="text-[#c9e8ee]">{Math.round(res.amount)}/{res.capacity}</span>
                </div>
                <div className="h-1.5 w-full bg-[var(--panel-raised)] rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${nearFull ? 'bg-[var(--amber)]' : 'bg-[var(--cyan)]'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Two-column layout for fleet and market */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <FleetSummary dockedShips={dockedShips} activeMissions={activeMissions} />
        <MarketSnapshot market={gameState.market} />
      </div>

      {/* Faction standing + Recent activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <StandingOverview factionStanding={player.factionStanding} />

        {/* Recent events */}
        <div className="bg-[var(--panel)] border border-[var(--hairline)] rounded-sm p-4">
          <h3 className="font-display uppercase tracking-wide text-sm font-semibold text-[var(--cyan)] text-glow-cyan mb-3">
            Recent Activity
          </h3>
          {recentEvents.length === 0 ? (
            <p className="text-xs text-[var(--text-dim)] italic">No recent activity.</p>
          ) : (
            <div className="space-y-2">
              {recentEvents.map((event) => (
                <div key={event.id} className="flex gap-2 text-xs">
                  <span
                    className={`shrink-0 ${
                      event.severity === 'amber'
                        ? 'text-[var(--amber)]'
                        : event.severity === 'cyan'
                          ? 'text-[var(--cyan)]'
                          : 'text-[var(--text-dim)]'
                    }`}
                  >
                    ●
                  </span>
                  <div className="min-w-0">
                    <span className="text-[var(--text-dim)] uppercase mr-1">[{event.label}]</span>
                    <span className="text-[#c9e8ee]">{event.message}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
