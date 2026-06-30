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
import { ENCOUNTER_DEFS, BOSS_ENCOUNTERS, rollEncounterDef, ENCOUNTER_CHANCE_PER_TICK, CHOICE_EXPIRY_MS } from '../utils/events';
import { SHIP_DEFS, FACTION_MISSION_DEFS, calculateMissionOutcome } from '../utils/ships';
import { BLACK_MARKET_GOODS, getHeatLevel, rollBustCheck, calculateBustPenalty, generateSpecialDeal } from '../utils/blackMarket';
import { checkAchievements } from '../utils/achievements';

const CREW_HIRE_COST = 500;
const CREW_UPKEEP_PER_TICK = 12;
const HEAT_DECAY_PER_TICK = 0.5;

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

  const roll = rollEncounterDef(state);

  // Handle boss encounters
  if (roll.isBoss) {
    const boss = BOSS_ENCOUNTERS[roll.key];
    const built = boss.build(state);

    return {
      ...state,
      activeEncounter: {
        kind: 'boss',
        defKey: roll.key,
        label: boss.label,
        glyph: boss.glyph,
        message: built.message,
        severity: built.severity,
        choices: built.choices.map((c) => ({ id: c.id, label: c.label })),
        expiresAt: now + CHOICE_EXPIRY_MS * 2, // Bosses give more time
      },
    };
  }

  // Regular encounters
  const defKey = roll.key;
  const def = ENCOUNTER_DEFS[defKey];
  const built = def.build(state);

  if (def.type === 'auto') {
    const resolvedState = built.apply(state);

    // Track statistics for raids
    if (defKey === 'pirateRaid') {
      const turretLevel = state.spaceport.upgrades.defenseTurrets.level;
      if (turretLevel >= 2) {
        resolvedState.statistics = {
          ...(resolvedState.statistics || {}),
          raidsRepelled: (resolvedState.statistics?.raidsRepelled || 0) + 1,
        };
      }
    }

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
  if (!encounter || (encounter.kind !== 'choice' && encounter.kind !== 'boss')) return state;

  // Handle boss encounters
  if (encounter.kind === 'boss') {
    const boss = BOSS_ENCOUNTERS[encounter.defKey];
    const built = boss.build(state);
    const choice = built.choices.find((c) => c.id === choiceId);
    if (!choice) return { ...state, activeEncounter: null };

    const resolvedState = choice.apply(state);

    // Track boss defeats for achievements
    if (choiceId === 'fight' || choiceId === 'attack') {
      const turretLevel = state.spaceport.upgrades.defenseTurrets.level;
      const success = turretLevel >= 5 ? 0.85 : turretLevel >= 3 ? 0.55 : 0.25;
      if (Math.random() < success) {
        resolvedState.statistics = {
          ...(resolvedState.statistics || {}),
          bossesDefeated: {
            ...(resolvedState.statistics?.bossesDefeated || {}),
            [encounter.defKey]: true,
          },
        };
      }
    }
    if (choiceId === 'welcome' && encounter.defKey === 'alienVessel') {
      if (Math.random() < 0.6) {
        resolvedState.statistics = { ...(resolvedState.statistics || {}), alienContact: true };
      }
    }

    const logged = appendLog(resolvedState, {
      type: 'boss',
      label: boss.label,
      message: choice.resultMessage,
      severity: choiceId === 'decline' || choiceId === 'ignore' ? 'dim' : 'cyan',
    });

    return { ...logged, activeEncounter: null };
  }

  // Regular choice encounters
  const def = ENCOUNTER_DEFS[encounter.defKey];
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
    // Also rotate black market deals every cycle
    next = rotateBlackMarketDeal(next);
  }

  next = expireEncounterIfStale(next, now);
  next = rollForEncounter(next, now);
  next = regenActionEnergy(next, tickCount);
  next = processShips(next, tickCount, now);
  next = processActiveMissions(next, tickCount);
  next = processCrewUpkeep(next, tickCount);
  next = decayHeat(next);

  // Check achievements
  const { state: withAchievements, newlyUnlocked } = checkAchievements(next);
  next = withAchievements;

  // Log newly unlocked achievements
  for (const achievement of newlyUnlocked) {
    next = appendLog(next, {
      type: 'achievement',
      label: 'Achievement Unlocked',
      message: `${achievement.label}: ${achievement.description}`,
      severity: 'cyan',
    });
  }

  return next;
}

function decayHeat(state) {
  if (!state.blackMarket?.heat) return state;
  const newHeat = Math.max(0, state.blackMarket.heat - HEAT_DECAY_PER_TICK);
  return {
    ...state,
    blackMarket: { ...state.blackMarket, heat: newHeat },
  };
}

function rotateBlackMarketDeal(state) {
  // 20% chance to get a special deal each cycle
  if (Math.random() < 0.2 && !state.blackMarket?.specialDeal) {
    const deal = generateSpecialDeal(state);
    return {
      ...state,
      blackMarket: { ...state.blackMarket, specialDeal: { ...deal, startedAt: Date.now() } },
    };
  }
  return state;
}

function processShips(state, tickCount, now) {
  if (!state.dockedShips || state.dockedShips.length === 0) return state;

  let totalCredits = 0;
  let totalTitanium = 0;
  let creditsFromShips = 0;
  const updatedShips = [];

  for (const ship of state.dockedShips) {
    const def = SHIP_DEFS[ship.defKey];
    if (!def) continue;

    // Skip ships on mission
    if (ship.status === 'mission') {
      updatedShips.push(ship);
      continue;
    }

    // Only process if assigned crew and docked
    if (ship.status !== 'docked' || !ship.assignedCrew || ship.assignedCrew.length < def.crewRequired) {
      updatedShips.push(ship);
      continue;
    }

    // Check if enough ticks passed for income
    const ticksPerCycle = Math.floor(def.cycleTimeMs / (state.settings?.tickIntervalMs || 5000));
    const ticksSinceLast = tickCount - (ship.lastIncomeTick || 0);

    if (ticksSinceLast < ticksPerCycle) {
      updatedShips.push(ship);
      continue;
    }

    // Generate income
    const income = Math.round(def.incomePerCycle.min + Math.random() * (def.incomePerCycle.max - def.incomePerCycle.min));
    const riskBonus = def.riskBonus ? Math.round(income * (state.spaceport.raidRisk / 100) * def.riskBonus) : 0;
    totalCredits += income + riskBonus;
    creditsFromShips += income + riskBonus;

    // Mining barges also yield titanium
    if (def.yieldsResource) {
      const yieldAmt = Math.round(def.yieldsResource.min + Math.random() * (def.yieldsResource.max - def.yieldsResource.min));
      totalTitanium += yieldAmt;
    }

    // Deduct maintenance
    totalCredits -= def.maintenancePerCycle;

    updatedShips.push({
      ...ship,
      lastIncomeTick: tickCount,
      totalIncome: (ship.totalIncome || 0) + income + riskBonus,
      missionsCompleted: (ship.missionsCompleted || 0) + 1,
    });
  }

  if (creditsFromShips > 0 || totalTitanium > 0) {
    let logged = state;
    if (creditsFromShips > 0) {
      logged = appendLog(logged, {
        type: 'income',
        label: 'Ship Income',
        message: `Fleet operations yielded ${creditsFromShips.toLocaleString()} credits${totalTitanium > 0 ? ` and ${totalTitanium} titanium` : ''}.`,
        severity: 'cyan',
      });
    }
    return {
      ...logged,
      player: {
        ...logged.player,
        credits: logged.player.credits + totalCredits,
      },
      resources: {
        ...logged.resources,
        titanium: {
          ...logged.resources.titanium,
          amount: Math.min(logged.resources.titanium.capacity, logged.resources.titanium.amount + totalTitanium),
        },
      },
      dockedShips: updatedShips,
    };
  }

  return { ...state, dockedShips: updatedShips };
}

function processActiveMissions(state, tickCount) {
  if (!state.activeMissions || state.activeMissions.length === 0) return state;

  let completed = [];
  let stillActive = [];
  let next = state;

  for (const mission of state.activeMissions) {
    const ticksRemaining = mission.ticksRemaining - 1;
    if (ticksRemaining > 0) {
      stillActive.push({ ...mission, ticksRemaining });
    } else {
      completed.push(mission);
    }
  }

  next = { ...next, activeMissions: stillActive };

  for (const mission of completed) {
    const outcome = calculateMissionOutcome(mission, next);

    if (outcome.success) {
      let logged = appendLog(next, {
        type: 'mission',
        label: 'Mission Complete',
        message: `${mission.label}: ${outcome.message}`,
        severity: 'cyan',
      });

      next = {
        ...logged,
        player: {
          ...logged.player,
          credits: logged.player.credits + (outcome.rewards.credits || 0),
          factionStanding: {
            ...logged.player.factionStanding,
            [mission.factionKey]: logged.player.factionStanding[mission.factionKey] + (outcome.rewards.standing || 0),
          },
        },
        resources: {
          ...logged.resources,
          titanium: {
            ...logged.resources.titanium,
            amount: Math.min(
              logged.resources.titanium.capacity,
              logged.resources.titanium.amount + (outcome.rewards.titanium || 0)
            ),
          },
          luxuryGoods: {
            ...logged.resources.luxuryGoods,
            amount: Math.min(
              logged.resources.luxuryGoods.capacity,
              logged.resources.luxuryGoods.amount + (outcome.rewards.luxuryGoods || 0)
            ),
          },
        },
        spaceport: outcome.benefit?.raidRiskReduction
          ? { ...logged.spaceport, raidRisk: Math.max(5, logged.spaceport.raidRisk - outcome.benefit.raidRiskReduction) }
          : logged.spaceport,
      };

      // Return ship to docked
      if (mission.shipId) {
        next = {
          ...next,
          dockedShips: next.dockedShips.map((s) =>
            s.id === mission.shipId ? { ...s, status: 'docked', assignedCrew: s.assignedCrew } : s
          ),
        };
      }
    } else {
      let logged = appendLog(next, {
        type: 'mission',
        label: 'Mission Failed',
        message: `${mission.label}: ${outcome.message}`,
        severity: 'amber',
      });

      next = {
        ...logged,
        player: {
          ...logged.player,
          energy: logged.player.energy - (outcome.penalties?.energyLost || 0),
          factionStanding: {
            ...logged.player.factionStanding,
            [mission.factionKey]: Math.max(0, logged.player.factionStanding[mission.factionKey] - (outcome.penalties?.standingLoss || 0)),
          },
        },
      };

      // Return ship to docked
      if (mission.shipId) {
        next = {
          ...next,
          dockedShips: next.dockedShips.map((s) =>
            s.id === mission.shipId ? { ...s, status: 'docked' } : s
          ),
        };
      }
    }
  }

  return next;
}

function processCrewUpkeep(state, tickCount) {
  // Charge crew upkeep every 6 ticks (30s)
  if (tickCount % 6 !== 0) return state;

  const crew = state.resources.crew.current;
  const upkeep = crew * CREW_UPKEEP_PER_TICK;

  if (upkeep <= 0 || state.player.credits >= upkeep) {
    return {
      ...state,
      player: {
        ...state.player,
        credits: state.player.credits - upkeep,
      },
    };
  }

  // Not enough credits - lose a crew member
  return appendLog({
    ...state,
    player: { ...state.player, credits: 0 },
    resources: {
      ...state.resources,
      crew: { ...state.resources.crew, current: Math.max(0, state.resources.crew.current - 1) },
    },
  }, {
    type: 'upkeep',
    label: 'Crew Deserted',
    message: `Unable to pay crew wages. A crew member has deserted.`,
    severity: 'amber',
  });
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

function purchaseShip(state, defKey) {
  const def = SHIP_DEFS[defKey];
  if (!def) return state;

  // Check dock capacity
  const occupiedDocks = state.dockedShips?.length || 0;
  const totalDocks = state.spaceport.docks.total;
  if (occupiedDocks >= totalDocks) {
    return state; // no dock space
  }

  const cost = def.purchaseCost;
  if (state.player.credits < cost.credits || state.resources.titanium.amount < cost.titanium) {
    return state; // can't afford
  }

  const newShip = {
    id: `ship_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    defKey,
    name: `${def.label} ${occupiedDocks + 1}`,
    status: 'docked',
    assignedCrew: [],
    lastIncomeTick: state.meta.tickCount || 0,
    totalIncome: 0,
    missionsCompleted: 0,
  };

  return appendLog({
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
    dockedShips: [...(state.dockedShips || []), newShip],
  }, {
    type: 'purchase',
    label: 'Ship Purchased',
    message: `Acquired ${def.label}. Assign crew to begin operations.`,
    severity: 'cyan',
  });
}

function assignCrewToShip(state, shipId, crewIds) {
  const ship = state.dockedShips?.find((s) => s.id === shipId);
  if (!ship) return state;

  const def = SHIP_DEFS[ship.defKey];
  const availableCrew = (state.resources.crew.current || 0) - countAssignedCrew(state);

  // Validate crew assignment
  const crewToAssign = Math.min(crewIds.length, availableCrew + (ship.assignedCrew?.length || 0));
  if (crewToAssign > def.crewRequired) {
    crewIds = crewIds.slice(0, def.crewRequired);
  }

  return {
    ...state,
    dockedShips: state.dockedShips.map((s) =>
      s.id === shipId ? { ...s, assignedCrew: crewIds.slice(0, def.crewRequired) } : s
    ),
  };
}

function countAssignedCrew(state) {
  return (state.dockedShips || []).reduce((sum, ship) => sum + (ship.assignedCrew?.length || 0), 0);
}

function hireCrew(state, amount) {
  const availableBunks = state.resources.crew.capacity - state.resources.crew.current;
  const toHire = Math.min(amount, availableBunks);
  const cost = toHire * CREW_HIRE_COST;

  if (toHire <= 0 || state.player.credits < cost) return state;

  return appendLog({
    ...state,
    player: { ...state.player, credits: state.player.credits - cost },
    resources: {
      ...state.resources,
      crew: { ...state.resources.crew, current: state.resources.crew.current + toHire },
    },
    statistics: {
      ...(state.statistics || {}),
      crewHired: (state.statistics?.crewHired || 0) + toHire,
    },
  }, {
    type: 'crew',
    label: 'Crew Hired',
    message: `Recruited ${toHire} crew member${toHire > 1 ? 's' : ''}.`,
    severity: 'cyan',
  });
}

// Black market functions
function buyBlackMarketGoods(state, goodsKey, quantity) {
  const goods = BLACK_MARKET_GOODS[goodsKey];
  if (!goods) return state;

  const price = goods.basePrice * (1 + (Math.random() - 0.5) * goods.volatility);
  const totalCost = Math.round(price * quantity);

  if (state.player.credits < totalCost) return state;

  // Roll for bust
  if (rollBustCheck(goods.risk, state.blackMarket?.heat || 0)) {
    const penalty = calculateBustPenalty(state);
    return appendLog({
      ...state,
      player: { ...state.player, credits: state.player.credits - penalty.creditsLost },
      player: {
        ...state.player,
        factionStanding: {
          ...state.player.factionStanding,
          coreWorldsNavy: Math.max(-50, state.player.factionStanding.coreWorldsNavy - penalty.standingLoss),
        },
      },
      blackMarket: { ...(state.blackMarket || {}), heat: penalty.heatReset },
    }, {
      type: 'bust',
      label: 'Navy Raid!',
      message: `Navy forces caught you in a black market deal! Fined ${penalty.creditsLost.toLocaleString()} credits.`,
      severity: 'amber',
    });
  }

  const heatGain = goods.heatGain * quantity;

  return appendLog({
    ...state,
    player: { ...state.player, credits: state.player.credits - totalCost },
    blackMarket: {
      ...(state.blackMarket || {}),
      heat: Math.min(100, (state.blackMarket?.heat || 0) + heatGain),
      contraband: {
        ...(state.blackMarket?.contraband || {}),
        [goodsKey]: {
          ...(state.blackMarket?.contraband?.[goodsKey] || {}),
          amount: (state.blackMarket?.contraband?.[goodsKey]?.amount || 0) + quantity,
        },
      },
    },
  }, {
    type: 'blackmarket',
    label: 'Black Market Purchase',
    message: `Acquired ${quantity}x ${goods.label} for ${totalCost.toLocaleString()} credits. Heat +${heatGain}.`,
    severity: 'cyan',
  });
}

function sellBlackMarketGoods(state, goodsKey, quantity) {
  const goods = BLACK_MARKET_GOODS[goodsKey];
  if (!goods) return state;

  const held = state.blackMarket?.contraband?.[goodsKey]?.amount || 0;
  const toSell = Math.min(quantity, held);
  if (toSell <= 0) return state;

  const price = goods.basePrice * (1 + (Math.random() - 0.5) * goods.volatility) * 0.9; // 10% cut
  const proceeds = Math.round(price * toSell);

  // Roll for bust (less risky when selling)
  if (rollBustCheck(goods.risk * 0.5, state.blackMarket?.heat || 0)) {
    const penalty = calculateBustPenalty(state);
    return appendLog({
      ...state,
      player: { ...state.player, credits: state.player.credits - penalty.creditsLost },
      blackMarket: { ...(state.blackMarket || {}), heat: penalty.heatReset },
    }, {
      type: 'bust',
      label: 'Navy Raid!',
      message: `Navy forces caught you in a black market deal! Fined ${penalty.creditsLost.toLocaleString()} credits.`,
      severity: 'amber',
    });
  }

  return appendLog({
    ...state,
    player: { ...state.player, credits: state.player.credits + proceeds },
    blackMarket: {
      ...(state.blackMarket || {}),
      contraband: {
        ...(state.blackMarket?.contraband || {}),
        [goodsKey]: {
          ...(state.blackMarket?.contraband?.[goodsKey] || {}),
          amount: Math.max(0, held - toSell),
        },
      },
    },
    statistics: {
      ...(state.statistics || {}),
      totalCreditsEarned: (state.statistics?.totalCreditsEarned || 0) + proceeds,
    },
  }, {
    type: 'blackmarket',
    label: 'Contraband Sold',
    message: `Sold ${toSell}x ${goods.label} for ${proceeds.toLocaleString()} credits.`,
    severity: 'cyan',
  });
}

function startMission(state, factionKey, missionKey, shipId = null) {
  const factionDefs = FACTION_MISSION_DEFS[factionKey];
  const missionDef = factionDefs?.[missionKey];
  if (!missionDef) return state;

  const req = missionDef.requirements;
  if (state.player.energy < req.energy) return state;
  if (state.resources.crew.current < (req.crew || 0)) return state;

  // If ship required, assign it
  let updatedShips = state.dockedShips;
  if (shipId) {
    const ship = state.dockedShips?.find((s) => s.id === shipId);
    if (!ship || ship.status !== 'docked') return state;
    updatedShips = state.dockedShips.map((s) =>
      s.id === shipId ? { ...s, status: 'mission' } : s
    );
  }

  const newMission = {
    id: `mission_${Date.now()}`,
    key: missionKey,
    factionKey,
    ...missionDef,
    ticksRemaining: missionDef.durationTicks,
    shipId,
    startedAt: Date.now(),
  };

  return appendLog({
    ...state,
    player: { ...state.player, energy: state.player.energy - req.energy },
    activeMissions: [...(state.activeMissions || []), newMission],
    dockedShips: updatedShips,
  }, {
    type: 'mission',
    label: 'Mission Started',
    message: `${missionDef.label} underway. ETA: ${missionDef.durationTicks * 5}s`,
    severity: 'cyan',
  });
}

export function gameReducer(state, action) {
  switch (action.type) {
    case 'PURCHASE_UPGRADE':
      return purchaseUpgrade(state, action.payload.upgradeKey);

    case 'BUY_RESOURCE':
      const buyState = buyResource(state, action.payload.resource, action.payload.amount);
      return {
        ...buyState,
        statistics: {
          ...(buyState.statistics || {}),
          tradeCount: (buyState.statistics?.tradeCount || 0) + 1,
        },
      };

    case 'SELL_RESOURCE':
      const sellState = sellResource(state, action.payload.resource, action.payload.amount);
      return {
        ...sellState,
        statistics: {
          ...(sellState.statistics || {}),
          tradeCount: (sellState.statistics?.tradeCount || 0) + 1,
        },
      };

    case 'RESOLVE_ENCOUNTER':
      return resolveEncounter(state, action.payload.choiceId);

    case 'DISMISS_ALERT':
      return dismissAlert(state);

    case 'SCOUT_TRADE_ROUTE':
      return scoutTradeRoute(state);

    case 'PURCHASE_SHIP':
      return purchaseShip(state, action.payload.defKey);

    case 'ASSIGN_CREW':
      return assignCrewToShip(state, action.payload.shipId, action.payload.crewIds);

    case 'HIRE_CREW':
      return hireCrew(state, action.payload.amount);

    case 'START_MISSION':
      return startMission(state, action.payload.factionKey, action.payload.missionKey, action.payload.shipId);

    case 'BUY_BLACK_MARKET':
      return buyBlackMarketGoods(state, action.payload.goods, action.payload.quantity);

    case 'SELL_BLACK_MARKET':
      return sellBlackMarketGoods(state, action.payload.goods, action.payload.quantity);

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
