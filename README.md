# Spaceport

A text/UI-driven spaceport management and economy game prototype (React + Vite + Tailwind, LocalStorage persistence).

## Run it

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

## What's implemented so far

- **Layout**: dark sci-fi terminal shell — sidebar nav, top stat bar (credits, power, crew, security), responsive down to mobile.
- **Spaceport Upgrades**: Solar Array, Cargo Bay, Defense Turrets — each with scaling costs and real stat bonuses applied to `gameState`.
- **Commodity Market**: Fuel, Ore, Spice with a 30-second price-tick loop, random noise, and rare Boom/Blockade/Glut events. Buy/sell into cargo from the UI.
- **Random Encounters**: background loop with a per-tick chance of auto-resolving events (pirate raids, solar flares, faction patrols) and player-choice offers (smuggler contact, derelict salvage), surfaced as toasts/modals and recorded in the Event Log.
- **Persistence**: full game state autosaves to LocalStorage (debounced) and catches up on missed ticks when you reopen the tab.

## Not yet built

Dashboard view, Ship Ledger, Faction Missions, and the docked-ship income loop are stubbed in navigation but not implemented — `App.jsx` currently shows a placeholder for any view other than Upgrades/Market.

## Project structure

See `src/components`, `src/state`, `src/hooks`, and `src/utils` — roughly: components are presentation-only, `state/gameReducer.js` is the single source of truth for game logic, `hooks/useGameState.js` wires persistence and the tick loop, and `utils/` holds pure data/math (economy, upgrades, encounters).
