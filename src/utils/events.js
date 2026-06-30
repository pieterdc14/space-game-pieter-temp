// src/utils/events.js

// Two flavors of encounter:
//  - "auto": resolves itself the instant it fires (a raid already happened,
//    a flare already hit). Surfaced as a toast, logged immediately.
//  - "choice": blocks on a player decision (accept/decline). Surfaced as a
//    modal; nothing is applied to state or logged until resolved.
//  - "boss": special major encounter with unique rewards/penalties
//
// `weight` controls relative pick frequency when an encounter rolls.
// `build(state)` returns the runtime content + effect for that draw, so the
// same def can reference current state (turret level, fuel amount, etc.)
// to make the message and consequence feel reactive rather than canned.

export const ENCOUNTER_CHANCE_PER_TICK = 0.06; // ~6% per 5s tick while no encounter is active
export const CHOICE_EXPIRY_MS = 25000; // unanswered offers auto-decline after this long
export const BOSS_CHANCE_MULTIPLIER = 0.15; // bosses are rarer

// Boss encounters - special events with major consequences
export const BOSS_ENCOUNTERS = {
  pirateKing: {
    label: 'Pirate King',
    glyph: '👑',
    description: 'The notorious Pirate King demands tribute... or else.',
    weight: 1,
    triggerCondition: (state) => state.spaceport.raidRisk >= 50,
    build: (state) => {
      const tribute = Math.round(state.player.credits * 0.12);
      const turretLevel = state.spaceport.upgrades.defenseTurrets.level;

      return {
        message: `The Pirate King's flagship appears in-system. "Pay ${tribute.toLocaleString()} credits tribute, or we take it by force."`,
        severity: 'amber',
        choices: [
          {
            id: 'pay',
            label: `Pay tribute (-${tribute.toLocaleString()} cr, avoid conflict)`,
            resultMessage: 'You paid the tribute. The Pirate King leaves peacefully, but your reputation suffers.',
            apply: (s) => ({
              ...s,
              player: {
                ...s.player,
                credits: s.player.credits - tribute,
                factionStanding: {
                  ...s.player.factionStanding,
                  coreWorldsNavy: s.player.factionStanding.coreWorldsNavy - 5,
                  outerRimSyndicate: s.player.factionStanding.outerRimSyndicate + 3,
                },
              },
            }),
          },
          {
            id: 'fight',
            label: `Defend station (turrets Lv.${turretLevel} + naval support)`,
            resultMessage: turretLevel >= 5
              ? 'Your defenses overwhelmed the Pirate King! Incredible victory — reputation soars!'
              : turretLevel >= 3
                ? 'A hard-fought battle. The Pirate King flees, but damage was sustained.'
                : 'Outmatched. Heavy losses, but you survived.',
            apply: (s) => {
              const success = turretLevel >= 5 ? 0.85 : turretLevel >= 3 ? 0.55 : 0.25;
              if (Math.random() < success) {
                const reward = 8000 + Math.round(Math.random() * 4000);
                return {
                  ...s,
                  player: {
                    ...s.player,
                    credits: s.player.credits + reward,
                    factionStanding: {
                      ...s.player.factionStanding,
                      coreWorldsNavy: s.player.factionStanding.coreWorldsNavy + 15,
                      outerRimSyndicate: s.player.factionStanding.outerRimSyndicate - 20,
                    },
                  },
                  spaceport: { ...s.spaceport, raidRisk: Math.max(5, s.spaceport.raidRisk - 20) },
                };
              }
              // Failed defense
              const losses = Math.round(s.resources.fuel.amount * 0.3);
              return {
                ...s,
                resources: {
                  ...s.resources,
                  fuel: { ...s.resources.fuel, amount: s.resources.fuel.amount - losses },
                },
                spaceport: { ...s.spaceport, raidRisk: Math.min(95, s.spaceport.raidRisk + 15) },
              };
            },
          },
          {
            id: 'bribe',
            label: 'Offer alliance (+Rep with Syndicate, risk betrayal)',
            resultMessage: Math.random() < 0.4
              ? 'The Pirate King accepts your gesture. A powerful ally... for now.'
              : 'Double-cross! They took your offer and attacked anyway.',
            apply: (s) => {
              const betrayed = Math.random() < 0.4;
              if (!betrayed) {
                return {
                  ...s,
                  player: {
                    ...s.player,
                    factionStanding: {
                      ...s.player.factionStanding,
                      outerRimSyndicate: s.player.factionStanding.outerRimSyndicate + 25,
                      coreWorldsNavy: s.player.factionStanding.coreWorldsNavy - 10,
                    },
                  },
                  spaceport: { ...s.spaceport, raidRisk: Math.max(5, s.spaceport.raidRisk - 30) },
                };
              }
              const losses = Math.round(s.player.credits * 0.1);
              return {
                ...s,
                player: { ...s.player, credits: s.player.credits - losses },
                spaceport: { ...s.spaceport, raidRisk: Math.min(95, s.spaceport.raidRisk + 10) },
              };
            },
          },
        ],
      };
    },
  },

  alienVessel: {
    label: 'Alien Vessel',
    glyph: '👽',
    description: 'An unknown ship appears. Friend or foe?',
    weight: 0.5,
    triggerCondition: (state) => state.meta.tickCount > 36, // only after 3 minutes
    build: (state) => ({
      message: 'An alien vessel drops out of hyperspace, its hull shimmering with unknown technology. It hails you in static-laced signals.',
      severity: 'cyan',
      choices: [
        {
          id: 'welcome',
          label: 'Open communications (risk: unknown)',
          resultMessage: Math.random() < 0.6
            ? 'Contact successful! They share valuable tech research.'
            : 'The signal was a trap. Systems scrambled, energy drained.',
          apply: (s) => {
            const success = Math.random() < 0.6;
            if (success) {
              return {
                ...s,
                player: {
                  ...s.player,
                  credits: s.player.credits + 2000,
                  factionStanding: {
                    ...s.player.factionStanding,
                    freeTradersGuild: s.player.factionStanding.freeTradersGuild + 10,
                  },
                },
              };
            }
            return {
              ...s,
              resources: {
                ...s.resources,
                energy: { ...s.resources.energy, amount: Math.round(s.resources.energy.amount * 0.5) },
              },
            };
          },
        },
        {
          id: 'defend',
          label: 'Raise shields and prepare defenses',
          resultMessage: 'You took no chances. The vessel departs without incident.',
          apply: (s) => ({ ...s }),
        },
        {
          id: 'attack',
          label: 'Open fire (high risk, high reward)',
          resultMessage: Math.random() < 0.35
            ? 'Incredible! The alien vessel was destroyed. Salvage recovered!'
            : 'Your weapons bounce off. Retaliation is devastating.',
          apply: (s) => {
            const success = Math.random() < 0.35;
            if (success) {
              return {
                ...s,
                player: { ...s.player, credits: s.player.credits + 10000 },
                resources: {
                  ...s.resources,
                  titanium: { ...s.resources.titanium, amount: Math.min(s.resources.titanium.capacity, s.resources.titanium.amount + 200) },
                },
              };
            }
            return {
              ...s,
              resources: {
                ...s.resources,
                fuel: { ...s.resources.fuel, amount: Math.round(s.resources.fuel.amount * 0.3) },
              },
            };
          },
        },
      ],
    }),
  },
};

export const ENCOUNTER_DEFS = {
  pirateRaid: {
    type: 'auto',
    weight: 3,
    label: 'Pirate Raid',
    build: (state) => {
      const turretLevel = state.spaceport.upgrades.defenseTurrets.level;
      const repelled = turretLevel >= 2;

      if (repelled) {
        return {
          message: `Pirate raiders probed the perimeter but were repelled by Defense Turrets (Lv.${turretLevel}).`,
          severity: 'cyan',
          apply: (s) => s, // no resource loss
        };
      }

      const stolenFuel = Math.round(state.resources.fuel.amount * 0.1);
      return {
        message: `Pirates raided the dock and stole ${stolenFuel} fuel. Defense Turrets below Lv.2 — raid succeeded.`,
        severity: 'amber',
        apply: (s) => ({
          ...s,
          resources: {
            ...s.resources,
            fuel: { ...s.resources.fuel, amount: Math.max(0, s.resources.fuel.amount - stolenFuel) },
          },
        }),
      };
    },
  },

  solarFlare: {
    type: 'auto',
    weight: 2,
    label: 'Solar Flare',
    build: (state) => {
      const energyLoss = Math.round(state.resources.energy.amount * 0.15);
      return {
        message: `A solar flare surged through the grid, draining ${energyLoss} energy.`,
        severity: 'amber',
        apply: (s) => ({
          ...s,
          resources: {
            ...s.resources,
            energy: { ...s.resources.energy, amount: Math.max(0, s.resources.energy.amount - energyLoss) },
          },
        }),
      };
    },
  },

  factionPatrol: {
    type: 'auto',
    weight: 2,
    label: 'Patrol Sighting',
    build: () => {
      const gain = Math.round(2 + Math.random() * 4);
      return {
        message: `A Core Worlds Navy patrol passed peacefully through your sector. Standing +${gain}.`,
        severity: 'cyan',
        apply: (s) => ({
          ...s,
          player: {
            ...s.player,
            factionStanding: {
              ...s.player.factionStanding,
              coreWorldsNavy: s.player.factionStanding.coreWorldsNavy + gain,
            },
          },
        }),
      };
    },
  },

  smugglerOffer: {
    type: 'choice',
    weight: 2,
    label: 'Smuggler Contact',
    build: () => ({
      message: 'A smuggler hails you on an unlisted frequency: "5,000 credits, no questions, for a quiet dock tonight."',
      choices: [
        {
          id: 'accept',
          label: 'Accept (+5,000 cr, raid risk +10% for 1 cycle)',
          resultMessage: 'You let the smuggler dock. 5,000 credits transferred. Outer Rim Syndicate standing improved — but the extra traffic raised your raid risk.',
          apply: (s) => ({
            ...s,
            player: {
              ...s.player,
              credits: s.player.credits + 5000,
              factionStanding: {
                ...s.player.factionStanding,
                outerRimSyndicate: s.player.factionStanding.outerRimSyndicate + 5,
              },
            },
            spaceport: { ...s.spaceport, raidRisk: Math.min(s.spaceport.raidRisk + 10, 95) },
          }),
        },
        {
          id: 'decline',
          label: 'Decline',
          resultMessage: 'You turned the smuggler away. No harm, no gain.',
          apply: (s) => s,
        },
      ],
    }),
  },

  derelictSalvage: {
    type: 'choice',
    weight: 1,
    label: 'Derelict Sighting',
    build: () => {
      const titaniumFound = Math.round(40 + Math.random() * 60);
      return {
        message: `Sensors pick up a derelict hull drifting nearby. Salvage crews estimate ~${titaniumFound} titanium aboard, but towing it in risks hull damage.`,
        choices: [
          {
            id: 'salvage',
            label: `Send salvage team (+${titaniumFound} titanium, small risk)`,
            resultMessage: Math.random() < 0.25
              ? 'The derelict\'s hull buckled mid-tow — salvage lost, no resources recovered.'
              : `Salvage successful: ${titaniumFound} titanium recovered.`,
            apply: (s) => {
              const success = Math.random() < 0.75;
              if (!success) return s;
              return {
                ...s,
                resources: {
                  ...s.resources,
                  titanium: {
                    ...s.resources.titanium,
                    amount: Math.min(
                      s.resources.titanium.capacity,
                      s.resources.titanium.amount + titaniumFound
                    ),
                  },
                },
              };
            },
          },
          {
            id: 'ignore',
            label: 'Ignore it',
            resultMessage: 'You let the derelict drift on. Not worth the risk.',
            apply: (s) => s,
          },
        ],
      };
    },
  },
};

/**
 * Picks one encounter definition using weighted random selection.
 * Returns encounter key and whether it's a boss encounter.
 */
export function rollEncounterDef(state) {
  // Check for boss encounters first (rare)
  for (const [key, boss] of Object.entries(BOSS_ENCOUNTERS)) {
    if (boss.triggerCondition(state) && Math.random() < BOSS_CHANCE_MULTIPLIER * boss.weight) {
      return { key, isBoss: true };
    }
  }

  // Regular encounters
  const entries = Object.entries(ENCOUNTER_DEFS);
  const totalWeight = entries.reduce((sum, [, def]) => sum + def.weight, 0);
  let roll = Math.random() * totalWeight;

  for (const [key, def] of entries) {
    roll -= def.weight;
    if (roll <= 0) return { key, isBoss: false };
  }
  return { key: entries[0][0], isBoss: false };
}
