// src/state/initialState.js
import { BASE_STATS } from '../utils/constants';

export const initialState = {
  meta: {
    version: '0.2.0',
    lastSaved: Date.now(),
    lastTick: Date.now(),
    tickCount: 0,
  },
  player: {
    name: 'Commander',
    credits: 5000,
    energy: 100,
    maxEnergy: 100,
    factionStanding: {
      freeTradersGuild: 0,
      coreWorldsNavy: 0,
      outerRimSyndicate: 0,
    },
  },
  resources: {
    fuel: { amount: 200, capacity: BASE_STATS.fuelCapacity, drainPerTick: 2 },
    titanium: { amount: 150, capacity: BASE_STATS.titaniumCapacity },
    luxuryGoods: { amount: 0, capacity: BASE_STATS.luxuryGoodsCapacity },
    energy: { amount: 100, capacity: BASE_STATS.energyCapacity, drainPerTick: 1.5 },
    crew: { current: 4, capacity: 6, upkeepCreditsPerTick: 8 },
  },
  spaceport: {
    name: 'Outpost Theta-9',
    tier: 1,
    raidRisk: BASE_STATS.baseRaidRisk,
    cargoCapacity: BASE_STATS.cargoBayCapacity,
    docks: { total: 2, occupied: 1 },
    upgrades: {
      solarArray: { level: 0, nextCost: { credits: 800, titanium: 20 } },
      cargoBay: { level: 0, nextCost: { credits: 600, titanium: 35 } },
      defenseTurrets: { level: 0, nextCost: { credits: 1000, titanium: 50 } },
    },
  },
  inventory: [
    { id: 'inv_fuel', name: 'Fuel Cells', quantity: 200, category: 'Commodity' },
    { id: 'inv_titanium', name: 'Raw Titanium', quantity: 150, category: 'Commodity' },
    { id: 'inv_spice', name: 'Spice', quantity: 0, category: 'Commodity' },
    { id: 'inv_stims', name: 'Combat Stims', quantity: 0, category: 'Contraband' },
    { id: 'inv_repair_kit', name: 'Hull Repair Kit', quantity: 2, category: 'Equipment' },
  ],
  dockedShips: [],
  activeMissions: [],
  activeEncounter: null,
  market: {
    fuel: { price: 12.5, trend: 'up', history: [11.8, 12.0, 12.5], activeEvent: null },
    titanium: { price: 45.0, trend: 'down', history: [48.0, 46.5, 45.0], activeEvent: null },
    luxuryGoods: { price: 220.0, trend: 'stable', history: [218, 221, 220], activeEvent: null },
  },
  blackMarket: {
    heat: 0,
    specialDeal: null,
    contraband: {
      combatStims: { amount: 0, price: 180 },
      encryptedDatacores: { amount: 0, price: 450 },
      exoticSpice: { amount: 0, price: 850 },
      militaryParts: { amount: 0, price: 320 },
    },
  },
  specializedCrew: [],
  achievements: {},
  statistics: {
    raidsRepelled: 0,
    missionsCompleted: 0,
    missionsFailed: 0,
    tradeCount: 0,
    crewHired: 0,
    bossesDefeated: { pirateKing: false, alienVessel: false },
    alienContact: false,
    totalCreditsEarned: 0,
    totalTitaniumMined: 0,
  },
  eventLog: [],
  settings: {
    tickIntervalMs: 5000,
    soundEnabled: true,
  },
};
