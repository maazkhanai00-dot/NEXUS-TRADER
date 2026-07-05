import React, { useState, useEffect } from 'react';
import { AssetId, TradingState } from '../types';

interface LiveChartsProps {
  state: TradingState;
  onSelectAsset: (assetId: AssetId) => void;
  onTradeAsset: (assetId: AssetId, type: 'BUY' | 'SELL') => void;
}

interface Candlestick {
  open: number;
  high: number;
  low: number;
  close: number;
  isBullish: boolean;
}

export const LiveCharts: React.FC<LiveChartsProps> = ({
  state,
  onSelectAsset,
  onTradeAsset
}) => {
  const selectedAsset = state.assets[state.selectedMarketAsset];
  const [timeframe, setTimeframe] = useState<'1H' | '4H' | '1D' | '1W'>('1H');
  const [activeRsi, setActiveRsi] = useState(58.42);
  const [liveFlicker, setLiveFlicker] = useState(0);

  // Simulate price action flicker for realistic movement
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveFlicker((Math.random() - 0.5) * 5);
      // Update RSI slightly
      setActiveRsi(prev => {
        const next = prev + (Math.random() - 0.5) * 1.5;
        return Math.max(10, Math.min(90, next));
      });
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  const currentPrice = selectedAsset.price + (selectedAsset.id === 'EUR' ? liveFlicker * 0.0001 : liveFlicker * (selectedAsset.price * 0.0005));

  // Generate deterministic mock candlesticks based on selected asset and timeframe
  const generateCandles = (): Candlestick[] => {
    const count = 12;
    const basePrice = selectedAsset.price;
    const scale = basePrice * 0.015; // 1.5% volatility range
    const seed = timeframe === '1H' ? 1 : timeframe === '4H' ? 2 : timeframe === '1D' ? 3 : 4;

    const candles: Candlestick[] = [];
    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random sequence
      const hash = Math.sin(i * seed + basePrice) * 1000;
      const changePercent = (hash % 1) * scale;
      const isOpenFirst = hash > 0;
      
      const open = basePrice + changePercent - scale * 0.5;
      const close = basePrice + (isOpenFirst ? changePercent - scale * 0.2 : changePercent + scale * 0.2) - scale * 0.5;
      const high = Math.max(open, close) + Math.abs(Math.cos(i) * scale * 0.3);
      const low = Math.min(open, close) - Math.abs(Math.sin(i) * scale * 0.3);

      candles.push({
        open,
        high,
        low,
        close,
        isBullish: close >= open
      });
    }

    // Replace the last candle close with the current flickering price
    if (candles.length > 0) {
      const last = candles[candles.length - 1];
      last.close = currentPrice;
      last.high = Math.max(last.high, currentPrice);
      last.low = Math.min(last.low, currentPrice);
      last.isBullish = last.close >= last.open;
    }

    return candles;
  };

  const candles = generateCandles();

  // Price Axis ranges
  const maxPrice = Math.max(...candles.map(c => c.high));
  const minPrice = Math.min(...candles.map(c => c.low));
  const priceRange = maxPrice - minPrice || 1;

  // Render horizontal tick values on price axis
  const renderAxisTicks = () => {
    const ticksCount = 6;
    const ticks: number[] = [];
    for (let i = 0; i <= ticksCount; i++) {
      ticks.push(maxPrice - (priceRange * i) / ticksCount);
    }
    return ticks;
  };

  const axisTicks = renderAxisTicks();

  return (
    <div className="flex flex-col pb-28 animate-in fade-in duration-300">
      
      {/* Top Asset Select Tabs */}
      <div className="flex bg-surface-container m-md p-1 rounded-lg border border-outline-variant/10 overflow-x-auto no-scrollbar">
        {(Object.keys(state.assets) as AssetId[]).map(assetId => {
          const isSelected = state.selectedMarketAsset === assetId;
          const assetInfo = state.assets[assetId];
          return (
            <button
              key={assetId}
              onClick={() => onSelectAsset(assetId)}
              className={`flex-1 min-w-[80px] py-2 px-3 rounded-md font-label-caps text-label-caps text-center transition-all flex flex-col items-center justify-center ${
                isSelected 
                  ? 'bg-surface-container-highest text-primary font-bold border-b border-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span>{assetInfo.symbol}</span>
              <span className="text-[10px] opacity-75 font-mono">
                ${assetInfo.price.toLocaleString(undefined, { maximumFractionDigits: assetId === 'EUR' ? 4 : 2 })}
              </span>
            </button>
          );
        })}
      </div>

      {/* Asset Header Info (Sub-Bar) */}
      <div className="border-y border-outline-variant/20 bg-surface-container-low px-md py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-headline-md font-bold text-on-surface text-lg">
                {selectedAsset.id === 'EUR' ? 'EUR/USD' : `${selectedAsset.symbol}/USDT`}
              </span>
              <span className="bg-primary-container/20 text-primary px-2 py-0.5 rounded text-[10px] font-label-caps border border-primary/30 font-semibold">
                20x
              </span>
            </div>
            <span className={`text-xs font-mono font-medium ${
              selectedAsset.change24h >= 0 ? 'text-primary' : 'text-[#ff3b30]'
            }`}>
              {selectedAsset.change24h >= 0 ? '+' : ''}{selectedAsset.change24h}% (24H)
            </span>
          </div>
        </div>

        <div className="flex flex-col items-end">
          <span className="font-headline-md text-on-surface font-mono tracking-tight font-bold text-lg">
            {currentPrice.toLocaleString(undefined, { minimumFractionDigits: selectedAsset.id === 'EUR' ? 4 : 2, maximumFractionDigits: selectedAsset.id === 'EUR' ? 4 : 2 })}
          </span>
          <span className="text-on-surface-variant text-[11px] font-mono">
            ≈ ${currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
          </span>
        </div>
      </div>

      {/* Timeframe & Tools */}
      <div className="flex items-center justify-between p-2 bg-surface/50 overflow-x-auto no-scrollbar border-b border-outline-variant/10">
        <div className="flex items-center gap-1">
          {(['1H', '4H', '1D', '1W'] as const).map(tf => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-3 py-1 rounded font-label-caps text-[11px] transition-all font-semibold ${
                timeframe === tf
                  ? 'bg-surface-container-highest text-primary border border-primary/20 shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 pr-2">
          <button className="p-1 hover:bg-surface-container-highest text-primary rounded transition-all">
            <span className="material-symbols-outlined text-[18px]">show_chart</span>
          </button>
          <button className="p-1 hover:bg-surface-container-highest text-on-surface-variant rounded transition-all">
            <span className="material-symbols-outlined text-[18px]">brush</span>
          </button>
          <button className="p-1 hover:bg-surface-container-highest text-on-surface-variant rounded transition-all">
            <span className="material-symbols-outlined text-[18px]">info</span>
          </button>
        </div>
      </div>

      {/* Candlestick Chart Area */}
      <div className="relative h-72 bg-surface-container-lowest/40 border-b border-outline-variant/10 overflow-hidden flex">
        
        {/* SVG Drawing Layer for Grid lines and candlesticks */}
        <div className="flex-grow h-full relative p-4 pr-16">
          
          {/* Custom Horizontal Grid Lines */}
          <div className="absolute inset-0 flex flex-col justify-between py-4 pointer-events-none opacity-10">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="border-t border-dashed border-on-surface w-full"></div>
            ))}
          </div>

          {/* Candle Rendering Area */}
          <div className="w-full h-full flex items-end relative">
            
            {candles.map((candle, idx) => {
              // Calculate vertical heights as percentages of the box
              const openY = ((candle.open - minPrice) / priceRange) * 100;
              const closeY = ((candle.close - minPrice) / priceRange) * 100;
              const highY = ((candle.high - minPrice) / priceRange) * 100;
              const lowY = ((candle.low - minPrice) / priceRange) * 100;

              const candleHeight = Math.max(Math.abs(closeY - openY), 1.5);
              const bottomY = Math.min(openY, closeY);

              return (
                <div key={idx} className="flex-grow h-full flex flex-col items-center justify-end relative select-none">
                  
                  {/* Wick Line */}
                  <div 
                    className={`absolute w-[1px] bg-opacity-70 ${candle.isBullish ? 'bg-primary' : 'bg-[#ff3b30]'}`}
                    style={{
                      bottom: `${lowY}%`,
                      top: `${100 - highY}%`
                    }}
                  />

                  {/* Candle Body */}
                  <div 
                    className={`absolute w-3 rounded-[1.5px] shadow-sm transition-all duration-300 ${
                      candle.isBullish 
                        ? 'bg-primary border border-primary/50' 
                        : 'bg-[#ff3b30] border border-[#ff3b30]/50'
                    }`}
                    style={{
                      bottom: `${bottomY}%`,
                      height: `${candleHeight}%`
                    }}
                  />
                </div>
              );
            })}

            {/* Live horizontal price trace line */}
            <div 
              className="absolute w-full border-t border-dashed border-primary/40 left-0 transition-all duration-300"
              style={{
                bottom: `${((currentPrice - minPrice) / priceRange) * 100}%`
              }}
            >
              <div className="absolute right-0 -translate-y-1/2 bg-primary text-on-primary text-[9px] font-mono font-bold px-1 rounded shadow-sm flex items-center gap-1">
                <span className="w-1 h-1 rounded-full bg-white animate-ping"></span>
                LIVE
              </div>
            </div>

          </div>

        </div>

        {/* Right Price Y-Axis Panel */}
        <div className="absolute right-0 top-0 bottom-0 w-16 border-l border-outline-variant/20 bg-surface-container-lowest/80 flex flex-col justify-between py-4 text-[10px] font-mono text-on-surface-variant pl-2 z-10">
          {axisTicks.map((tick, i) => (
            <div key={i} className="flex items-center h-4">
              <span className={Math.abs(tick - currentPrice) < priceRange * 0.05 ? 'text-primary font-bold' : ''}>
                {tick.toLocaleString(undefined, { minimumFractionDigits: selectedAsset.id === 'EUR' ? 3 : 0, maximumFractionDigits: selectedAsset.id === 'EUR' ? 3 : 0 })}
              </span>
            </div>
          ))}
        </div>

      </div>

      {/* Technical Indicators Sub-panel */}
      <div className="bg-surface-container-low border-b border-outline-variant/10 font-mono text-xs">
        
        {/* RSI Section */}
        <div className="p-4 border-b border-outline-variant/10">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[10px] text-on-surface-variant font-label-caps">
              RSI (14) <span className="text-tertiary font-bold">{activeRsi.toFixed(2)}</span>
            </span>
            <span className="text-[9px] text-on-surface-variant">Overbought 70 / Oversold 30</span>
          </div>
          <div className="h-10 w-full bg-surface-container-lowest relative rounded border border-outline-variant/10 overflow-hidden">
            {/* Guide Horizontal Limit Lines */}
            <div className="absolute top-[30%] w-full border-t border-dashed border-outline-variant/30"></div>
            <div className="absolute bottom-[30%] w-full border-t border-dashed border-outline-variant/30"></div>
            {/* RSI Wave Line Drawing */}
            <svg className="w-full h-full stroke-tertiary fill-none stroke-[1.5]" viewBox="0 0 400 40" preserveAspectRatio="none">
              <path d="M0,25 Q30,20 60,30 T120,15 T180,28 T240,10 T300,22 T360,14 T400,20" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* MACD Section */}
        <div className="p-4">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[10px] text-on-surface-variant font-label-caps">
              MACD (12, 26, 9) <span className="text-primary font-bold">124.5</span> / <span className="text-secondary font-bold">-42.1</span>
            </span>
          </div>
          <div className="h-14 w-full bg-surface-container-lowest flex items-center justify-around rounded border border-outline-variant/10 px-4 overflow-hidden">
            {/* Mock MACD Histogram bars */}
            {[2, 4, 7, 10, 8, 5, 2, -3, -6, -8, -5, -2, 3, 6, 9, 7, 4, 1].map((val, idx) => (
              <div 
                key={idx}
                className={`w-1 rounded-sm ${val >= 0 ? 'bg-primary/40' : 'bg-[#ff3b30]/40'}`}
                style={{
                  height: `${Math.abs(val) * 8}%`,
                  marginTop: val < 0 ? `${Math.abs(val) * 4}%` : '0',
                  marginBottom: val >= 0 ? `${val * 4}%` : '0'
                }}
              />
            ))}
          </div>
        </div>

      </div>

      {/* Floating Action Quick Actions Bar */}
      <div className="fixed bottom-20 inset-x-0 px-md py-4 glass-panel z-40 border-t-0 flex gap-4 max-w-screen-2xl mx-auto">
        <button 
          onClick={() => onTradeAsset(selectedAsset.id, 'BUY')}
          className="flex-1 h-12 bg-primary text-on-primary font-label-caps text-label-caps font-bold rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-transform shadow-lg cursor-pointer text-xs"
        >
          <span className="material-symbols-outlined font-bold text-[18px]">trending_up</span>
          BUY
        </button>
        <button 
          onClick={() => onTradeAsset(selectedAsset.id, 'SELL')}
          className="flex-1 h-12 bg-[#ff3b30] text-white font-label-caps text-label-caps font-bold rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-transform shadow-lg cursor-pointer text-xs"
        >
          <span className="material-symbols-outlined font-bold text-[18px]">trending_down</span>
          SELL
        </button>
      </div>

    </div>
  );
};
