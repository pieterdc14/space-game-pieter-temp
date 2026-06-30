// src/components/dashboard/StatCard.jsx
import React from 'react';

export default function StatCard({ label, value, unit = '', accent = 'cyan' }) {
  const textClass = accent === 'amber'
    ? 'text-[var(--amber)] text-glow-amber'
    : 'text-[var(--cyan)] text-glow-cyan';

  return (
    <div className="bg-[var(--panel)] border border-[var(--hairline)] rounded-sm p-4 flex flex-col gap-1">
      <span className="text-[10px] uppercase tracking-wider text-[var(--text-dim)]">{label}</span>
      <span className={`text-lg font-medium ${textClass}`}>
        {value}
        {unit && <span className="text-xs text-[var(--text-dim)] ml-1">{unit}</span>}
      </span>
    </div>
  );
}
