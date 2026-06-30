// src/components/achievements/AchievementCard.jsx
import React from 'react';

export default function AchievementCard({ achievement, unlocked }) {
  const rewardText = [];
  if (achievement.reward) {
    if (achievement.reward.credits) rewardText.push(`${achievement.reward.credits.toLocaleString()} cr`);
    if (achievement.reward.titanium) rewardText.push(`${achievement.reward.titanium} ti`);
    if (achievement.reward.energy) rewardText.push(`${achievement.reward.energy} max energy`);
  }

  return (
    <div
      className={`
        bg-[var(--panel)] border rounded-sm p-3 flex flex-col gap-2
        ${unlocked
          ? 'border-[var(--cyan)]'
          : 'border-[var(--hairline)] opacity-60'}
      `}
    >
      <div className="flex items-center justify-between">
        <span className={`text-xs font-medium ${unlocked ? 'text-[var(--cyan)] text-glow-cyan' : 'text-[var(--text-dim)]'}`}>
          {achievement.label}
        </span>
        <span className={`text-lg ${unlocked ? 'text-[var(--energy-green)]' : 'text-[var(--text-dim)]'}`}>
          {unlocked ? '★' : '☆'}
        </span>
      </div>

      <p className="text-[10px] text-[var(--text-dim)] leading-relaxed">
        {achievement.description}
      </p>

      {rewardText.length > 0 && (
        <div className="text-[10px]">
          <span className="text-[var(--text-dim)]">Reward: </span>
          <span className={unlocked ? 'text-[var(--cyan)]' : 'text-[var(--text-dim)]'}>
            {rewardText.join(' + ')}
          </span>
        </div>
      )}

      {unlocked && (
        <span className="text-[9px] uppercase text-[var(--amber)]">Unlocked</span>
      )}
    </div>
  );
}
