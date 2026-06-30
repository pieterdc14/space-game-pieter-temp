// src/utils/economy.js

// Each tradeable good maps to a key in gameState.resources. "Ore" trades as
// titanium under the hood (it's already the resource the upgrade system
// consumes), and "Spice" trades as luxuryGoods — display labels differ from
// state keys so the rest of the game doesn't need to know about market
// flavor text.
export const COMMODITIES = {
  fuel: {
    label: 'Fuel',
    glyph: '⛽',
    min: 5,
    max: 30,
    volatility: 0.04, // max % drift per market tick from noise alone
  },
  titanium: {
    label: 'Ore',
    glyph: '⛏',
    min: 20,
    max: 95,
    volatility: 0.05,
  },
  luxuryGoods: {
    label: 'Spice',
    glyph: '✺',
    min: 90,
    max: 480,
    volatility: 0.07, // spice is the volatile/speculative good
  },
};

export const MARKET_TICKS_PER_CYCLE = 6; // at 5s/tick, 6 ticks = 30s price update
export const EVENT_CHANCE = 0.15; // per market cycle, per commodity
export const EVENT_DURATION_CYCLES = 3; // how many 30s cycles an event lasts
export const PRICE_HISTORY_LIMIT = 24;

const MARKET_EVENTS = {
  boom: {
    label: 'Boom',
    description: 'Surging demand',
    multiplierRange: [1.25, 1.6], // price pushed UP while active
  },
  blockade: {
    label: 'Blockade',
    description: 'Supply lines disrupted',
    multiplierRange: [1.3, 1.75], // scarcity also pushes price UP, but harder
  },
  glut: {
    label: 'Glut',
    description: 'Oversupply crashes the price',
    multiplierRange: [0.55, 0.75], // price pushed DOWN while active
  },
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

/**
 * Rolls one 30s market cycle: applies random noise to every commodity,
 * ticks down any active event, and occasionally triggers a new one.
 * Returns a brand new `market` slice — never mutates the input.
 */
export function rollMarketCycle(market) {
  const nextMarket = {};

  for (const key of Object.keys(COMMODITIES)) {
    const def = COMMODITIES[key];
    const current = market[key];
    let activeEvent = current.activeEvent || null;

    // Tick down an existing event, clear it once expired
    if (activeEvent) {
      const cyclesRemaining = activeEvent.cyclesRemaining - 1;
      activeEvent = cyclesRemaining > 0 ? { ...activeEvent, cyclesRemaining } : null;
    } else if (Math.random() < EVENT_CHANCE) {
      // Roll for a new event only if nothing is currently active on this good
      const eventTypes = Object.keys(MARKET_EVENTS);
      const type = eventTypes[Math.floor(Math.random() * eventTypes.length)];
      const eventDef = MARKET_EVENTS[type];
      activeEvent = {
        type,
        label: eventDef.label,
        description: eventDef.description,
        multiplier: randomBetween(...eventDef.multiplierRange),
        cyclesRemaining: EVENT_DURATION_CYCLES,
      };
    }

    // Base random-walk noise, applied every cycle regardless of events
    const noisePct = randomBetween(-def.volatility, def.volatility);
    let nextPrice = current.price * (1 + noisePct);

    // Event multiplier nudges price toward (not instantly to) its target
    // each cycle, so the effect feels like a developing situation rather
    // than a price snapping on and off.
    if (activeEvent) {
      const target = current.price * activeEvent.multiplier;
      nextPrice = nextPrice + (target - nextPrice) * 0.5;
    }

    nextPrice = clamp(Math.round(nextPrice * 100) / 100, def.min, def.max);

    const trend =
      nextPrice > current.price * 1.005 ? 'up' :
      nextPrice < current.price * 0.995 ? 'down' : 'stable';

    const history = [...current.history, nextPrice].slice(-PRICE_HISTORY_LIMIT);

    nextMarket[key] = {
      price: nextPrice,
      trend,
      history,
      activeEvent,
    };
  }

  return nextMarket;
}

/**
 * Cost to buy `quantity` units of a commodity at its current price.
 * Centralized so the UI and reducer always agree on the number.
 */
export function quoteBuy(market, key, quantity) {
  return Math.round(market[key].price * quantity * 100) / 100;
}

export function quoteSell(market, key, quantity) {
  // Sell side takes a small spread (5%) so trading isn't a zero-cost
  // arbitrage loop against your own buy orders.
  return Math.round(market[key].price * quantity * 0.95 * 100) / 100;
}
