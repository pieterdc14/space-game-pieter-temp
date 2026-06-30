// src/state/gameReducer.js
import { UPGRADE_DEFS, getUpgradeCost, isMaxLevel } from '../utils/upgrades';
import {
  BASE_STATS,
  ACTION_ENERGY_REGEN_AMOUNT,
  ACTION_ENERGY_REGEN_INTERVAL_TICKS,
  SCOUT_TRADE_ROUTE_COST,
  SCOUT_TRADE_ROUTE_REWARD,
} from '../utils/constants';
import { rollMarketCycle, quoteBuy, quoteSell, MARKET_TICKS_PER_CYCLE } from '../utils/economy';
import { ENCOUNTER_DEFS, rollEncounterDef, ENCOUNTER_CHANCE_PER_TICK, CHOICE_EXPIRY_MS } from '../utils/events';

/**
 * Recomputes all derived capacity/risk stats from scratch based on current
 * upgrade levels. Called any time an upgrade is purchased so capacities,
 * raid risk, etc. never drift out of sync with the levels that drive them.
 */
function applyUpgradeEffects(state) {
  const levels = {
    solarArray: state.spaceport.upgrades.solarArray.level,
    cargoBay: state.spaceport.upgrades.cargoBay.level,
    defenseTurrets: state.spaceport.upgrades.defenseTurrets.level,
  };

  const solar = UPGRADE_DEFS.solarArray.effect(levels.solarArray);
  const cargo = UPGRADE_DEFS.cargoBay.effect(levels.cargoBay);
  const turrets = UPGRADE_DEFS.defenseTurrets.effect(levels.defenseTurrets);

  return {
    ...state,
    resources: {
      ...state.resources,
      energy: {
        ...state.resources.energy,
        capacity: BASE_STATS.energyCapacity + solar.energyCapacityBonus,
      },
      fuel: {
        ...state.resources.fuel,
        capacity: BASE_STATS.fuelCapacity + cargo.fuelCapacityBonus,
      },
      titanium: {
        ...state.resources.titanium,
        capacity: BASE_STATS.titaniumCapacity + cargo.titaniumCapacityBonus,
      },
      luxuryGoods: {
        ...state.resources.luxuryGoods,
        capacity: BASE_STATS.luxuryGoodsCapacity + cargo.luxuryGoodsCapacityBonus,
      },
    },
    spaceport: {
      ...state.spaceport,
      raidRisk: Math.max(BASE_STATS.baseRaidRisk - turrets.raidRiskReduction, 5), // floor at 5%
      cargoCapacity: BASE_STATS.cargoBayCapacity + cargo.inventoryCapacityBonus,
    },
  };
}

function purchaseUpgrade(state, upgradeKey) {
  const upgradeState = state.spaceport.upgrades[upgradeKey];
  if (!upgradeState) return state; // unknown key, no-op

  const currentLevel = upgradeState.level;

  if (isMaxLevel(upgradeKey, currentLevel)) {
    return state; // already maxed, no-op (UI should disable the button too)
  }

  const cost = getUpgradeCost(upgradeKey, currentLevel);
  const canAfford =
    state.player.credits >= cost.credits &&
    state.resources.titanium.amount >= cost.titanium;

  if (!canAfford) {
    return state; // insufficient funds/materials, no-op
  }

  const nextLevel = currentLevel + 1;
  const newCostAtNextLevel = getUpgradeCost(upgradeKey, nextLevel);

  const updatedState = {
    ...state,
    player: {
      ...state.player,
      credits: state.player.credits - cost.credits,
    },
    resources: {
      ...state.resources,
      titanium: {
        ...state.resources.titanium,
        amount: state.resources.titanium.amount - cost.titanium,
      },
    },
    spaceport: {
      ...state.spaceport,
      upgrades: {
        ...state.spaceport.upgrades,
        [upgradeKey]: {
          level: nextLevel,
          nextCost: newCostAtNextLevel, // null-ish handling if maxed is fine for display
        },
      },
    },
  };

  return applyUpgradeEffects(updatedState);
}

const EVENT_LOG_LIMIT = 50;

function appendLog(state, entry) {
  const logEntry = {
    id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
    ...entry,
  };
  return {
    ...state,
    eventLog: [logEntry, ...state.eventLog].slice(0, EVENT_LOG_LIMIT),
  };
}

function rollForEncounter(state, now) {
  // Only one encounter on screen at a time — don't stack alerts/modals.
  if (state.activeEncounter) return state;
  if (Math.random() >= ENCOUNTER_CHANCE_PER_TICK) return state;

  const defKey = rollEncounterDef();
  const def = ENCOUNTER_DEFS[defKey];
  const built = def.build(state);

  if (def.type === 'auto') {
    const resolvedState = built.apply(state);
    const logged = appendLog(resolvedState, {
      type: 'auto',
      label: def.label,
      message: built.message,
      severity: built.severity,
    });
    return {
      ...logged,
      activeEncounter: {
        kind: 'alert',
        label: def.label,
        message: built.message,
        severity: built.severity,
        firedAt: now,
      },
    };
  }

  // choice-type: just surface the modal, no state effects or log entry yet
  return {
    ...state,
    activeEncounter: {
      kind: 'choice',
      defKey,
      label: def.label,
      message: built.message,
      choices: built.choices.map((c) => ({ id: c.id, label: c.label })),
      expiresAt: now + CHOICE_EXPIRY_MS,
    },
  };
}

function resolveEncounter(state, choiceId) {
  const encounter = state.activeEncounter;
  if (!encounter || encounter.kind !== 'choice') return state;

  const def = ENCOUNTER_DEFS[encounter.defKey];
  // Rebuilt from current state rather than cached from roll time — defs are
  // pure functions of state, so this keeps any randomized amounts (e.g.
  // salvage yield) consistent between the modal text and the applied effect.
  const built = def.build(state);
  const choice = built.choices.find((c) => c.id === choiceId);
  if (!choice) return { ...state, activeEncounter: null };

  const resolvedState = choice.apply(state);
  const logged = appendLog(resolvedState, {
    type: 'choice',
    label: def.label,
    message: choice.resultMessage,
    severity: choiceId === 'decline' || choiceId === 'ignore' ? 'dim' : 'cyan',
  });

  return { ...logged, activeEncounter: null };
}

function dismissAlert(state) {
  // Alerts are already logged the instant they fire — dismissing just
  // clears the toast from screen. Choice encounters can't be dismissed this
  // way; they must be resolved or left to expire.
  if (state.activeEncounter?.kind === 'alert') {
    return { ...state, activeEncounter: null };
  }
  return state;
}

function expireEncounterIfStale(state, now) {
  const encounter = state.activeEncounter;
  if (!encounter || encounter.kind !== 'choice') return state;
  if (now < encounter.expiresAt) return state;

  // Treat an unanswered offer as an implicit decline — use a "safe" choice
  // (decline/ignore) if one exists, otherwise just clear it unresolved.
  const def = ENCOUNTER_DEFS[encounter.defKey];
  const built = def.build(state);
  const safeChoice = built.choices.find((c) => c.id === 'decline' || c.id === 'ignore');

  if (!safeChoice) return { ...state, activeEncounter: null };

  const logged = appendLog(state, {
    type: 'choice',
    label: def.label,
    message: `${safeChoice.resultMessage} (offer expired)`,
    severity: 'dim',
  });
  return { ...logged, activeEncounter: null };
}

function tick(state, now) {
  const tickCount = (state.meta.tickCount || 0) + 1;
  let next = {
    ...state,
    meta: { ...state.meta, lastTick: now, tickCount },
  };

  // Roll the market every MARKET_TICKS_PER_CYCLE ticks (30s at 5s/tick)
  if (tickCount % MARKET_TICKS_PER_CYCLE === 0) {
    next = {
      ...next,
      market: rollMarketCycle(next.market),
    };
  }

  next = expireEncounterIfStale(next, now);
  next = rollForEncounter(next, now);
  next = regenActionEnergy(next, tickCount);

  return next;
}

function regenActionEnergy(state, tickCount) {
  if (tickCount % ACTION_ENERGY_REGEN_INTERVAL_TICKS !== 0) return state;
  if (state.player.energy >= state.player.maxEnergy) return state;

  return {
    ...state,
    player: {
      ...state.player,
      energy: Math.min(state.player.maxEnergy, state.player.energy + ACTION_ENERGY_REGEN_AMOUNT),
    },
  };
}

function scoutTradeRoute(state) {
  if (state.player.energy < SCOUT_TRADE_ROUTE_COST) return state; // not enough AP — no-op

  const reward = Math.round(
    SCOUT_TRADE_ROUTE_REWARD.min +
      Math.random() * (SCOUT_TRADE_ROUTE_REWARD.max - SCOUT_TRADE_ROUTE_REWARD.min)
  );

  const resolvedState = {
    ...state,
    player: {
      ...state.player,
      energy: state.player.energy - SCOUT_TRADE_ROUTE_COST,
      credits: state.player.credits + reward,
    },
  };

  return appendLog(resolvedState, {
    type: 'action',
    label: 'Scout Trade Route',
    message: `Scouted a trade route and pocketed ${reward.toLocaleString()} credits. (-${SCOUT_TRADE_ROUTE_COST} energy)`,
    severity: 'cyan',
  });
}

function buyResource(state, resourceKey, quantity) {
  const resource = state.resources[resourceKey];
  if (!resource || quantity <= 0) return state;

  const cost = quoteBuy(state.market, resourceKey, quantity);
  const spaceAvailable = resource.capacity - resource.amount;

  if (state.player.credits < cost || quantity > spaceAvailable) {
    return state; // can't afford it or it won't fit in the hold — no-op
  }

  return {
    ...state,
    player: { ...state.player, credits: state.player.credits - cost },
    resources: {
      ...state.resources,
      [resourceKey]: { ...resource, amount: resource.amount + quantity },
    },
  };
}

function sellResource(state, resourceKey, quantity) {
  const resource = state.resources[resourceKey];
  if (!resource || quantity <= 0 || resource.amount < quantity) return state;

  const proceeds = quoteSell(state.market, resourceKey, quantity);

  return {
    ...state,
    player: { ...state.player, credits: state.player.credits + proceeds },
    resources: {
      ...state.resources,
      [resourceKey]: { ...resource, amount: resource.amount - quantity },
    },
  };
}

export function gameReducer(state, action) {
  switch (action.type) {
    case 'PURCHASE_UPGRADE':
      return purchaseUpgrade(state, action.payload.upgradeKey);

    case 'BUY_RESOURCE':
      return buyResource(state, action.payload.resource, action.payload.amount);

    case 'SELL_RESOURCE':
      return sellResource(state, action.payload.resource, action.payload.amount);

    case 'RESOLVE_ENCOUNTER':
      return resolveEncounter(state, action.payload.choiceId);

    case 'DISMISS_ALERT':
      return dismissAlert(state);

    case 'SCOUT_TRADE_ROUTE':
      return scoutTradeRoute(state);

    case 'TICK':
      return tick(state, action.payload.now);

    case 'CATCH_UP': {
      let next = state;
      for (let i = 0; i < action.payload.ticks; i++) {
        next = tick(next, action.payload.now);
      }
      return next;
    }

    case 'RESET':
      return action.payload.initialState;

    default:
      return state;
  }
}
