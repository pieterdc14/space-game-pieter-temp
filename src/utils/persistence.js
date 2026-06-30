// src/utils/persistence.js
export function loadGame(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.player || !parsed?.resources) return null;
    return parsed;
  } catch (err) {
    console.warn('Failed to load save, starting fresh:', err);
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
