// src/utils/persistence.js
import { initialState } from '../state/initialState';

export function loadGame(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    // Validate that the saved state has the expected structure
    if (!parsed?.player || !parsed?.resources || !parsed?.spaceport) {
      console.warn('Invalid save state structure, starting fresh');
      localStorage.removeItem(key);
      return null;
    }
    // Ensure arrays exist (for backward compatibility)
    if (!parsed.dockedShips) parsed.dockedShips = [];
    if (!parsed.activeMissions) parsed.activeMissions = [];
    if (!parsed.specializedCrew) parsed.specializedCrew = [];
    if (!parsed.eventLog) parsed.eventLog = [];

    // Ensure new objects exist (for backward compatibility)
    if (!parsed.blackMarket) {
      parsed.blackMarket = initialState.blackMarket;
    } else {
      // Ensure all contraband types exist
      if (!parsed.blackMarket.contraband) parsed.blackMarket.contraband = initialState.blackMarket.contraband;
    }

    if (!parsed.achievements) parsed.achievements = {};
    if (!parsed.statistics) parsed.statistics = initialState.statistics;

    return parsed;
  } catch (err) {
    console.warn('Failed to load save, starting fresh:', err);
    localStorage.removeItem(key);
    return null;
  }
}

export function saveGame(key, state) {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch (err) {
    console.warn('Failed to save game (storage full or blocked):', err);
  }
}
