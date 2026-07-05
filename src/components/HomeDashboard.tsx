import React, { useEffect, useState } from 'react';
import { AssetId, AssetInfo, TradingState, Holding } from '../types';

interface HomeDashboardProps {
  state: TradingState;
  onTradeAsset: (assetId: AssetId, type: 'BUY' | 'SELL') => void;
  onNavigate: (tab: 'home' | 'markets' | 'signals' | 'portfolio') => void;
  onRevealAllSignals: () => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  state,
  onTradeAsset,
  onNavigate,
  onRevealAllSignals
}) => {
  const [tickerIndex, setTickerIndex] = useState(0);
  const [glowingAssets, setGlowingAssets] = useState<Record<string, 'up' | 'down' | null>>({});

  const assetsList = Object.values(state.assets) as AssetInfo[];

  // Compute total assets value based on current asset prices
  const computedAssetsValue = (Object.values(state.holdings) as Holding[]).reduce((sum, h) => {
    const price = state.assets[h.assetId]?.price || 0;
    return sum + h.amount * price;
  }, 0);

  const totalBalance = state.cash + computedAssetsValue;

  // Simulate price glows
  useEffect(() => {
    const interval = setInterval(() => {
      const keys = Object.keys(state.assets) as AssetId[];
      const randomKey = keys[Math.floor(Math.random() * keys.length)];
      const direction = Math.random() > 0.5 ? 'up' : 'down';
      
      setGlowingAssets(prev => ({ ...prev, [randomKey]: direction }));
      setTimeout(() => {
        setGlowingAssets(prev => ({ ...prev, [randomKey]: null }));
      }, 600);
    }, 4000);

    return () => clearInterval(interval);
  }, [state.assets]);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Hot Assets scrolling ticker */}
      <section className="relative">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-label-caps text-label-caps text-on-surface-variant tracking-wider uppercase">Hot Assets</h2>
          <div className="flex gap-2">
            <button 
              onClick={() => setTickerIndex(prev => Math.max(0, prev - 1))}
              disabled={tickerIndex === 0}
              className="material-symbols-outlined text-on-surface-variant hover:text-primary cursor-pointer text-[20px] disabled:opacity-40 disabled:hover:text-on-surface-variant p-1 hover:bg-surface-container-highest rounded-full transition-all"
            >
              chevron_left
            </button>
            <button 
              onClick={() => setTickerIndex(prev => Math.min(assetsList.length - 2, prev + 1))}
              disabled={tickerIndex >= assetsList.length - 2}
              className="material-symbols-outlined text-on-surface-variant hover:text-primary cursor-pointer text-[20px] disabled:opacity-40 disabled:hover:text-on-surface-variant p-1 hover:bg-surface-container-highest rounded-full transition-all"
            >
              chevron_right
            </button>
          </div>
        </div>
        
        {/* Scrollable Container */}
        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 scroll-smooth">
          {assetsList.map((asset, idx) => {
            const isGlowing = glowingAssets[asset.id];
            const glowClass = isGlowing === 'up' 
              ? 'bg-primary/10 border-primary/40' 
              : isGlowing === 'down' 
              ? 'bg-[#ff3b30]/10 border-[#ff3b30]/40' 
              : '';
              
            return (
              <div 
                key={asset.id}
                onClick={() => onNavigate('markets')}
                className={`flex-none w-48 glass-panel p-md rounded-xl hover:bg-surface-container-high transition-all cursor-pointer duration-500 transform ${
                  idx < tickerIndex || idx > tickerIndex + 2 ? 'md:opacity-40' : 'opacity-100'
                } ${glowClass}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex flex-col">
                    <span className="font-label-caps text-label-caps text-primary">{asset.symbol}</span>
                    <span className="text-on-surface font-semibold font-mono tracking-tight text-[15px]">
                      ${asset.price.toLocaleString(undefined, { minimumFractionDigits: asset.id === 'EUR' ? 4 : 2 })}
                    </span>
                  </div>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-label-caps ${
                    asset.change24h >= 0 
                      ? 'bg-primary/10 text-primary' 
                      : 'bg-[#ff3b30]/10 text-[#ff3b30]'
                  }`}>
                    {asset.change24h >= 0 ? '+' : ''}{asset.change24h}%
                  </span>
                </div>
                <svg className="w-full h-8" viewBox="0 0 100 30" preserveAspectRatio="none">
                  <path 
                    d={`M0 ${30 - asset.sparkline[0] / 3000} ${asset.sparkline.map((val, sIdx) => `L${(sIdx / (asset.sparkline.length - 1)) * 100} ${30 - (val / (asset.id === 'BTC' ? 3000 : asset.id === 'ETH' ? 160 : asset.id === 'SOL' ? 7 : 0.05)) % 25}`).join(' ')}`}
                    fill="none" 
                    stroke={asset.change24h >= 0 ? '#44e092' : '#ff3b30'} 
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            );
          })}
        </div>
      </section>

      {/* Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-grid-gutter">
        
        {/* Left Column: Market Overview & Terminal */}
        <div className="lg:col-span-8 space-y-grid-gutter">
          
          {/* Market Overview */}
          <div className="glass-panel rounded-xl overflow-hidden border border-outline-variant/20 shadow-lg">
            <div className="px-md py-sm border-b border-outline-variant/30 flex justify-between items-center bg-surface-container/30">
              <h2 className="font-label-caps text-label-caps text-on-surface tracking-wider uppercase">Market Overview</h2>
              <div className="flex gap-4">
                <span className="font-label-caps text-[10px] text-primary bg-primary/5 px-2 py-0.5 rounded border border-primary/20 flex items-center gap-1">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
                  LIVE
                </span>
                <span className="material-symbols-outlined text-[18px] text-on-surface-variant cursor-pointer hover:text-primary transition-colors">
                  filter_list
                </span>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="text-on-surface-variant border-b border-outline-variant/10 text-[11px] font-label-caps uppercase bg-surface-container-low/20">
                  <tr>
                    <th className="px-md py-3 font-normal">Asset</th>
                    <th className="px-md py-3 font-normal text-right">Price</th>
                    <th className="px-md py-3 font-normal text-right">24h Change</th>
                    <th className="px-md py-3 font-normal text-right hidden md:table-cell">Market Cap</th>
                    <th className="px-md py-3 font-normal text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/10 font-mono text-sm">
                  {assetsList.map(asset => (
                    <tr key={asset.id} className="hover:bg-surface-container-high/40 transition-colors group">
                      <td className="px-md py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-surface-container-high overflow-hidden flex items-center justify-center">
                            {asset.id === 'EUR' ? (
                              <span className="material-symbols-outlined text-[18px] text-primary">euro_symbol</span>
                            ) : (
                              <img src={asset.icon} alt={asset.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            )}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-on-surface font-semibold font-sans">{asset.name}</span>
                            <span className="text-on-surface-variant text-[11px] font-mono">{asset.symbol}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-md py-4 text-right font-semibold">
                        ${asset.price.toLocaleString(undefined, { minimumFractionDigits: asset.id === 'EUR' ? 4 : 2 })}
                      </td>
                      <td className={`px-md py-4 text-right font-medium ${
                        asset.change24h >= 0 ? 'text-primary' : 'text-[#ff3b30]'
                      }`}>
                        {asset.change24h >= 0 ? '+' : ''}{asset.change24h}%
                      </td>
                      <td className="px-md py-4 text-right text-on-surface-variant hidden md:table-cell font-mono">
                        {asset.marketCap}
                      </td>
                      <td className="px-md py-4 text-right">
                        <button 
                          onClick={() => onTradeAsset(asset.id, 'BUY')}
                          className="font-label-caps text-on-primary bg-primary px-3 py-1.5 rounded text-[11px] font-bold hover:brightness-110 active:scale-95 transition-all shadow-sm"
                        >
                          TRADE
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-md py-3 border-t border-outline-variant/30 text-center bg-surface-container/10">
              <button 
                onClick={() => onNavigate('markets')}
                className="font-label-caps text-primary text-[12px] font-bold hover:underline"
              >
                VIEW ALL ASSETS
              </button>
            </div>
          </div>

          {/* Technical Terminal Preview Card */}
          <div 
            onClick={() => onNavigate('markets')}
            className="glass-panel rounded-xl h-64 relative overflow-hidden group cursor-pointer border border-outline-variant/20 shadow-lg hover:border-primary/30 transition-all duration-300"
          >
            <div className="absolute top-4 left-4 z-10">
              <h3 className="font-label-caps text-label-caps text-primary">BTC/USD LIVE TERMINAL</h3>
              <p className="text-[10px] text-on-surface-variant mt-1">VOL: 2.4B (24H)</p>
            </div>
            
            {/* Mock Candlestick Chart Visualization */}
            <div className="absolute inset-0 pt-16 pb-8 px-4 flex items-end gap-3 opacity-80 group-hover:opacity-100 transition-opacity">
              {[50, 75, 45, 60, 80, 55, 90, 70, 85, 65, 75, 95].map((h, i) => (
                <div key={i} className="flex-grow flex flex-col items-center justify-end h-full">
                  <div className={`w-[1px] h-${h > 60 ? '16' : '10'} bg-outline-variant/60`}></div>
                  <div className={`w-3 rounded-sm ${i % 3 === 0 ? 'bg-[#ff3b30] h-10' : 'bg-primary h-14'}`} style={{ height: `${h}%` }}></div>
                  <div className={`w-[1px] h-${h > 60 ? '12' : '8'} bg-outline-variant/60`}></div>
                </div>
              ))}
              {/* Overlay dashed horizontal lines */}
              <div className="absolute w-full border-t border-dashed border-primary/20 top-1/2 left-0 z-0"></div>
              <div className="absolute w-full border-t border-dashed border-primary/10 top-1/3 left-0 z-0"></div>
              <div className="absolute w-full border-t border-dashed border-primary/10 top-2/3 left-0 z-0"></div>
            </div>

            <div className="absolute bottom-4 right-4 flex gap-2 z-10">
              <div className="bg-surface-container-highest/80 backdrop-blur-md px-2 py-1 rounded text-[10px] font-label-caps border border-outline-variant/30 text-on-surface-variant">1M</div>
              <div className="bg-primary/20 backdrop-blur-md px-2 py-1 rounded text-[10px] font-label-caps border border-primary/40 text-primary">5M</div>
              <div className="bg-surface-container-highest/80 backdrop-blur-md px-2 py-1 rounded text-[10px] font-label-caps border border-outline-variant/30 text-on-surface-variant">15M</div>
              <div className="bg-surface-container-highest/80 backdrop-blur-md px-2 py-1 rounded text-[10px] font-label-caps border border-outline-variant/30 text-on-surface-variant">1H</div>
            </div>
          </div>
        </div>

        {/* Right Column: AI Signals, Portfolio, & Recent Activities */}
        <aside className="lg:col-span-4 space-y-grid-gutter">
          
          {/* AI Insights Summary */}
          <div className="glass-panel rounded-xl p-md border-primary/20 bg-gradient-to-br from-surface-container to-surface-container-low relative overflow-hidden shadow-lg border border-outline-variant/10">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/5 rounded-full blur-2xl"></div>
            <div className="flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined text-primary text-[22px] material-symbols-fill">
                psychology_alt
              </span>
              <h3 className="font-label-caps text-label-caps text-on-surface uppercase tracking-wide">AI Signals</h3>
            </div>
            
            <div className="space-y-4">
              <div className="p-sm bg-primary/10 border border-primary/20 rounded-lg">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-label-caps text-[11px] text-primary font-bold">BULLISH TREND</span>
                  <span className="text-[10px] text-on-surface-variant font-mono">92% Confidence</span>
                </div>
                <p className="text-xs text-on-surface font-sans leading-relaxed">
                  Solana (SOL) showing massive accumulation on the 4H timeframe. RSI divergence suggests imminent breakout.
                </p>
              </div>

              <div className="space-y-3 font-mono text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-on-surface-variant">Signal Strength</span>
                  <div className="w-32 h-1 bg-surface-container-highest rounded-full overflow-hidden">
                    <div className="w-[85%] h-full bg-primary"></div>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-on-surface-variant">Volatility Risk</span>
                  <div className="w-32 h-1 bg-surface-container-highest rounded-full overflow-hidden">
                    <div className="w-[40%] h-full bg-[#ff3b30]"></div>
                  </div>
                </div>
              </div>

              <button 
                onClick={onRevealAllSignals}
                className="w-full bg-primary text-on-primary font-label-caps font-bold py-2.5 rounded-lg hover:brightness-110 active:scale-98 transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer text-xs"
              >
                <span>REVEAL ALL SIGNALS</span>
                <span className="material-symbols-outlined text-[16px] material-symbols-fill">bolt</span>
              </button>
            </div>
          </div>

          {/* Portfolio Widget */}
          <div className="glass-panel rounded-xl p-md border border-outline-variant/20 shadow-lg">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-label-caps text-label-caps text-on-surface-variant uppercase">Portfolio Balance</h3>
              <span className="material-symbols-outlined text-on-surface-variant cursor-pointer hover:text-on-surface transition-colors">
                visibility
              </span>
            </div>
            
            <div className="mb-6">
              <p className="text-3xl font-bold text-on-surface font-sans tracking-tight leading-none">
                ${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                <span className="text-on-surface-variant text-base font-normal font-mono">
                  .{(totalBalance % 1).toFixed(2).substring(2)}
                </span>
              </p>
              <p className="text-primary text-xs font-mono font-semibold flex items-center gap-1 mt-2">
                <span className="material-symbols-outlined text-[14px]">trending_up</span>
                <span>+$1,240.50 (2.8%) today</span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 font-mono">
              <div className="p-sm bg-surface-container rounded border border-outline-variant/10 text-center">
                <span className="block text-[9px] text-on-surface-variant font-label-caps mb-1">CASH</span>
                <span className="font-bold text-sm">${state.cash.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="p-sm bg-surface-container rounded border border-outline-variant/10 text-center">
                <span className="block text-[9px] text-on-surface-variant font-label-caps mb-1">ASSETS</span>
                <span className="font-bold text-sm text-primary">${computedAssetsValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="glass-panel rounded-xl overflow-hidden border border-outline-variant/20 shadow-lg">
            <div className="px-md py-3 border-b border-outline-variant/30 bg-surface-container/30">
              <h3 className="font-label-caps text-label-caps text-on-surface uppercase font-bold">Activity</h3>
            </div>
            
            <div className="divide-y divide-outline-variant/10 max-h-60 overflow-y-auto no-scrollbar">
              {state.transactions.length === 0 ? (
                <p className="p-md text-xs text-on-surface-variant font-mono text-center">No recent transactions.</p>
              ) : (
                state.transactions.map(tx => (
                  <div key={tx.id} className="p-md flex items-center justify-between hover:bg-surface-container-high/20 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        tx.type === 'BUY' || tx.type === 'DEPOSIT'
                          ? 'bg-primary/10 text-primary' 
                          : 'bg-[#ff3b30]/10 text-[#ff3b30]'
                      }`}>
                        <span className="material-symbols-outlined text-[16px]">
                          {tx.type === 'BUY' ? 'shopping_cart' : tx.type === 'SELL' ? 'sell' : tx.type === 'DEPOSIT' ? 'add' : 'upload'}
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-semibold text-on-surface">
                          {tx.type === 'BUY' ? `Buy ${tx.assetId}` : tx.type === 'SELL' ? `Sell ${tx.assetId}` : tx.type}
                        </span>
                        <span className="text-[9px] text-on-surface-variant font-mono">
                          {tx.timestamp} • {tx.status}
                        </span>
                      </div>
                    </div>
                    <span className={`text-xs font-semibold font-mono ${
                      tx.type === 'BUY' || tx.type === 'DEPOSIT' ? 'text-primary' : 'text-[#ff3b30]'
                    }`}>
                      {tx.type === 'BUY' || tx.type === 'DEPOSIT' ? '+' : '-'}
                      {tx.amount.toLocaleString(undefined, { maximumFractionDigits: 6 })} {tx.assetId}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

        </aside>
      </div>

    </div>
  );
};
