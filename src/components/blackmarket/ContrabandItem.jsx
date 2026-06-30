// src/components/blackmarket/ContrabandItem.jsx
import React, { useState } from 'react';

export default function ContrabandItem({ goodsKey, goods, held, credits, heat, onBuy, onSell }) {
  const [qty, setQty] = useState(5);
  const price = Math.round(goods.basePrice * (1 + (Math.random() - 0.5) * goods.volatility));
  const totalCost = price * qty;
  const proceeds = Math.round(price * qty * 0.9);
  const canBuy = credits >= totalCost;
  const canSell = held >= qty;

  return (
    <div className="bg-[var(--panel)] border border-[var(--hairline)] rounded-sm p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-lg text-[var(--amber)] text-glow-amber">{goods.glyph}</span>
          <div>
            <h3 className="font-display uppercase tracking-wide text-sm font-semibold text-[#c9e8ee]">
              {goods.label}
            </h3>
            <span className="text-[10px] text-[var(--text-dim)] uppercase tracking-wider">
              Held: {held}
            </span>
          </div>
        </div>
        <span className="text-sm text-[var(--amber)] text-glow-amber">{price.toLocaleString()} cr</span>
      </div>

      <p className="text-xs text-[var(--text-dim)] leading-relaxed">{goods.description}</p>

      <div className="text-xs space-y-1 text-[var(--text-dim)]">
        <div>Risk: <span className="text-[var(--amber)]">{Math.round(goods.risk * 100)}%</span></div>
        <div>Heat gain: <span className="text-[var(--amber)]">+{goods.heatGain * qty}</span></div>
      </div>

      {/* Quantity controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setQty(Math.max(1, qty - 5))}
          className="px-2 py-1 text-xs border border-[var(--hairline)] rounded-sm text-[var(--text-dim)] hover:text-[var(--amber)]"
        >
          −5
        </button>
        <input
          type="number"
          value={qty}
          onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))}
          className="w-full bg-[var(--panel-raised)] border border-[var(--hairline)] rounded-sm px-2 py-1 text-center text-sm text-[#c9e8ee]"
        />
        <button
          onClick={() => setQty(qty + 5)}
          className="px-2 py-1 text-xs border border-[var(--hairline)] rounded-sm text-[var(--text-dim)] hover:text-[var(--amber)]"
        >
          +5
        </button>
      </div>

      {/* Actions */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => onBuy(goodsKey, qty)}
          disabled={!canBuy}
          className={`
            py-1.5 rounded-sm text-xs uppercase tracking-wider font-medium transition-colors
            ${canBuy
              ? 'bg-[var(--amber)]/10 border border-[var(--amber)] text-[var(--amber)] text-glow-amber hover:bg-[var(--amber)]/20'
              : 'bg-[var(--panel-raised)] border border-[var(--hairline)] text-[var(--text-dim)] cursor-not-allowed'}
          `}
        >
          Buy {totalCost.toLocaleString()} cr
        </button>
        <button
          onClick={() => onSell(goodsKey, qty)}
          disabled={!canSell}
          className={`
            py-1.5 rounded-sm text-xs uppercase tracking-wider font-medium transition-colors
            ${canSell
              ? 'bg-[var(--cyan)]/10 border border-[var(--cyan)] text-[var(--cyan)] text-glow-cyan hover:bg-[var(--cyan)]/20'
              : 'bg-[var(--panel-raised)] border border-[var(--hairline)] text-[var(--text-dim)] cursor-not-allowed'}
          `}
        >
          Sell {proceeds.toLocaleString()} cr
        </button>
      </div>
    </div>
  );
}
