// src/components/missions/FactionMissionsView.jsx
import React from 'react';
import FactionCard from './FactionCard';
import ActiveMissionCard from './ActiveMissionCard';
import { FACTION_MISSION_DEFS, getAvailableMissions } from '../../utils/ships';

const FACTION_META = {
  freeTraders: {
    label: 'Free Traders Guild',
    description: 'Independent merchant alliance. Neutral, profit-focused.',
    color: 'cyan',
    standingKey: 'freeTradersGuild',
  },
  coreWorldsNavy: {
    label: 'Core Worlds Navy',
    description: 'Military order. High security, strict code.',
    color: 'cyan',
    standingKey: 'coreWorldsNavy',
  },
  outerRimSyndicate: {
    label: 'Outer Rim Syndicate',
    description: 'Criminal network. Ruthless but loyal to their own.',
    color: 'amber',
    standingKey: 'outerRimSyndicate',
  },
};

export default function FactionMissionsView({ gameState, actions }) {
  const { player, spaceport, dockedShips, activeMissions } = gameState;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="font-display uppercase tracking-[0.15em] text-[var(--cyan)] text-glow-cyan text-lg font-semibold">
          Faction Missions
        </h2>
        <p className="text-xs text-[var(--text-dim)] mt-1">
          Complete jobs for factions to earn credits, resources, and standing.
        </p>
      </div>

      {/* Active missions */}
      {activeMissions && activeMissions.length > 0 && (
        <div className="bg-[var(--panel)] border border-[var(--hairline)] rounded-sm p-4">
          <h3 className="font-display uppercase tracking-wide text-sm font-semibold text-[var(--amber)] text-glow-amber mb-3">
            Active Missions ({activeMissions.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeMissions.map((mission) => (
              <ActiveMissionCard key={mission.id} mission={mission} />
            ))}
          </div>
        </div>
      )}

      {/* Faction tabs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {Object.entries(FACTION_META).map(([factionKey, meta]) => {
          const standing = player.factionStanding[meta.standingKey];
          const missions = getAvailableMissions(factionKey, gameState);

          return (
            <FactionCard
              key={factionKey}
              factionKey={factionKey}
              meta={meta}
              standing={standing}
              missions={missions}
              player={player}
              spaceport={spaceport}
              dockedShips={dockedShips}
              onStartMission={actions.startMission}
            />
          );
        })}
      </div>
    </div>
  );
}
