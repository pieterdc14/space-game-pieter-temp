// src/components/inventory/InventoryView.jsx
import React, { useMemo, useState } from 'react';
import { CATEGORY_META, getCargoUsed, getCargoPct } from '../../utils/inventory';

const ACCENT_CLASSES = {
  cyan: { text: 'text-[var(--cyan)] text-glow-cyan', border: 'border-[var(--cyan)]', bar: 'bg-[var(--cyan)]' },
  amber: { text: 'text-[var(--amber)] text-glow-amber', border: 'border-[var(--amber)]', bar: 'bg-[var(--amber)]' },
};

const CATEGORIES = ['All', 'Commodity', 'Contraband', 'Equipment'];

function InventoryCard({ item }) {
  const meta = CATEGORY_META[item.category] || CATEGORY_META.Commodity;
  const accent = ACCENT_CLASSES[meta.accent];

  return (
    <div className="bg-[var(--panel)] border border-[var(--hairline)] rounded-sm p-4 flex flex-col gap-2">
      <div className="flex items-start justify-between gap-2">
        <span className={`text-lg ${accent.text}`}>{meta.glyph}</span>
        <span
          className={`text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-sm border ${accent.border} ${accent.text}`}
        >
          {item.category}
        </span>
      </div>
      <h3 className="font-display uppercase tracking-wide text-sm font-semibold text-[#c9e8ee] truncate">
        {item.name}
      </h3>
      <span className="text-xs text-[var(--text-dim)]">
        Qty: <span className="text-[#c9e8ee]">{item.quantity.toLocaleString()}</span>
      </span>
    </div>
  );
}

export default function InventoryView({ gameState }) {
  const { inventory, spaceport } = gameState;
  const [filter, setFilter] = useState('All');

  const used = useMemo(() => getCargoUsed(inventory), [inventory]);
  const capacity = spaceport.cargoCapacity;
  const pct = getCargoPct(inventory, capacity);
  const nearFull = pct >= 85;

  const visibleItems = useMemo(
    () => (filter === 'All' ? inventory : inventory.filter((item) => item.category === filter)),
    [inventory, filter]
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h2 className="font-display uppercase tracking-[0.15em] text-[var(--cyan)] text-glow-cyan text-lg font-semibold">
            Cargo Inventory
          </h2>
          <p className="text-xs text-[var(--text-dim)] mt-1">
            Hold contents across commodities, contraband, and equipment.
          </p>
        </div>

        <div className="flex gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`
                px-2.5 py-1 text-[10px] uppercase tracking-wider rounded-sm border transition-colors
                ${filter === cat
                  ? 'border-[var(--cyan)] text-[var(--cyan)] text-glow-cyan bg-[var(--cyan)]/10'
                  : 'border-[var(--hairline)] text-[var(--text-dim)] hover:text-[#c9e8ee]'}
              `}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Cargo bay capacity meter */}
      <div className="bg-[var(--panel)] border border-[var(--hairline)] rounded-sm p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase tracking-wider text-[var(--text-dim)]">Cargo Bay Load</span>
          <span className={`text-xs font-medium ${nearFull ? 'text-[var(--amber)] text-glow-amber' : 'text-[var(--cyan)] text-glow-cyan'}`}>
            {used.toLocaleString()} / {capacity.toLocaleString()}
          </span>
        </div>
        <div className="h-2 w-full bg-[var(--panel-raised)] rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${nearFull ? 'bg-[var(--amber)]' : 'bg-[var(--cyan)]'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        {nearFull && (
          <span className="text-[10px] text-[var(--amber)] mt-1.5 block">
            Cargo bay nearly full — upgrade Cargo Bay or offload goods at the Market.
          </span>
        )}
      </div>

      {/* Item grid */}
      {visibleItems.length === 0 ? (
        <p className="text-xs text-[var(--text-dim)] italic px-1 py-6 text-center">
          No items in this category.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {visibleItems.map((item) => (
            <InventoryCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
