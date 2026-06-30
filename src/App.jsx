// src/App.jsx
import React, { useState } from 'react';
import AppLayout from './components/layout/AppLayout';
import UpgradesView from './components/upgrades/UpgradesView';
import MarketView from './components/market/MarketView';
import EventModal from './components/events/EventModal';
import EventLog from './components/events/EventLog';
import InventoryView from './components/inventory/InventoryView';
import ScoutTradeRouteButton from './components/actions/ScoutTradeRouteButton';
import ShipLedgerView from './components/ships/ShipLedgerView';
import CrewPanel from './components/crew/CrewPanel';
import FactionMissionsView from './components/missions/FactionMissionsView';
import DashboardView from './components/dashboard/DashboardView';
import BlackMarketView from './components/blackmarket/BlackMarketView';
import AchievementsView from './components/achievements/AchievementsView';
import { useGameState } from './hooks/useGameState';

export default function App() {
  const { state, actions } = useGameState();
  const [activeView, setActiveView] = useState('dashboard');

  const stats = {
    credits: state.player.credits,
    energy: state.player.energy,
    maxEnergy: state.player.maxEnergy,
    powerUsed: Math.round(state.resources.energy.amount),
    powerCapacity: state.resources.energy.capacity,
    crewCount: state.resources.crew.current,
    crewCapacity: state.resources.crew.capacity,
    securityRating: 100 - state.spaceport.raidRisk,
  };

  return (
    <>
    <AppLayout stats={stats} activeView={activeView} onNavigate={setActiveView}>
      {activeView === 'dashboard' ? (
        <DashboardView gameState={state} />
      ) : activeView === 'upgrades' ? (
        <UpgradesView gameState={state} actions={actions} />
      ) : activeView === 'market' ? (
        <MarketView gameState={state} actions={actions} />
      ) : activeView === 'inventory' ? (
        <InventoryView gameState={state} actions={actions} />
      ) : activeView === 'ships' ? (
        <div className="flex flex-col gap-4">
          <ShipLedgerView gameState={state} actions={actions} />
          <CrewPanel
            crew={state.resources.crew}
            credits={state.player.credits}
            onHire={actions.hireCrew}
          />
        </div>
      ) : activeView === 'missions' ? (
        <FactionMissionsView gameState={state} actions={actions} />
      ) : activeView === 'blackmarket' ? (
        <BlackMarketView gameState={state} actions={actions} />
      ) : activeView === 'achievements' ? (
        <AchievementsView gameState={state} />
      ) : (
        <div className="text-[var(--text-dim)] text-sm">
          Active view: <span className="text-[var(--cyan)]">{activeView}</span>
        </div>
      )}

      <div className="mt-6">
        <ScoutTradeRouteButton energy={state.player.energy} onScout={actions.scoutTradeRoute} />
      </div>

      <div className="mt-4">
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
