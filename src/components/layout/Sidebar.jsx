// src/components/layout/Sidebar.jsx
import React from 'react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', glyph: '◈' },
  { id: 'upgrades', label: 'Spaceport Upgrades', glyph: '▲' },
  { id: 'market', label: 'Commodity Market', glyph: '◆' },
  { id: 'blackmarket', label: 'Black Market', glyph: '☠' },
  { id: 'inventory', label: 'Cargo Inventory', glyph: '▣' },
  { id: 'ships', label: 'Ship Ledger', glyph: '▤' },
  { id: 'missions', label: 'Faction Missions', glyph: '✦' },
  { id: 'achievements', label: 'Achievements', glyph: '★' },
];

export default function Sidebar({ activeView, onNavigate, isOpen, onClose }) {
  return (
    <>
      {/* mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`
          fixed md:sticky top-0 z-40 md:z-0 h-screen w-64 shrink-0
          bg-[var(--panel)] border-r border-[var(--hairline)]
          flex flex-col transition-transform duration-200
          ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        <div className="px-5 py-4 border-b border-[var(--hairline)]">
          <span className="font-display text-[var(--cyan)] text-glow-cyan uppercase tracking-[0.2em] text-sm font-semibold">
            Spaceport OS
          </span>
          <div className="text-[10px] text-[var(--text-dim)] uppercase tracking-wider mt-0.5">
            v0.2.0 // local terminal
          </div>
        </div>

        <nav className="flex-1 px-2 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  onClose?.();
                }}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-sm text-left
                  text-sm uppercase tracking-wide transition-colors
                  ${active
                    ? 'bg-[var(--panel-raised)] text-[var(--cyan)] text-glow-cyan border-l-2 border-[var(--cyan)]'
                    : 'text-[var(--text-dim)] hover:text-[var(--cyan)] hover:bg-[var(--panel-raised)]/50 border-l-2 border-transparent'}
                `}
              >
                <span className="text-base leading-none w-4 text-center">{item.glyph}</span>
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* signature texture filling the lower half */}
        <div className="relative h-40 hex-grid border-t border-[var(--hairline)]" />
      </aside>
    </>
  );
}
