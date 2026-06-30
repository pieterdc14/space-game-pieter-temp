// src/utils/ships.js

// Ship types that can dock at the spaceport. Each has different stats,
// cargo capacity, crew requirements, and trade-route income potential.
// Ships are the core of the passive-income loop once you've upgraded docks.
export const SHIP_DEFS = {
  lightFreighter: {
    label: 'Light Freighter',
    description: 'Fast cargo runner. Low capacity but quick turnaround.',
    glyph: '🚀',
    purchaseCost: { credits: 12000, titanium: 100 },
    crewRequired: 2,
    cargoCapacity: 150,
    incomePerCycle: { min: 80, max: 200 },
    cycleTimeMs: 60000, // completes a trade route every 60s
    maintenancePerCycle: 15,
    canTrade: ['fuel', 'titanium'],
  },
  heavyHauler: {
    label: 'Heavy Hauler',
    description: 'Massive cargo space. Slow but profitable for bulk trade.',
    glyph: '🛸',
    purchaseCost: { credits: 28000, titanium: 250 },
    crewRequired: 4,
    cargoCapacity: 400,
    incomePerCycle: { min: 200, max: 500 },
    cycleTimeMs: 120000, // 2 min per run
    maintenancePerCycle: 35,
    canTrade: ['fuel', 'titanium', 'luxuryGoods'],
  },
  blockadeRunner: {
    label: 'Blockade Runner',
    description: 'Fast, stealthy. Best for high-risk, high-reward spice runs.',
    glyph: '⚡',
    purchaseCost: { credits: 45000, titanium: 180 },
    crewRequired: 3,
    cargoCapacity: 100,
    incomePerCycle: { min: 400, max: 900 },
    cycleTimeMs: 45000,
    maintenancePerCycle: 50,
    riskBonus: 0.15, // +15% income when raidRisk is high
    canTrade: ['luxuryGoods'],
  },
  miningBarge: {
    label: 'Mining Barge',
    description: 'Extracts raw ore from nearby asteroids. Steady titanium income.',
    glyph: '⛏',
    purchaseCost: { credits: 18000, titanium: 150 },
    crewRequired: 3,
    cargoCapacity: 200,
    incomePerCycle: { min: 30, max: 80 },
    cycleTimeMs: 90000,
    maintenancePerCycle: 20,
    yieldsResource: { resource: 'titanium', min: 15, max: 40 },
    canTrade: [],
  },
};

// Active missions for docked ships (trade route states)
export const MISSION_TYPES = {
  tradeRun: {
    label: 'Trade Run',
    description: 'Deliver cargo and return with profit.',
  },
  mining: {
    label: 'Mining Op',
    description: 'Extract resources from nearby asteroids.',
  },
  patrol: {
    label: 'Patrol',
    description: 'Sector patrol. Reduces raid risk while active.',
  },
};

// Faction mission templates - jobs offered by factions
export const FACTION_MISSION_DEFS = {
  freeTraders: {
    convoyEscort: {
      label: 'Convoy Escort',
      description: 'Escort a merchant convoy through dangerous space.',
      difficulty: 'medium',
      requirements: { crew: 3, energy: 20 },
      rewards: { credits: 2500, standing: 8 },
      durationTicks: 12, // 60s at 5s/tick
      risk: 0.25,
    },
    cargoDelivery: {
      label: 'Priority Cargo',
      description: 'Deliver urgent medical supplies. Time-sensitive.',
      difficulty: 'easy',
      requirements: { crew: 1, energy: 10 },
      rewards: { credits: 800, standing: 3 },
      durationTicks: 6,
      risk: 0.1,
    },
    blockadeBreak: {
      label: 'Blockade Run',
      description: 'Smuggle desperately-needed food past a naval blockade.',
      difficulty: 'hard',
      requirements: { crew: 4, energy: 35, ship: 'blockadeRunner' },
      rewards: { credits: 6000, standing: 15, titanium: 50 },
      durationTicks: 18,
      risk: 0.45,
    },
  },
  coreWorldsNavy: {
    patrolDuty: {
      label: 'Patrol Duty',
      description: 'Sector patrol to hunt pirates. Increases local security.',
      difficulty: 'medium',
      requirements: { crew: 2, energy: 15, defenseTurrets: 1 },
      rewards: { credits: 1500, standing: 5 },
      durationTicks: 10,
      risk: 0.2,
      benefit: { raidRiskReduction: 5 },
    },
    pirateBounty: {
      label: 'Pirate Bounty',
      description: 'Hunt down a notorious pirate captain terrorizing trade lanes.',
      difficulty: 'hard',
      requirements: { crew: 5, energy: 40, defenseTurrets: 3 },
      rewards: { credits: 5000, standing: 12, titanium: 30 },
      durationTicks: 15,
      risk: 0.55,
    },
    escort: {
      label: 'VIP Escort',
      description: 'Protect a visiting dignitary during their stay.',
      difficulty: 'easy',
      requirements: { crew: 2, energy: 8 },
      rewards: { credits: 1200, standing: 4 },
      durationTicks: 8,
      risk: 0.15,
    },
  },
  outerRimSyndicate: {
    smugglingRun: {
      label: 'Smuggling Run',
      description: 'Move... unspecified cargo. No questions.',
      difficulty: 'medium',
      requirements: { crew: 2, energy: 25 },
      rewards: { credits: 3500, standing: 6, luxuryGoods: 20 },
      durationTicks: 12,
      risk: 0.35,
    },
    sabotage: {
      label: 'Industrial Sabotage',
      description: "Disable a competitor's mining platform.",
      difficulty: 'hard',
      requirements: { crew: 3, energy: 30 },
      rewards: { credits: 4000, standing: 10 },
      durationTicks: 14,
      risk: 0.4,
    },
    protection: {
      label: 'Protection Racket',
      description: 'Collect "insurance" payments from nearby stations.',
      difficulty: 'easy',
      requirements: { crew: 2, energy: 12 },
      rewards: { credits: 1800, standing: 4 },
      durationTicks: 7,
      risk: 0.25,
    },
  },
};

export function getAvailableMissions(factionKey, state) {
  const defs = FACTION_MISSION_DEFS[factionKey];
  if (!defs) return [];

  return Object.entries(defs)
    .map(([key, mission]) => {
      const meetsRequirements = checkMissionRequirements(mission, state);
      return {
        key,
        ...mission,
        factionKey,
        meetsRequirements,
        canAttempt: meetsRequirements && state.player.energy >= mission.requirements.energy,
      };
    })
    .sort((a, b) => {
      const difficultyOrder = { easy: 1, medium: 2, hard: 3 };
      return difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty];
    });
}

function checkMissionRequirements(mission, state) {
  const req = mission.requirements;
  const crew = state.resources.crew.current;

  if (req.crew && crew < req.crew) return false;
  if (req.defenseTurrets && state.spaceport.upgrades.defenseTurrets.level < req.defenseTurrets) return false;
  if (req.ship) {
    const hasShip = state.dockedShips.some((s) => s.defKey === req.ship && s.status === 'docked');
    if (!hasShip) return false;
  }

  return true;
}

export function calculateMissionOutcome(mission, state) {
  const success = Math.random() > mission.risk;
  const rewards = mission.rewards;

  if (!success) {
    return {
      success: false,
      message: `Mission failed. Your crew returned safely, but the objective was not achieved.`,
      penalties: {
        energyLost: Math.round(mission.requirements.energy * 0.5),
        standingLoss: Math.round(rewards.standing * 0.3),
      },
    };
  }

  const bonus = state.player.factionStanding[mission.factionKey] >= 20 ? 1.2 : 1;
  return {
    success: true,
    message: `Mission complete! Rewards collected.`,
    rewards: {
      credits: Math.round((rewards.credits || 0) * bonus),
      standing: rewards.standing,
      titanium: rewards.titanium,
      luxuryGoods: rewards.luxuryGoods,
    },
    benefit: mission.benefit,
  };
}
