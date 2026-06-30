// src/components/achievements/AchievementsView.jsx
import React from 'react';
import AchievementCard from './AchievementCard';
import { ACHIEVEMENTS } from '../../utils/achievements';

export default function AchievementsView({ gameState }) {
  const { achievements, statistics } = gameState;
  const totalAchievements = Object.keys(ACHIEVEMENTS).length;
  const unlockedCount = Object.values(achievements || {}).filter((a) => a.unlocked).length;

  const categories = {
    economic: ['firstProfit', 'wealthy', 'tycoon'],
    fleet: ['shipOwner', 'fleetCaptain', 'armada'],
    combat: ['defender', 'pirateSlayer', 'turretMaster'],
    infrastructure: ['fullyUpgraded', 'stationMaster'],
    faction: ['navyAlly', 'syndicateFriend', 'masterManipulator'],
    mission: ['missionRunner', 'veteran'],
    boss: ['pirateKingDefeated', 'firstContact'],
    crew: ['crewManager'],
    trade: ['trader'],
    survival: ['survivor', 'dedicated'],
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="font-display uppercase tracking-[0.15em] text-[var(--cyan)] text-glow-cyan text-lg font-semibold">
          Achievements
        </h2>
        <p className="text-xs text-[var(--text-dim)] mt-1">
          Milestones and accomplishments. {unlockedCount}/{totalAchievements} unlocked.
        </p>
      </div>

      {/* Progress bar */}
      <div className="bg-[var(--panel)] border border-[var(--hairline)] rounded-sm p-4">
        <div className="h-2 w-full bg-[var(--panel-raised)] rounded-full overflow-hidden">
          <div
            className="h-full bg-[var(--cyan)] transition-all duration-500"
            style={{ width: `${(unlockedCount / totalAchievements) * 100}%` }}
          />
        </div>
      </div>

      {/* Categories */}
      {Object.entries(categories).map(([category, achievementKeys]) => (
        <div key={category} className="space-y-2">
          <h3 className="text-xs uppercase tracking-wider text-[var(--text-dim)]">
            {category}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {achievementKeys.map((key) => {
              const achievement = ACHIEVEMENTS[key];
              if (!achievement) return null;
              const unlocked = achievements?.[key]?.unlocked || false;

              return (
                <AchievementCard
                  key={key}
                  achievement={achievement}
                  unlocked={unlocked}
                />
              );
            })}
          </div>
        </div>
      ))}

      {/* Statistics summary */}
      <div className="bg-[var(--panel)] border border-[var(--hairline)] rounded-sm p-4">
        <h3 className="text-xs uppercase tracking-wider text-[var(--cyan)] mb-3">
          Career Statistics
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-[var(--text-dim)]">Raids Repelled</span>
            <div className="text-lg text-[var(--cyan)]">{statistics?.raidsRepelled || 0}</div>
          </div>
          <div>
            <span className="text-[var(--text-dim)]">Missions Done</span>
            <div className="text-lg text-[var(--cyan)]">{statistics?.missionsCompleted || 0}</div>
          </div>
          <div>
            <span className="text-[var(--text-dim)]">Trades Made</span>
            <div className="text-lg text-[var(--cyan)]">{statistics?.tradeCount || 0}</div>
          </div>
          <div>
            <span className="text-[var(--text-dim)]">Crew Hired</span>
            <div className="text-lg text-[var(--cyan)]">{statistics?.crewHired || 0}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
