// src/components/blackmarket/HeatIndicator.jsx
import React from 'react';

export default function HeatIndicator({ heat }) {
  const pct = Math.min(100, heat);
  const level = heat >= 85 ? 'critical' : heat >= 60 ? 'high' : heat >= 30 ? 'medium' : 'low';
  const color = heat >= 85
    ? 'bg-[var(--amber)]'
    : heat >= 60
      ? 'bg-[var(--amber)]'
      : heat >= 30
        ? 'bg-[var(--cyan)]'
        : 'bg-[var(--cyan)]';

  const descriptions = {
    critical: 'Navy raid imminent!',
    high: 'Navy patrols increased. High risk of bust.',
    medium: 'Navy keeping watch on your activities.',
    low: 'Heat minimal. Safe... for now.',
  };

  return (
    <div className="bg-[var(--panel)] border border-[var(--hairline)] rounded-sm p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs uppercase tracking-wider text-[var(--text-dim)]">Heat Level</span>
        <span className={`text-sm font-medium ${heat >= 60 ? 'text-[var(--amber)] text-glow-amber' : 'text-[var(--cyan)]'}`}>
          {Math.round(heat)}% — {level.toUpperCase()}
        </span>
      </div>
      <div className="h-2 w-full bg-[var(--panel-raised)] rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-[10px] text-[var(--text-dim)] mt-2">
        {descriptions[level]}
      </p>
    </div>
  );
}
