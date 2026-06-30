// src/utils/upgrades.js

// Each upgrade defines its cost curve and the effect it applies to gameState
// when purchased. Keeping this as data (not scattered logic) means the
// reducer, the UI, and any future "preview next level" feature all read
// from one source of truth.

export const UPGRADE_DEFS = {
  solarArray: {
    label: 'Solar Array',
    description: 'Expands the power grid, raising max energy capacity.',
    glyph: '☀',
    maxLevel: 10,
    baseCost: { credits: 800, titanium: 20 },
    costGrowth: 1.45, // cost multiplies by this per level
    effect: (level) => ({ energyCapacityBonus: level * 75 }),
    effectLabel: (level) => `+${level * 75} MW capacity`,
  },
  cargoBay: {
    label: 'Cargo Bay',
    description: 'Reinforces storage holds, raising resource and inventory capacity.',
    glyph: '▣',
    maxLevel: 10,
    baseCost: { credits: 600, titanium: 35 },
    costGrowth: 1.4,
    effect: (level) => ({
      titaniumCapacityBonus: level * 250,
      luxuryGoodsCapacityBonus: level * 100,
      fuelCapacityBonus: level * 150,
      inventoryCapacityBonus: level * 200,
    }),
    effectLabel: (level) =>
      `+${level * 250} titanium / +${level * 150} fuel / +${level * 100} luxury / +${level * 200} cargo slots`,
  },
  defenseTurrets: {
    label: 'Defense Turrets',
    description: 'Automated point-defense network. Reduces pirate raid risk.',
    glyph: '⚔',
    maxLevel: 8,
    baseCost: { credits: 1000, titanium: 50 },
    costGrowth: 1.5,
    effect: (level) => ({ raidRiskReduction: Math.min(level * 8, 60) }), // capped at 60%
    effectLabel: (level) => `-${Math.min(level * 8, 60)}% pirate raid risk`,
  },
};

/**
 * Computes the cost of purchasing the NEXT level of a given upgrade.
 * currentLevel = level the player already has (0 if unpurchased).
 */
export function getUpgradeCost(upgradeKey, currentLevel) {
  const def = UPGRADE_DEFS[upgradeKey];
  if (!def) return null;
  const growthFactor = Math.pow(def.costGrowth, currentLevel);
  return {
    credits: Math.round(def.baseCost.credits * growthFactor),
    titanium: Math.round(def.baseCost.titanium * growthFactor),
  };
}

export function isMaxLevel(upgradeKey, currentLevel) {
  const def = UPGRADE_DEFS[upgradeKey];
  return def ? currentLevel >= def.maxLevel : false;
}
