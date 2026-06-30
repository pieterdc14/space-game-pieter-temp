// src/utils/constants.js

export const TICK_INTERVAL_MS = 5000;
export const SAVE_DEBOUNCE_MS = 800;

// Capacity/risk values at upgrade level 0 — upgrade bonuses are added on top
// of these whenever PURCHASE_UPGRADE recomputes derived stats.
export const BASE_STATS = {
  energyCapacity: 300,
  fuelCapacity: 500,
  titaniumCapacity: 1000,
  luxuryGoodsCapacity: 200,
  baseRaidRisk: 35, // % chance per random-event roll, before turret reduction
};
