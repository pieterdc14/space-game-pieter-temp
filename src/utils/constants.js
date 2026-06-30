// src/utils/constants.js

export const TICK_INTERVAL_MS = 5000;
export const SAVE_DEBOUNCE_MS = 800;

// Player action-energy (Torn-style AP), distinct from resources.energy
// (the spaceport's power grid). Regen interval is in TICKS, not ms, so it
// rides the same tick loop as everything else.
//
// Production value: 12 ticks * 5s = 60s per +5 energy.
// Testing value: 1 tick = 5s per +5 energy, for fast iteration.
export const ACTION_ENERGY_REGEN_AMOUNT = 5;
export const ACTION_ENERGY_REGEN_INTERVAL_TICKS = 1; // ← set to 12 for the real 60s cadence

export const SCOUT_TRADE_ROUTE_COST = 10;
export const SCOUT_TRADE_ROUTE_REWARD = { min: 200, max: 800 };

// Capacity/risk values at upgrade level 0 — upgrade bonuses are added on top
// of these whenever PURCHASE_UPGRADE recomputes derived stats.
export const BASE_STATS = {
  energyCapacity: 300,
  fuelCapacity: 500,
  titaniumCapacity: 1000,
  luxuryGoodsCapacity: 200,
  baseRaidRisk: 35, // % chance per random-event roll, before turret reduction
  cargoBayCapacity: 300, // base total inventory slots, before Cargo Bay upgrade bonus
};
