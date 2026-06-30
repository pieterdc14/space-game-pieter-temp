// src/App.jsx
import React, { useState } from 'react';
import AppLayout from './components/layout/AppLayout';
import UpgradesView from './components/upgrades/UpgradesView';
import MarketView from './components/market/MarketView';
import EventModal from './components/events/EventModal';
import EventLog from './components/events/EventLog';
import { useGameState } from './hooks/useGameState';

export default function App() {
  const { state, actions } = useGameState();
  const [activeView, setActiveView] = useState('dashboard');

  const stats = {
    credits: state.player.credits,
    powerUsed: Math.round(state.resources.energy.amount),
    powerCapacity: state.resources.energy.capacity,
    crewCount: state.resources.crew.current,
    crewCapacity: state.resources.crew.capacity,
    securityRating: 100 - state.spaceport.raidRisk,
  };

  return (
    <>
    <AppLayout stats={stats} activeView={activeView} onNavigate={setActiveView}>
      {activeView === 'upgrades' ? (
        <UpgradesView gameState={state} actions={actions} />
      ) : activeView === 'market' ? (
        <MarketView gameState={state} actions={actions} />
      ) : (
        <div className="text-[var(--text-dim)] text-sm">
          Active view: <span className="text-[var(--cyan)]">{activeView}</span>
        </div>
      )}

      <div className="mt-6">
        <EventLog entries={state.eventLog} />
      </div>
    </AppLayout>

    <EventModal
      encounter={state.activeEncounter}
      onResolve={actions.resolveEncounter}
      onDismiss={actions.dismissAlert}
    />
    </>
  );
}
