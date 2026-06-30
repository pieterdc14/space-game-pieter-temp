// src/components/missions/FactionCard.jsx
import React from 'react';

const DIFFICULTY_COLORS = {
  easy: 'text-[var(--energy-green)]',
  medium: 'text-[var(--cyan)]',
  hard: 'text-[var(--amber)] text-glow-amber',
};

export default function FactionCard({
  factionKey,
  meta,
  standing,
  missions,
  player,
  spaceport,
  dockedShips,
  onStartMission,
}) {
  const standingLevel = standing >= 50 ? 'Allied' : standing >= 20 ? 'Friendly' : standing >= -10 ? 'Neutral' : 'Hostile';
  const accentColor = meta.color === 'amber' ? 'var(--amber)' : 'var(--cyan)';

  const getShipForMission = (mission) => {
    if (!mission.requirements.ship) return null;
    return dockedShips?.find(
      (s) => s.defKey === mission.requirements.ship && s.status === 'docked'
    );
  };

  const handleStart = (missionKey, shipId = null) => {
    onStartMission(factionKey, missionKey, shipId);
  };

  return (
    <div className="bg-[var(--panel)] border border-[var(--hairline)] rounded-sm p-4 flex flex-col gap-3">
      {/* Faction header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-display uppercase tracking-wide text-sm font-semibold text-[#c9e8ee] truncate">
            {meta.label}
          </h3>
          <p className="text-[10px] text-[var(--text-dim)] mt-0.5">{meta.description}</p>
        </div>
        <div className="text-right shrink-0">
          <div className="text-xs" style={{ color: accentColor }}>
            {standing}
          </div>
          <div className="text-[10px] text-[var(--text-dim)] uppercase">{standingLevel}</div>
        </div>
      </div>

      {/* Standing bar */}
      <div className="h-1 w-full bg-[var(--panel-raised)] rounded-full overflow-hidden">
        <div
          className="h-full transition-all duration-300"
          style={{
            width: `${Math.min(100, Math.max(0, (standing + 50) / 100 * 100))}%`,
            backgroundColor: standing >= 20 ? accentColor : standing >= -10 ? 'var(--text-dim)' : 'var(--amber)',
          }}
        />
      </div>

      {/* Available missions */}
      <div className="space-y-2 mt-1">
        <span className="text-[10px] uppercase tracking-wider text-[var(--text-dim)]">Available Jobs</span>

        {missions.length === 0 ? (
          <p className="text-xs text-[var(--text-dim)] italic">No missions available.</p>
        ) : (
          missions.slice(0, 3).map((mission) => {
            const requiredShip = getShipForMission(mission);
            const canAttempt = mission.canAttempt && (!mission.requirements.ship || requiredShip);

            return (
              <div key={mission.key} className="bg-[var(--panel-raised)] rounded-sm p-2.5 text-xs">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[#c9e8ee] font-medium truncate">{mission.label}</span>
                  <span className={`text-[10px] uppercase ${DIFFICULTY_COLORS[mission.difficulty]}`}>
                    {mission.difficulty}
                  </span>
                </div>

                <p className="text-[var(--text-dim)] text-[10px] leading-relaxed mb-2">
                  {mission.description}
                </p>

                <div className="flex items-center justify-between">
                  <div className="text-[10px] text-[var(--text-dim)]">
                    <span className="text-[var(--cyan)]">{mission.rewards.credits} cr</span>
                    {' + '}
                    <span className="text-[var(--cyan)]">+{mission.rewards.standing} rep</span>
                    {mission.rewards.titanium && (
                      <span className="text-[var(--amber)]"> +{mission.rewards.titanium} ti</span>
                    )}
                  </div>

                  <button
                    onClick={() => handleStart(mission.key, requiredShip?.id)}
                    disabled={!canAttempt}
                    className={`
                      px-2 py-1 rounded-sm text-[10px] uppercase tracking-wider font-medium transition-colors
                      ${canAttempt
                        ? 'bg-[var(--cyan)]/10 border text-[var(--cyan)] hover:bg-[var(--cyan)]/20'
                        : 'bg-[var(--panel)] border border-[var(--hairline)]/50 text-[var(--text-dim)] cursor-not-allowed opacity-50'}
                    `}
                    style={canAttempt ? { borderColor: accentColor } : undefined}
                  >
                    {canAttempt ? 'Start' : 'Locked'}
                  </button>
                </div>

                {!mission.meetsRequirements && (
                  <div className="text-[10px] text-[var(--amber)] mt-1">
                    Requirements not met
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
