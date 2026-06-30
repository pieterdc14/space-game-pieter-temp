// src/components/events/EventLog.jsx
import React from 'react';

const SEVERITY_DOT = {
  amber: 'bg-[var(--amber)] text-[var(--amber)]',
  cyan: 'bg-[var(--cyan)] text-[var(--cyan)]',
  dim: 'bg-[var(--text-dim)] text-[var(--text-dim)]',
};

function formatTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function EventLog({ entries }) {
  return (
    <div className="bg-[var(--panel)] border border-[var(--hairline)] rounded-sm flex flex-col h-full">
      <div className="px-4 py-3 border-b border-[var(--hairline)]">
        <h3 className="font-display uppercase tracking-[0.15em] text-[var(--cyan)] text-glow-cyan text-sm font-semibold">
          Event Log
        </h3>
        <span className="text-[10px] text-[var(--text-dim)] uppercase tracking-wider">
          {entries.length} entr{entries.length === 1 ? 'y' : 'ies'}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto max-h-80 divide-y divide-[var(--hairline)]">
        {entries.length === 0 ? (
          <p className="text-xs text-[var(--text-dim)] italic px-4 py-6 text-center">
            No activity yet. The void is quiet... for now.
          </p>
        ) : (
          entries.map((entry) => (
            <div key={entry.id} className="px-4 py-2.5 flex gap-2.5">
              <span
                className={`status-dot mt-1 inline-block h-1.5 w-1.5 rounded-full shrink-0 ${SEVERITY_DOT[entry.severity] || SEVERITY_DOT.dim}`}
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase tracking-wider text-[var(--text-dim)]">
                    {entry.label}
                  </span>
                  <span className="text-[10px] text-[var(--text-dim)]">{formatTime(entry.timestamp)}</span>
                </div>
                <p className="text-xs text-[#c9e8ee] leading-relaxed mt-0.5">{entry.message}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
