// src/hooks/useGameState.js
import { useReducer, useEffect, useRef, useCallback } from 'react';
import { gameReducer } from '../state/gameReducer';
import { initialState } from '../state/initialState';
import { loadGame, saveGame } from '../utils/persistence';
import { TICK_INTERVAL_MS, SAVE_DEBOUNCE_MS } from '../utils/constants';

const STORAGE_KEY = 'spaceport_save_v1';

export function useGameState() {
  const [state, dispatch] = useReducer(
    gameReducer,
    undefined,
    () => loadGame(STORAGE_KEY) || initialState
  );

  const saveTimeoutRef = useRef(null);
  const tickIntervalRef = useRef(null);

  // --- Persistence: debounced save on every state change ---
  useEffect(() => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      saveGame(STORAGE_KEY, state);
    }, SAVE_DEBOUNCE_MS);

    return () => clearTimeout(saveTimeoutRef.current);
  }, [state]);

  // --- Game loop: ticks forward at a fixed interval ---
  useEffect(() => {
    tickIntervalRef.current = setInterval(() => {
      dispatch({ type: 'TICK', payload: { now: Date.now() } });
    }, state.settings?.tickIntervalMs || TICK_INTERVAL_MS);

    return () => clearInterval(tickIntervalRef.current);
  }, [state.settings?.tickIntervalMs]);

  // --- Catch-up tick on load (handles time elapsed while tab was closed) ---
  useEffect(() => {
    const now = Date.now();
    const elapsed = now - (state.meta?.lastTick || now);
    const interval = state.settings?.tickIntervalMs || TICK_INTERVAL_MS;
    const missedTicks = Math.floor(elapsed / interval);

    if (missedTicks > 0) {
      dispatch({
        type: 'CATCH_UP',
        payload: { ticks: Math.min(missedTicks, 200), now } // cap to avoid runaway loops
      });
    }
    // run once on mount only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Public actions exposed to components ---
  const buyResource = useCallback((resource, amount) => {
    dispatch({ type: 'BUY_RESOURCE', payload: { resource, amount } });
  }, []);

  const sellResource = useCallback((resource, amount) => {
    dispatch({ type: 'SELL_RESOURCE', payload: { resource, amount } });
  }, []);

  const purchaseUpgrade = useCallback((upgradeKey) => {
    dispatch({ type: 'PURCHASE_UPGRADE', payload: { upgradeKey } });
  }, []);

  const dockShip = useCallback((ship) => {
    dispatch({ type: 'DOCK_SHIP', payload: { ship } });
  }, []);

  const resolveEncounter = useCallback((choiceId) => {
    dispatch({ type: 'RESOLVE_ENCOUNTER', payload: { choiceId } });
  }, []);

  const scoutTradeRoute = useCallback(() => {
    dispatch({ type: 'SCOUT_TRADE_ROUTE' });
  }, []);

  const dismissAlert = useCallback(() => {
    dispatch({ type: 'DISMISS_ALERT' });
  }, []);

  const purchaseShip = useCallback((defKey) => {
    dispatch({ type: 'PURCHASE_SHIP', payload: { defKey } });
  }, []);

  const assignCrew = useCallback((shipId, crewIds) => {
    dispatch({ type: 'ASSIGN_CREW', payload: { shipId, crewIds } });
  }, []);

  const hireCrew = useCallback((amount) => {
    dispatch({ type: 'HIRE_CREW', payload: { amount } });
  }, []);

  const startMission = useCallback((factionKey, missionKey, shipId = null) => {
    dispatch({ type: 'START_MISSION', payload: { factionKey, missionKey, shipId } });
  }, []);

  const buyBlackMarketGoods = useCallback((goods, quantity) => {
    dispatch({ type: 'BUY_BLACK_MARKET', payload: { goods, quantity } });
  }, []);

  const sellBlackMarketGoods = useCallback((goods, quantity) => {
    dispatch({ type: 'SELL_BLACK_MARKET', payload: { goods, quantity } });
  }, []);

  const resetGame = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    dispatch({ type: 'RESET', payload: { initialState } });
  }, []);

  return {
    state,
    dispatch, // exposed for edge cases, but prefer the actions below
    actions: {
      buyResource,
      sellResource,
      purchaseUpgrade,
      dockShip,
      purchaseShip,
      assignCrew,
      hireCrew,
      startMission,
      buyBlackMarketGoods,
      sellBlackMarketGoods,
      resolveEncounter,
      scoutTradeRoute,
      dismissAlert,
      resetGame
    }
  };
}
