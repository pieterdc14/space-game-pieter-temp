// src/utils/inventory.js

// Visual + semantic metadata per category. Kept as data so InventoryView
// stays a dumb renderer — adding a 4th category later is a one-line change
// here, not a JSX edit.
export const CATEGORY_META = {
  Commodity: { glyph: '◆', accent: 'cyan' },
  Contraband: { glyph: '☠', accent: 'amber' },
  Equipment: { glyph: '⚙', accent: 'cyan' },
};

export function getCargoUsed(inventory) {
  return inventory.reduce((sum, item) => sum + item.quantity, 0);
}

export function getCargoPct(inventory, capacity) {
  if (!capacity) return 0;
  return Math.min(100, (getCargoUsed(inventory) / capacity) * 100);
}
