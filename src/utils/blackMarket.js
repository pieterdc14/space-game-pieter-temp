// src/utils/blackMarket.js

// Black market items - contraband and special goods not available in regular market
export const BLACK_MARKET_GOODS = {
  combatStims: {
    label: 'Combat Stims',
    description: 'Illegal performance enhancers. Popular with mercenaries.',
    glyph: '💉',
    basePrice: 180,
    volatility: 0.15,
    min: 80,
    max: 350,
    risk: 0.12, // chance of getting caught per transaction
    heatGain: 5, // increases Navy suspicion
    category: 'Contraband',
  },
  encryptedDatacores: {
    label: 'Encrypted Datacores',
    description: 'Stolen corporate intelligence. High-value in the right hands.',
    glyph: '💾',
    basePrice: 450,
    volatility: 0.18,
    min: 200,
    max: 800,
    risk: 0.18,
    heatGain: 8,
    category: 'Contraband',
  },
  exoticSpice: {
    label: 'Exotic Spice',
    description: 'Rare intoxicant from the outer rim. Worth a fortune.',
    glyph: '✨',
    basePrice: 850,
    volatility: 0.22,
    min: 400,
    max: 1500,
    risk: 0.25,
    heatGain: 12,
    category: 'Contraband',
  },
  militaryParts: {
    label: 'Military-Grade Parts',
    description: 'Restricted ship components. Essential for combat vessels.',
    glyph: '⚙',
    basePrice: 320,
    volatility: 0.12,
    min: 150,
    max: 550,
    risk: 0.15,
    heatGain: 10,
    category: 'Contraband',
  },
};

// Heat system - too much illegal activity attracts Navy attention
export const HEAT_LEVELS = {
  low: { threshold: 30, label: 'Low', description: 'No significant attention' },
  medium: { threshold: 60, label: 'Medium', description: 'Navy keeping watch' },
  high: { threshold: 85, label: 'High', description: 'Patrols increased' },
  critical: { threshold: 100, label: 'Critical', description: 'Raid imminent' },
};

// Special black market deals that rotate periodically
export const generateSpecialDeal = (state) => {
  const deals = [
    {
      id: 'bulk_stims',
      type: 'bulk',
      label: 'Bulk Combat Stims',
      description: 'Contact offering 50 stims at 40% discount.',
      item: 'combatStims',
      quantity: 50,
      discount: 0.4,
      risk: 0.2,
      expiresAfter: 6, // ticks
    },
    {
      id: 'hot_datcores',
      type: 'hot',
      label: 'Hot Datacores',
      description: 'Freshly stolen data. Buyer pays 2x market price.',
      item: 'encryptedDatacores',
      quantity: 5,
      multiplier: 2.0,
      risk: 0.3,
      expiresAfter: 4,
    },
    {
      id: 'military_surplus',
      type: 'clearance',
      label: 'Military Surplus',
      description: 'Deserter selling parts cheap. No questions.',
      item: 'militaryParts',
      quantity: 20,
      discount: 0.35,
      risk: 0.25,
      expiresAfter: 5,
    },
    {
      id: 'spice_shipment',
      type: 'bulk',
      label: 'Spice Shipment',
      description: 'Massive spice haul. Moving it all at once.',
      item: 'exoticSpice',
      quantity: 15,
      discount: 0.25,
      risk: 0.35,
      expiresAfter: 3,
    },
  ];

  return deals[Math.floor(Math.random() * deals.length)];
};

export function getHeatLevel(heat) {
  if (heat >= HEAT_LEVELS.critical.threshold) return 'critical';
  if (heat >= HEAT_LEVELS.high.threshold) return 'high';
  if (heat >= HEAT_LEVELS.medium.threshold) return 'medium';
  return 'low';
}

export function calculateBlackMarketPrice(basePrice, volatility, activeEvent = null) {
  const noise = (Math.random() - 0.5) * 2 * volatility;
  let price = basePrice * (1 + noise);

  if (activeEvent) {
    price = price * activeEvent.multiplier;
  }

  return Math.round(price);
}

export function rollBustCheck(risk, heat) {
  // Higher heat = higher chance of bust
  const heatModifier = heat / 200; // up to 0.5 extra risk at max heat
  const bustChance = risk + heatModifier;
  return Math.random() < bustChance;
}

export function calculateBustPenalty(state) {
  // Penalty based on heat level
  const heat = state.blackMarket?.heat || 0;
  const basePenalty = Math.round(state.player.credits * 0.15);
  const heatPenalty = Math.round(basePenalty * (heat / 50));

  return {
    creditsLost: Math.min(state.player.credits, basePenalty + heatPenalty),
    standingLoss: Math.round(heat / 10),
    heatReset: Math.max(0, heat - 30), // bust reduces heat
  };
}
