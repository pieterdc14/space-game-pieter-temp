// src/components/events/EventModal.jsx
import React, { useEffect, useState } from 'react';

const SEVERITY_STYLES = {
  amber: 'border-[var(--amber)] text-[var(--amber)] text-glow-amber',
  cyan: 'border-[var(--cyan)] text-[var(--cyan)] text-glow-cyan',
  dim: 'border-[var(--hairline)] text-[var(--text-dim)]',
};

function CountdownBar({ expiresAt }) {
  const [pct, setPct] = useState(100);

  useEffect(() => {
    const total = expiresAt - Date.now();
    const id = setInterval(() => {
      const remaining = expiresAt - Date.now();
      setPct(Math.max(0, (remaining / total) * 100));
    }, 200);
    return () => clearInterval(id);
  }, [expiresAt]);

  return (
    <div className="h-1 w-full bg-[var(--panel-raised)] rounded-full overflow-hidden">
      <div
        className="h-full bg-[var(--amber)] transition-all duration-200 ease-linear"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export default function EventModal({ encounter, onResolve, onDismiss }) {
  if (!encounter) return null;

  const severityClass = SEVERITY_STYLES[encounter.severity] || SEVERITY_STYLES.cyan;
  const isBoss = encounter.kind === 'boss';

  // Auto-resolved alert — transient toast, top-right, self-dismissible
  if (encounter.kind === 'alert') {
    return (
      <div className="fixed top-20 right-4 z-50 w-80 max-w-[calc(100vw-2rem)]">
        <div className={`bg-[var(--panel)] border ${severityClass} rounded-sm p-4 shadow-lg shadow-black/40`}>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[10px] uppercase tracking-[0.2em]">{encounter.label}</span>
            <button
              onClick={onDismiss}
              className="text-[var(--text-dim)] hover:text-[#c9e8ee] text-xs leading-none"
              aria-label="Dismiss alert"
            >
              ✕
            </button>
          </div>
          <p className="text-xs text-[#c9e8ee] leading-relaxed">{encounter.message}</p>
        </div>
      </div>
    );
  }

  // Choice/boss encounter — blocking modal, requires a decision
  const borderColor = isBoss ? 'border-[var(--amber)]' : 'border-[var(--cyan)]';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/70 backdrop-blur-sm">
      <div className={`w-full max-w-md bg-[var(--panel)] border ${borderColor} rounded-sm p-5 shadow-lg shadow-black/60`}>
        <div className="flex items-center gap-2 mb-2">
          {isBoss && encounter.glyph && (
            <span className="text-lg text-[var(--amber)] text-glow-amber">{encounter.glyph}</span>
          )}
          <span className={`text-[10px] uppercase tracking-[0.2em] text-[var(--amber)] text-glow-amber`}>
            {isBoss ? 'BOSS ENCOUNTER' : encounter.label}
          </span>
          {isBoss && (
            <span className="text-sm text-[var(--amber)] text-glow-amber ml-auto">{encounter.label}</span>
          )}
        </div>

        {!isBoss && (
          <span className="status-dot inline-block h-2 w-2 rounded-full bg-[var(--amber)] text-[var(--amber)] mb-2" />
        )}

        <p className="text-sm text-[#c9e8ee] leading-relaxed mb-4">{encounter.message}</p>

        <div className="flex flex-col gap-2 mb-4">
          {encounter.choices.map((choice) => (
            <button
              key={choice.id}
              onClick={() => onResolve(choice.id)}
              className={`
                text-left px-3 py-2 rounded-sm text-xs uppercase tracking-wide
                bg-[var(--panel-raised)] border
                ${isBoss ? 'border-[var(--amber)]/50 hover:border-[var(--amber)] hover:text-[var(--amber)]' : 'border-[var(--hairline)] hover:border-[var(--cyan)] hover:text-[var(--cyan)]'}
                text-[#c9e8ee] transition-colors
              `}
            >
              {choice.label}
            </button>
          ))}
        </div>

        <CountdownBar expiresAt={encounter.expiresAt} />
        <span className="text-[10px] text-[var(--text-dim)] uppercase tracking-wider mt-1 block">
          {isBoss ? 'Major event — choose wisely' : 'Unanswered offers expire automatically'}
        </span>
      </div>
    </div>
  );
}
