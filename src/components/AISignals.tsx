import React, { useState } from 'react';
import { Signal, TradingState } from '../types';

interface AISignalsProps {
  state: TradingState;
  onTradeAsset: (assetId: any, type: 'BUY' | 'SELL') => void;
}

export const AISignals: React.FC<AISignalsProps> = ({ state, onTradeAsset }) => {
  const [filterClass, setFilterClass] = useState<'ALL' | 'FOREX' | 'CRYPTO' | 'INDICES'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedSignalId, setCopiedSignalId] = useState<string | null>(null);

  const handleCopyTrade = (signal: Signal) => {
    const textToCopy = `NEXUS SIGNAL: ${signal.pair} - ${signal.type} | Entry: ${signal.entry} | TP: ${signal.tp} | SL: ${signal.sl}`;
    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopiedSignalId(signal.id);
      setTimeout(() => {
        setCopiedSignalId(null);
      }, 2000);
    });
  };

  // Filter signals list based on user selections
  const filteredSignals = state.signals.filter(sig => {
    // 1. Filter by Asset Class
    if (filterClass === 'FOREX' && sig.assetId !== 'EUR') return false;
    if (filterClass === 'CRYPTO' && sig.assetId === 'EUR' && sig.pair !== 'GOLD') return false;
    if (filterClass === 'INDICES' && sig.pair !== 'GOLD') return false; // mock indices group

    // 2. Filter by search query
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        sig.pair.toLowerCase().includes(q) ||
        sig.name.toLowerCase().includes(q) ||
        sig.type.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Hero AI Section */}
      <section className="relative rounded-xl overflow-hidden glass-panel p-md md:p-lg flex items-center bg-gradient-to-br from-surface-container/80 to-surface-container-low/90 border border-outline-variant/20 shadow-xl min-h-[180px]">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 hidden lg:block opacity-10 pointer-events-none">
          <span className="material-symbols-outlined text-[180px] absolute right-4 top-1/2 -translate-y-1/2 text-primary">
            psychology
          </span>
        </div>
        <div className="relative z-10 max-w-3xl">
          <div className="flex items-center gap-2 mb-2">
            <span className="material-symbols-outlined text-primary text-sm animate-pulse material-symbols-fill">
              psychology_alt
            </span>
            <span className="font-label-caps text-label-caps text-primary uppercase font-bold tracking-widest">
              Neural Engine Active
            </span>
          </div>
          <h2 className="text-3xl font-bold mb-3 tracking-tight text-on-surface">AI Signals</h2>
          <p className="text-on-surface-variant max-w-2xl text-xs md:text-sm font-sans leading-relaxed">
            Real-time algorithmic intelligence scanning 400+ pairs. Our deep learning models identify high-probability entries using sentiment analysis and technical confluence.
          </p>
        </div>
      </section>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-grid-gutter font-mono">
        <div className="glass-panel p-md rounded-lg border border-outline-variant/10 shadow-sm flex flex-col justify-between">
          <p className="font-label-caps text-[10px] text-on-surface-variant uppercase tracking-wider">Active Signals</p>
          <p className="text-xl font-bold text-on-surface mt-1">14</p>
        </div>
        <div className="glass-panel p-md rounded-lg border border-outline-variant/10 border-l-2 border-l-primary shadow-sm flex flex-col justify-between">
          <p className="font-label-caps text-[10px] text-on-surface-variant uppercase tracking-wider">Win Rate (24h)</p>
          <p className="text-xl font-bold text-primary mt-1">92.0%</p>
        </div>
        <div className="glass-panel p-md rounded-lg border border-outline-variant/10 shadow-sm flex flex-col justify-between">
          <p className="font-label-caps text-[10px] text-on-surface-variant uppercase tracking-wider">Avg. ROI</p>
          <p className="text-xl font-bold text-tertiary mt-1">+4.2%</p>
        </div>
        <div className="glass-panel p-md rounded-lg border border-outline-variant/10 shadow-sm flex flex-col justify-between">
          <p className="font-label-caps text-[10px] text-on-surface-variant uppercase tracking-wider">Processing</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xl font-bold text-on-surface">4.2ms</span>
            <span className="w-2 h-2 rounded-full bg-primary animate-ping"></span>
          </div>
        </div>
      </div>

      {/* Filter/Search Row */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-md border-b border-outline-variant/10 pb-4">
        <div className="flex flex-wrap gap-2">
          {(['ALL', 'FOREX', 'CRYPTO', 'INDICES'] as const).map(cls => (
            <button
              key={cls}
              onClick={() => setFilterClass(cls)}
              className={`px-4 py-2 rounded-full font-label-caps text-label-caps transition-all text-[11px] font-semibold border ${
                filterClass === cls
                  ? 'bg-primary-container/20 text-primary border-primary/30 shadow-sm'
                  : 'bg-surface-container-high text-on-surface-variant border-outline-variant/30 hover:border-primary/30'
              }`}
            >
              {cls === 'ALL' ? 'All Assets' : cls}
            </button>
          ))}
        </div>
        
        {/* Search */}
        <div className="relative w-full md:w-64">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]">
            search
          </span>
          <input 
            type="text"
            placeholder="Search pairs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-container border border-outline-variant/30 rounded-lg pl-9 pr-4 py-2 font-body-sm text-xs focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 text-on-surface"
          />
        </div>
      </div>

      {/* Signals Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-lg">
        {filteredSignals.map(signal => {
          const isCopied = copiedSignalId === signal.id;
          const isClosed = signal.status === 'CLOSED';
          const isHot = signal.status === 'HOT';
          
          return (
            <article 
              key={signal.id} 
              className={`glass-panel rounded-xl flex flex-col border transition-all duration-300 hover:scale-[1.01] hover:shadow-lg ${
                isClosed 
                  ? 'opacity-75 grayscale-[0.3] border-outline-variant/10' 
                  : isHot 
                  ? 'border-primary/40' 
                  : 'border-outline-variant/20 hover:border-primary/30'
              }`}
            >
              
              {/* Header */}
              <div className="p-md border-b border-outline-variant/20 flex justify-between items-center bg-surface-container/20">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-surface-container-highest overflow-hidden flex items-center justify-center border border-outline-variant/20">
                    {signal.assetId === 'EUR' ? (
                      <span className="material-symbols-outlined text-[20px] text-primary">euro_symbol</span>
                    ) : (
                      <img src={signal.icon} alt={signal.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-on-surface text-base">{signal.pair}</h3>
                    <span className="font-label-caps text-[10px] text-on-surface-variant tracking-wider font-mono">
                      {signal.name} • {signal.assetId === 'EUR' ? 'Forex' : signal.pair === 'GOLD' ? 'Metals' : 'Crypto'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-end">
                  <div className={`flex items-center gap-1 font-mono font-bold text-xs ${
                    signal.type.includes('BUY') ? 'text-primary' : 'text-[#ff3b30]'
                  }`}>
                    {!isClosed && (
                      <span className="material-symbols-outlined text-[14px] material-symbols-fill">
                        {signal.type.includes('BUY') ? 'bolt' : 'trending_down'}
                      </span>
                    )}
                    {signal.type}
                  </div>
                  <span className="text-[9px] text-on-surface-variant font-mono uppercase mt-0.5">{signal.time}</span>
                </div>
              </div>

              {/* Body */}
              <div className="p-md flex-grow space-y-md">
                
                {/* Confidence & Status */}
                <div className="flex justify-between items-end">
                  <div className="space-y-1">
                    <p className="font-label-caps text-[9px] text-on-surface-variant font-mono">Confidence Score</p>
                    <div className="flex items-center gap-2">
                      <span className={`text-base font-bold font-mono ${
                        signal.type.includes('BUY') ? 'text-primary' : 'text-[#ff3b30]'
                      }`}>{signal.confidence}%</span>
                      <div className="w-20 h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-500 ${
                            signal.type.includes('BUY') ? 'bg-primary' : 'bg-[#ff3b30]'
                          }`}
                          style={{ width: `${signal.confidence}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="font-label-caps text-[9px] text-on-surface-variant font-mono mb-1">Status</p>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-label-caps font-bold tracking-wider border ${
                      isClosed 
                        ? 'bg-surface-container text-on-surface-variant border-outline-variant/20'
                        : isHot 
                        ? 'bg-primary/10 text-primary border-primary/30 animate-pulse'
                        : 'bg-primary/5 text-primary border-primary/20'
                    }`}>
                      {signal.status}
                    </span>
                  </div>
                </div>

                {/* Entry Target Stops Box */}
                {!isClosed ? (
                  <div className="grid grid-cols-3 gap-1.5 py-2 bg-surface-container-lowest border border-outline-variant/10 rounded-lg text-center font-mono">
                    <div>
                      <p className="text-[8px] text-on-surface-variant font-label-caps">ENTRY</p>
                      <p className="text-xs text-on-surface font-semibold">{signal.entry.toLocaleString()}</p>
                    </div>
                    <div className="border-x border-outline-variant/20">
                      <p className="text-[8px] text-primary font-label-caps">TP</p>
                      <p className="text-xs text-primary font-bold">{signal.tp.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-[8px] text-[#ff3b30] font-label-caps">SL</p>
                      <p className="text-xs text-[#ff3b30] font-bold">{signal.sl.toLocaleString()}</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-between items-center py-2 px-md bg-surface-container-lowest border border-outline-variant/10 rounded-lg font-mono">
                    <div>
                      <p className="text-[9px] text-on-surface-variant font-label-caps">Final Result</p>
                      <span className="text-base font-bold text-primary">{signal.finalResult}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] text-on-surface-variant font-label-caps">TP Hit</p>
                      <span className="text-[9px] bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded font-label-caps font-bold uppercase">SUCCESS</span>
                    </div>
                  </div>
                )}

                <p className="text-xs text-on-surface-variant font-sans leading-relaxed line-clamp-2">
                  {signal.description}
                </p>

              </div>

              {/* Footer Button Action */}
              <div className="p-md mt-auto bg-surface-container-high/10 border-t border-outline-variant/10">
                {isClosed ? (
                  <button 
                    disabled
                    className="w-full border border-outline-variant/20 text-on-surface-variant/40 py-2.5 rounded-lg font-label-caps text-label-caps cursor-not-allowed font-semibold text-xs"
                  >
                    SIGNAL EXPIRED
                  </button>
                ) : (
                  <button 
                    onClick={() => handleCopyTrade(signal)}
                    className={`w-full py-2.5 rounded-lg font-label-caps text-label-caps font-bold flex items-center justify-center gap-2 transition-all cursor-pointer text-xs ${
                      isCopied 
                        ? 'bg-primary text-on-primary scale-[0.98]' 
                        : 'bg-primary-container text-on-primary-container hover:brightness-110 active:scale-[0.98]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {isCopied ? 'check_circle' : 'content_copy'}
                    </span>
                    {isCopied ? 'COPIED!' : 'COPY TRADE'}
                  </button>
                )}
              </div>

            </article>
          );
        })}
      </div>

      {/* AI Sentiment Analysis panel section */}
      <div className="glass-panel rounded-xl overflow-hidden flex flex-col md:flex-row min-h-[300px] border border-outline-variant/20 shadow-xl">
        <div className="flex-1 p-md md:p-lg flex flex-col justify-center space-y-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-tertiary material-symbols-fill text-[20px]">insights</span>
            <h4 className="font-label-caps text-label-caps text-tertiary font-bold tracking-wider uppercase">Market Sentiment Analysis</h4>
          </div>
          
          <h3 className="text-xl md:text-2xl font-bold text-on-surface tracking-tight leading-snug">
            "Fear &amp; Greed Index is shifting towards Extreme Greed (84)."
          </h3>
          
          <p className="text-on-surface-variant text-xs md:text-sm font-sans leading-relaxed">
            AI identifies a potential divergence in BTC momentum while Altcoins show strengthening accumulation patterns. Recommend tightening SL on existing long positions.
          </p>

          <div className="flex gap-6 font-mono text-xs">
            <div className="flex flex-col">
              <span className="text-[10px] font-label-caps text-on-surface-variant uppercase">BULLISH NODES</span>
              <span className="text-primary font-bold text-sm mt-0.5">242 Active</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-label-caps text-on-surface-variant uppercase">BEARISH NODES</span>
              <span className="text-[#ff3b30] font-bold text-sm mt-0.5">89 Active</span>
            </div>
          </div>
        </div>

        {/* Circular Gauge Sidebar widget */}
        <div className="w-full md:w-1/3 bg-surface-container-high/40 p-md flex flex-col items-center justify-center border-t md:border-t-0 md:border-l border-outline-variant/20">
          <div className="text-center space-y-4">
            <div className="relative w-36 h-36 mx-auto">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
                {/* Background arc track */}
                <circle cx="64" cy="64" r="54" fill="none" stroke="#2a2e33" strokeWidth="8" />
                {/* Highlight gauge fill (75% probability value) */}
                <circle 
                  cx="64" 
                  cy="64" 
                  r="54" 
                  fill="none" 
                  stroke="#b6c4ff" 
                  strokeWidth="8" 
                  strokeDasharray="339.3" // 2 * PI * r (54) = 339.29
                  strokeDashoffset={339.3 * (1 - 0.75)} 
                  strokeLinecap="round" 
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="text-3xl font-bold text-tertiary font-sans">75%</span>
                <span className="text-[8px] font-label-caps text-on-surface-variant tracking-wider font-mono uppercase">Probability</span>
              </div>
            </div>
            <p className="font-label-caps text-[10px] text-on-surface-variant max-w-[200px] mx-auto tracking-wide font-mono">
              Next major trend shift estimated in 4h 12m
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};
