// src/components/missions/ActiveMissionCard.jsx
import React from 'react';

export default function ActiveMissionCard({ mission }) {
  const ticksRemaining = mission.ticksRemaining;
  const totalTicks = mission.durationTicks;
  const progress = ((totalTicks - ticksRemaining) / totalTicks) * 100;
  const secondsRemaining = ticksRemaining * 5;

  const formatTime = (ticks) => {
    const seconds = ticks * 5;
    if (seconds >= 60) {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins}m ${secs}s`;
    }
    return `${seconds}s`;
  };

  return (
    <div className="bg-[var(--panel-raised)] border border-[var(--amber)]/30 rounded-sm p-3">
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-xs font-medium text-[#c9e8ee]">{mission.label}</span>
        <span className="text-[10px] text-[var(--amber)] text-glow-amber uppercase">
          {formatTime(ticksRemaining)} left
        </span>
      </div>

      <p className="text-[10px] text-[var(--text-dim)] mb-2">{mission.description}</p>

      <div className="h-1.5 w-full bg-[var(--panel)] rounded-full overflow-hidden">
        <div
          className="h-full bg-[var(--amber)] transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="mt-2 text-[10px] text-[var(--text-dim)]">
        Reward: <span className="text-[var(--cyan)]">{mission.rewards.credits.toLocaleString()} cr</span>
      </div>
    </div>
  );
}
