// src/utils/achievements.js

// Achievements - milestones that unlock rewards and prestige
export const ACHIEVEMENTS = {
  // Economic
  firstProfit: {
    id: 'firstProfit',
    label: 'First Profit',
    description: 'Earn your first 1,000 credits through trade.',
    condition: (state) => state.player.credits >= 6000, // starting + 1000
    reward: { credits: 500 },
    unlocked: false,
  },
  wealthy: {
    id: 'wealthy',
    label: 'Wealthy',
    description: 'Accumulate 50,000 credits.',
    condition: (state) => state.player.credits >= 50000,
    reward: { energy: 20 },
    unlocked: false,
  },
  tycoon: {
    id: 'tycoon',
    label: 'Space Tycoon',
    description: 'Accumulate 250,000 credits.',
    condition: (state) => state.player.credits >= 250000,
    reward: { credits: 10000 },
    unlocked: false,
  },

  // Fleet
  shipOwner: {
    id: 'shipOwner',
    label: 'Ship Owner',
    description: 'Purchase your first ship.',
    condition: (state) => (state.dockedShips?.length || 0) >= 1,
    reward: { credits: 1000 },
    unlocked: false,
  },
  fleetCaptain: {
    id: 'fleetCaptain',
    label: 'Fleet Captain',
    description: 'Own 3 ships simultaneously.',
    condition: (state) => (state.dockedShips?.length || 0) >= 3,
    reward: { titanium: 100 },
    unlocked: false,
  },
  armada: {
    id: 'armada',
    label: 'Fleet Armada',
    description: 'Own 6 ships simultaneously.',
    condition: (state) => (state.dockedShips?.length || 0) >= 6,
    reward: { credits: 15000 },
    unlocked: false,
  },

  // Combat
  defender: {
    id: 'defender',
    label: 'Defender',
    description: 'Successfully repel 5 pirate raids.',
    condition: (state) => (state.statistics?.raidsRepelled || 0) >= 5,
    reward: { credits: 2000 },
    unlocked: false,
  },
  pirateSlayer: {
    id: 'pirateSlayer',
    label: 'Pirate Slayer',
    description: 'Repel 20 pirate raids total.',
    condition: (state) => (state.statistics?.raidsRepelled || 0) >= 20,
    reward: { credits: 8000 },
    unlocked: false,
  },
  turretMaster: {
    id: 'turretMaster',
    label: 'Turret Master',
    description: 'Max out Defense Turrets (Level 8).',
    condition: (state) => state.spaceport.upgrades.defenseTurrets.level >= 8,
    reward: { credits: 5000 },
    unlocked: false,
  },

  // Infrastructure
  fullyUpgraded: {
    id: 'fullyUpgraded',
    label: 'Maxed Out',
    description: 'Max out any single upgrade.',
    condition: (state) => {
      for (const upgrade of Object.values(state.spaceport.upgrades)) {
        if (upgrade.level >= 8) return true;
      }
      return false;
    },
    reward: { credits: 3000 },
    unlocked: false,
  },
  stationMaster: {
    id: 'stationMaster',
    label: 'Station Master',
    description: 'Max out all three station upgrades.',
    condition: (state) => {
      const u = state.spaceport.upgrades;
      return u.solarArray.level >= 8 && u.cargoBay.level >= 8 && u.defenseTurrets.level >= 8;
    },
    reward: { credits: 50000, titanium: 500 },
    unlocked: false,
  },

  // Faction
  navyAlly: {
    id: 'navyAlly',
    label: 'Navy Ally',
    description: 'Reach Allied status with Core Worlds Navy (50+ standing).',
    condition: (state) => state.player.factionStanding.coreWorldsNavy >= 50,
    reward: { credits: 10000 },
    unlocked: false,
  },
  syndicateFriend: {
    id: 'syndicateFriend',
    label: 'Syndicate Friend',
    description: 'Reach Friendly status with Outer Rim Syndicate (20+ standing).',
    condition: (state) => state.player.factionStanding.outerRimSyndicate >= 20,
    reward: { credits: 5000 },
    unlocked: false,
  },
  masterManipulator: {
    id: 'masterManipulator',
    label: 'Master Manipulator',
    description: 'Reach Allied status with all three factions.',
    condition: (state) => {
      const fs = state.player.factionStanding;
      return fs.freeTradersGuild >= 50 && fs.coreWorldsNavy >= 50 && fs.outerRimSyndicate >= 50;
    },
    reward: { credits: 25000, energy: 50 },
    unlocked: false,
  },

  // Mission
  missionRunner: {
    id: 'missionRunner',
    label: 'Mission Runner',
    description: 'Complete 10 faction missions.',
    condition: (state) => (state.statistics?.missionsCompleted || 0) >= 10,
    reward: { credits: 5000 },
    unlocked: false,
  },
  veteran: {
    id: 'veteran',
    label: 'Veteran Operator',
    description: 'Complete 50 faction missions.',
    condition: (state) => (state.statistics?.missionsCompleted || 0) >= 50,
    reward: { credits: 20000, titanium: 200 },
    unlocked: false,
  },

  // Boss
  pirateKingDefeated: {
    id: 'pirateKingDefeated',
    label: 'Kingslayer',
    description: 'Defeat the Pirate King in battle.',
    condition: (state) => state.statistics?.bossesDefeated?.pirateKing || false,
    reward: { credits: 15000 },
    unlocked: false,
  },
  firstContact: {
    id: 'firstContact',
    label: 'First Contact',
    description: 'Successfully communicate with the aliens.',
    condition: (state) => state.statistics?.alienContact || false,
    reward: { credits: 8000 },
    unlocked: false,
  },

  // Crew
  crewManager: {
    id: 'crewManager',
    label: 'Crew Manager',
    description: 'Hire 10 total crew members.',
    condition: (state) => (state.statistics?.crewHired || 0) >= 10,
    reward: { credits: 2000 },
    unlocked: false,
  },

  // Trade
  trader: {
    id: 'trader',
    label: 'Trader',
    description: 'Execute 50 trades on the market.',
    condition: (state) => (state.statistics?.tradeCount || 0) >= 50,
    reward: { credits: 3000 },
    unlocked: false,
  },

  // Survival
  survivor: {
    id: 'survivor',
    label: 'Survivor',
    description: 'Play for 30 minutes.',
    condition: (state) => (state.meta?.tickCount || 0) >= 360, // 30 min at 5s/tick
    reward: { credits: 5000 },
    unlocked: false,
  },
  dedicated: {
    id: 'dedicated',
    label: 'Dedicated Dockmaster',
    description: 'Play for 2 hours total.',
    condition: (state) => (state.meta?.tickCount || 0) >= 1440,
    reward: { credits: 25000, titanium: 300 },
    unlocked: false,
  },
};

export function checkAchievements(state) {
  const newlyUnlocked = [];
  let next = { ...state };
  const currentAchievements = state.achievements || {};

  for (const [key, achievement] of Object.entries(ACHIEVEMENTS)) {
    const currentState = currentAchievements[key]?.unlocked || false;
    if (!currentState && achievement.condition(state)) {
      newlyUnlocked.push(achievement);
      currentAchievements[key] = { unlocked: true, unlockedAt: Date.now() };

      // Apply rewards
      if (achievement.reward) {
        if (achievement.reward.credits) {
          next.player = { ...next.player, credits: next.player.credits + achievement.reward.credits };
        }
        if (achievement.reward.titanium) {
          next.resources = {
            ...next.resources,
            titanium: {
              ...next.resources.titanium,
              amount: Math.min(next.resources.titanium.capacity, next.resources.titanium.amount + achievement.reward.titanium),
            },
          };
        }
        if (achievement.reward.energy) {
          next.player = { ...next.player, maxEnergy: Math.min(200, next.player.maxEnergy + achievement.reward.energy) };
        }
      }
    }
  }

  return { state: { ...next, achievements: currentAchievements }, newlyUnlocked };
}
