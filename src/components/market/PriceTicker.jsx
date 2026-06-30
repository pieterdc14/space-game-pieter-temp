// src/components/market/PriceTicker.jsx
import React from 'react';

export default function PriceTicker({ history, accent = 'cyan' }) {
  if (!history || history.length < 2) return <div className="h-10" />;

  const w = 160;
  const h = 40;
  const min = Math.min(...history);
  const max = Math.max(...history);
  const range = max - min || 1;

  const points = history.map((price, i) => {
    const x = (i / (history.length - 1)) * w;
    const y = h - ((price - min) / range) * h;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const stroke = accent === 'amber' ? 'var(--amber)' : 'var(--cyan)';

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-10" preserveAspectRatio="none">
      <polyline
        points={points.join(' ')}
        fill="none"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        opacity="0.85"
      />
    </svg>
  );
}
