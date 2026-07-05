import React, { useState } from 'react';
import { AssetId, TradingState, Holding } from '../types';

interface PortfolioViewProps {
  state: TradingState;
  onOpenCashModal: (type: 'DEPOSIT' | 'WITHDRAW') => void;
  onTradeAsset: (assetId: AssetId, type: 'BUY' | 'SELL') => void;
}

export const PortfolioView: React.FC<PortfolioViewProps> = ({
  state,
  onOpenCashModal,
  onTradeAsset
}) => {
  const [plInterval, setPlInterval] = useState<'30D' | '90D' | '1Y'>('30D');

  // Compute total assets value dynamically
  const computedAssetsValue = (Object.values(state.holdings) as Holding[]).reduce((sum, h) => {
    const price = state.assets[h.assetId]?.price || 0;
    return sum + h.amount * price;
  }, 0);

  const totalBalance = state.cash + computedAssetsValue;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Total Balance / Net Worth Section */}
      <section className="border-b border-outline-variant/10 pb-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <h2 className="font-label-caps text-label-caps text-on-surface-variant font-bold tracking-wider">
              TOTAL NET WORTH (USD)
            </h2>
            <div className="flex items-baseline gap-3">
              <span className="text-4xl md:text-5xl font-bold text-on-surface font-sans tracking-tight">
                ${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="font-mono text-xs text-primary bg-primary/10 px-2.5 py-1 rounded-md flex items-center gap-1 font-semibold">
                <span className="material-symbols-outlined text-[14px]">arrow_upward</span>
                +12.4%
              </span>
            </div>
          </div>
          
          <div className="flex gap-3 w-full md:w-auto font-mono">
            <button 
              onClick={() => onOpenCashModal('DEPOSIT')}
              className="flex-1 md:flex-none px-6 py-3 bg-primary text-on-primary font-label-caps font-bold rounded-xl hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer text-xs"
            >
              <span className="material-symbols-outlined text-[16px] font-bold">add</span>
              DEPOSIT
            </button>
            <button 
              onClick={() => onOpenCashModal('WITHDRAW')}
              className="flex-1 md:flex-none px-6 py-3 bg-transparent border border-outline-variant text-on-surface font-label-caps font-bold rounded-xl hover:bg-surface-container-highest active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer text-xs"
            >
              <span className="material-symbols-outlined text-[16px] font-bold">upload</span>
              WITHDRAW
            </button>
          </div>
        </div>
      </section>

      {/* Performance Chart / Allocation Breakdown Bento Row */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-grid-gutter">
        
        {/* Realized Performance wavy Area Chart card */}
        <div className="md:col-span-8 glass-panel rounded-xl p-md md:p-lg flex flex-col border border-outline-variant/20 shadow-lg">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">monitoring</span>
              <h3 className="font-label-caps text-label-caps text-on-surface-variant font-bold uppercase">P/L OVERVIEW ({plInterval})</h3>
            </div>
            
            <div className="flex bg-surface-container-lowest rounded-lg p-1 border border-outline-variant/20 font-mono text-[9px] font-bold">
              {(['30D', '90D', '1Y'] as const).map(interval => (
                <button
                  key={interval}
                  onClick={() => setPlInterval(interval)}
                  className={`px-3 py-1 rounded transition-all ${
                    plInterval === interval
                      ? 'text-primary bg-primary/10 shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {interval}
                </button>
              ))}
            </div>
          </div>

          {/* Glowing area graph representation using SVG */}
          <div className="h-44 w-full relative mt-auto border-b border-outline-variant/10">
            <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 800 180">
              <defs>
                <linearGradient id="chartGradient" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#44e092" stopOpacity="0.25"></stop>
                  <stop offset="100%" stopColor="#44e092" stopOpacity="0"></stop>
                </linearGradient>
              </defs>
              {/* Shaded Area fill path */}
              <path 
                d="M0,150 Q100,130 200,90 T400,110 T600,50 T800,30 V180 H0 Z" 
                fill="url(#chartGradient)"
              />
              {/* Colored Line path */}
              <path 
                d="M0,150 Q100,130 200,90 T400,110 T600,50 T800,30" 
                fill="none" 
                stroke="#44e092" 
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Dotted threshold guidelines */}
              <line stroke="#3c4a40" strokeDasharray="4" strokeOpacity="0.4" x1="0" x2="800" y1="45" y2="45" />
              <line stroke="#3c4a40" strokeDasharray="4" strokeOpacity="0.4" x1="0" x2="800" y1="90" y2="90" />
              <line stroke="#3c4a40" strokeDasharray="4" strokeOpacity="0.4" x1="0" x2="800" y1="135" y2="135" />
            </svg>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-6 pt-4 border-t border-outline-variant/10 font-mono text-center">
            <div>
              <p className="font-label-caps text-[9px] text-on-surface-variant font-mono">REALIZED P/L</p>
              <p className="text-base font-bold text-primary mt-0.5">+$12,402.11</p>
            </div>
            <div className="border-x border-outline-variant/10">
              <p className="font-label-caps text-[9px] text-on-surface-variant font-mono">UNREALIZED P/L</p>
              <p className="text-base font-bold text-primary mt-0.5">+$3,109.84</p>
            </div>
            <div>
              <p className="font-label-caps text-[9px] text-on-surface-variant font-mono">AVG. WIN RATE</p>
              <p className="text-base font-bold text-on-surface mt-0.5">68.4%</p>
            </div>
          </div>
        </div>

        {/* Asset Allocation Breakdown card */}
        <div className="md:col-span-4 glass-panel rounded-xl p-md md:p-lg flex flex-col justify-between border border-outline-variant/20 shadow-lg">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <span className="material-symbols-outlined text-primary text-[20px]">pie_chart</span>
              <h3 className="font-label-caps text-label-caps text-on-surface-variant font-bold uppercase">Allocation</h3>
            </div>

            <div className="space-y-5 font-mono text-xs">
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center font-medium">
                  <span className="text-on-surface font-sans">Crypto</span>
                  <span className="text-on-surface-variant">65%</span>
                </div>
                <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: '65%' }} />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center font-medium">
                  <span className="text-on-surface font-sans">Fiat</span>
                  <span className="text-on-surface-variant">25%</span>
                </div>
                <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden">
                  <div className="h-full bg-tertiary-container bg-[#2962ff]" style={{ width: '25%' }} />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center font-medium">
                  <span className="text-on-surface font-sans">Others</span>
                  <span className="text-on-surface-variant">10%</span>
                </div>
                <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden">
                  <div className="h-full bg-outline-variant" style={{ width: '10%' }} />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-outline-variant/10 text-center">
            <button className="text-primary font-label-caps text-label-caps hover:underline font-bold text-[11px] uppercase tracking-wide">
              REBALANCE PORTFOLIO
            </button>
          </div>
        </div>

      </div>

      {/* Holdings Table card */}
      <div className="glass-panel rounded-xl overflow-hidden border border-outline-variant/20 shadow-lg">
        <div className="px-md py-4 border-b border-outline-variant/30 flex justify-between items-center bg-surface-container/20">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[20px]">account_balance_wallet</span>
            <h3 className="font-label-caps text-label-caps text-on-surface font-bold uppercase tracking-wide">CURRENT HOLDINGS</h3>
          </div>
          <button className="material-symbols-outlined text-on-surface-variant hover:text-on-surface transition-colors">
            search
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-mono text-xs">
            <thead className="text-on-surface-variant border-b border-outline-variant/10 font-label-caps uppercase bg-surface-container-low/20">
              <tr>
                <th className="px-md py-3.5 font-normal">ASSET</th>
                <th className="px-md py-3.5 font-normal text-right">BALANCE</th>
                <th className="px-md py-3.5 font-normal text-right">PRICE</th>
                <th className="px-md py-3.5 font-normal text-right">24H CHANGE</th>
                <th className="px-md py-3.5 font-normal text-right">TOTAL VALUE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/10 font-medium">
              {(Object.keys(state.holdings) as AssetId[]).map(assetId => {
                const holding = state.holdings[assetId];
                const asset = state.assets[assetId];
                const value = holding.amount * asset.price;
                
                return (
                  <tr 
                    key={assetId} 
                    onClick={() => onTradeAsset(assetId, 'BUY')}
                    className="hover:bg-surface-container-high/30 transition-colors group cursor-pointer"
                  >
                    <td className="px-md py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-surface-container-high overflow-hidden flex items-center justify-center border border-outline-variant/20">
                          {asset.id === 'EUR' ? (
                            <span className="material-symbols-outlined text-[18px] text-primary">euro_symbol</span>
                          ) : (
                            <img src={asset.icon} alt={asset.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          )}
                        </div>
                        <div>
                          <p className="text-on-surface font-semibold font-sans">{asset.name}</p>
                          <p className="text-[10px] text-on-surface-variant">{asset.symbol}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-md py-4 text-right text-on-surface">
                      {holding.amount.toLocaleString(undefined, { maximumFractionDigits: 4 })} {assetId}
                    </td>
                    <td className="px-md py-4 text-right text-on-surface">
                      ${asset.price.toLocaleString(undefined, { minimumFractionDigits: assetId === 'EUR' ? 4 : 2, maximumFractionDigits: assetId === 'EUR' ? 4 : 2 })}
                    </td>
                    <td className={`px-md py-4 text-right font-bold ${
                      asset.change24h >= 0 ? 'text-primary' : 'text-[#ff3b30]'
                    }`}>
                      {asset.change24h >= 0 ? '+' : ''}{asset.change24h}%
                    </td>
                    <td className="px-md py-4 text-right text-on-surface font-bold text-sm">
                      ${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
