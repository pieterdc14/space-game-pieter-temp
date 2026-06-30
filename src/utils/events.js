// src/utils/events.js

// Two flavors of encounter:
//  - "auto": resolves itself the instant it fires (a raid already happened,
//    a flare already hit). Surfaced as a toast, logged immediately.
//  - "choice": blocks on a player decision (accept/decline). Surfaced as a
//    modal; nothing is applied to state or logged until resolved.
//
// `weight` controls relative pick frequency when an encounter rolls.
// `build(state)` returns the runtime content + effect for that draw, so the
// same def can reference current state (turret level, fuel amount, etc.)
// to make the message and consequence feel reactive rather than canned.

export const ENCOUNTER_CHANCE_PER_TICK = 0.06; // ~6% per 5s tick while no encounter is active
export const CHOICE_EXPIRY_MS = 25000; // unanswered offers auto-decline after this long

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
 */
export function rollEncounterDef() {
  const entries = Object.entries(ENCOUNTER_DEFS);
  const totalWeight = entries.reduce((sum, [, def]) => sum + def.weight, 0);
  let roll = Math.random() * totalWeight;

  for (const [key, def] of entries) {
    roll -= def.weight;
    if (roll <= 0) return key;
  }
  return entries[0][0]; // fallback, should be unreachable
}
