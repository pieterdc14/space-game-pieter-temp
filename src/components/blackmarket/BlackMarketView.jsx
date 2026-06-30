// src/components/blackmarket/BlackMarketView.jsx
import React from 'react';
import ContrabandItem from './ContrabandItem';
import HeatIndicator from './HeatIndicator';
import { BLACK_MARKET_GOODS } from '../../utils/blackMarket';

export default function BlackMarketView({ gameState, actions }) {
  const { player, blackMarket } = gameState;
  const heat = blackMarket?.heat || 0;
  const contraband = blackMarket?.contraband || {};
  const specialDeal = blackMarket?.specialDeal;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h2 className="font-display uppercase tracking-[0.15em] text-[var(--amber)] text-glow-amber text-lg font-semibold">
            Black Market
          </h2>
          <p className="text-xs text-[var(--text-dim)] mt-1">
            High-risk, high-reward. Navy patrols watching. Current heat:{' '}
            <span className={heat > 60 ? 'text-[var(--amber)]' : 'text-[var(--cyan)]'}>
              {Math.round(heat)}%
            </span>
          </p>
        </div>
      </div>

      {/* Heat indicator */}
      <HeatIndicator heat={heat} />

      {specialDeal && (
        <div className="bg-[var(--panel)] border border-[var(--amber)] rounded-sm p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase tracking-wider text-[var(--amber)] text-glow-amber">
              Special Deal Available
            </span>
            <span className="text-[10px] text-[var(--text-dim)]">Limited Time</span>
          </div>
          <p className="text-sm text-[#c9e8ee]">{specialDeal.description}</p>
          <div className="mt-2 text-xs text-[var(--text-dim)]">
            Risk: <span className="text-[var(--amber)]">{Math.round(specialDeal.risk * 100)}%</span>
          </div>
        </div>
      )}

      {/* Contraband items */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {Object.entries(BLACK_MARKET_GOODS).map(([key, goods]) => (
          <ContrabandItem
            key={key}
            goodsKey={key}
            goods={goods}
            held={contraband[key]?.amount || 0}
            credits={player.credits}
            heat={heat}
            onBuy={actions.buyBlackMarketGoods}
            onSell={actions.sellBlackMarketGoods}
          />
        ))}
      </div>

      {/* Warning */}
      <div className="bg-[var(--panel)] border border-[var(--hairline)] rounded-sm p-4 text-xs text-[var(--text-dim)]">
        <span className="text-[var(--amber)]">Warning:</span> Black market transactions increase your heat level.
        High heat attracts Navy raids. Heat decays slowly over time.
      </div>
    </div>
  );
}
