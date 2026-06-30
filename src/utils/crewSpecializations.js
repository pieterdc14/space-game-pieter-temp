// src/utils/crewSpecializations.js

// Crew can be assigned specializations that provide bonuses to different activities
export const SPECIALIZATIONS = {
  pilot: {
    label: 'Pilot',
    glyph: '✈',
    description: 'Trained navigator. Increases ship travel speed and trade income.',
    bonusPerLevel: {
      shipCycleReduction: 0.05, // 5% faster ship cycles per level
      tradeBonus: 0.02, // 2% more trade income per level
    },
    maxLevel: 5,
  },
  engineer: {
    label: 'Engineer',
    glyph: '🔧',
    description: 'Keeps systems running. Reduces maintenance costs and prevents breakdowns.',
    bonusPerLevel: {
      maintenanceReduction: 0.08, // 8% less upkeep per level
      breakdownPrevention: 0.1, // 10% chance to prevent breakdown per level
    },
    maxLevel: 5,
  },
  gunner: {
    label: 'Gunner',
    glyph: '🎯',
    description: 'Combat specialist. Increases defense effectiveness and mission success.',
    bonusPerLevel: {
      raidDefense: 3, // 3% less raid risk per level
      missionSuccess: 0.05, // 5% higher mission success per level
    },
    maxLevel: 5,
  },
  medic: {
    label: 'Medic',
    glyph: '⚕',
    description: 'Medical officer. Reduces crew casualties and speeds recovery.',
    bonusPerLevel: {
      casualtyReduction: 0.1, // 10% less crew loss per level
      energyEfficiency: 0.03, // 3% energy saved per level
    },
    maxLevel: 5,
  },
  smuggler: {
    label: 'Smuggler',
    glyph: '🎭',
    description: 'Underworld expert. Reduces black market risk and beat detection.',
    bonusPerLevel: {
      blackMarketRisk: 0.04, // 4% less bust risk per level
      betterDeals: 0.05, // 5% better black market prices per level
    },
    maxLevel: 5,
  },
};

// Training costs in credits per specialization level
export const TRAINING_COSTS = {
  1: 800,
  2: 1500,
  3: 3000,
  4: 5500,
  5: 10000,
};

// Calculate total bonuses from all specialized crew
export function calculateCrewBonuses(crewMembers) {
  const bonuses = {
    shipCycleReduction: 0,
    tradeBonus: 0,
    maintenanceReduction: 0,
    breakdownPrevention: 0,
    raidDefense: 0,
    missionSuccess: 0,
    casualtyReduction: 0,
    energyEfficiency: 0,
    blackMarketRisk: 0,
    betterDeals: 0,
  };

  if (!crewMembers || crewMembers.length === 0) return bonuses;

  for (const member of crewMembers) {
    if (member.specialization && member.specLevel) {
      const spec = SPECIALIZATIONS[member.specialization];
      if (spec && member.specLevel > 0) {
        for (const [key, value] of Object.entries(spec.bonusPerLevel)) {
          if (bonuses.hasOwnProperty(key)) {
            bonuses[key] += value * member.specLevel;
          }
        }
      }
    }
  }

  return bonuses;
}

export function getAvailableCrew(specCrew, totalCrew, assignedToShips) {
  return totalCrew - assignedToShips - (specCrew?.length || 0);
}
