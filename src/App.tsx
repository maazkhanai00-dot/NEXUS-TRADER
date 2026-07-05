/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { AssetId, TradingState, Transaction } from './types';
import { 
  INITIAL_ASSETS, 
  INITIAL_HOLDINGS, 
  INITIAL_SIGNALS, 
  INITIAL_TRANSACTIONS, 
  USER_PROFILE_PIC 
} from './data';

import { HomeDashboard } from './components/HomeDashboard';
import { LiveCharts } from './components/LiveCharts';
import { AISignals } from './components/AISignals';
import { PortfolioView } from './components/PortfolioView';
import { TradeModal, CashModal } from './components/Modals';

export default function App() {
  const [state, setState] = useState<TradingState>({
    cash: 12401.82,
    holdings: INITIAL_HOLDINGS,
    transactions: INITIAL_TRANSACTIONS,
    assets: INITIAL_ASSETS,
    signals: INITIAL_SIGNALS,
    activeTab: 'home',
    selectedMarketAsset: 'BTC',
    chartTimeframe: '1H'
  });

  // Modal controls
  const [tradeModalOpen, setTradeModalOpen] = useState(false);
  const [selectedTradeAsset, setSelectedTradeAsset] = useState<AssetId>('BTC');
  const [tradeModalType, setTradeModalType] = useState<'BUY' | 'SELL'>('BUY');

  const [cashModalOpen, setCashModalOpen] = useState(false);
  const [cashModalType, setCashModalType] = useState<'DEPOSIT' | 'WITHDRAW'>('DEPOSIT');

  // Toast Notification
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  // Sidebar Mobile drawer
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Live Price tick simulator
  useEffect(() => {
    const priceTimer = setInterval(() => {
      setState(prev => {
        const nextAssets = { ...prev.assets };
        const keys = Object.keys(nextAssets) as AssetId[];
        
        keys.forEach(key => {
          const asset = nextAssets[key];
          // Volatility factor
          const volatility = key === 'EUR' ? 0.0001 : asset.price * 0.0008;
          const change = (Math.random() - 0.5) * volatility;
          const newPrice = Math.max(0.0001, asset.price + change);
          
          // Slight 24h change update
          const newChange24h = Number((asset.change24h + (Math.random() - 0.5) * 0.05).toFixed(2));
          
          // Append to sparkline
          const newSparkline = [...asset.sparkline.slice(1), newPrice];

          nextAssets[key] = {
            ...asset,
            price: newPrice,
            change24h: newChange24h,
            sparkline: newSparkline
          };
        });

        return {
          ...prev,
          assets: nextAssets
        };
      });
    }, 4500);

    return () => clearInterval(priceTimer);
  }, []);

  // Show customized Toast notification
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setToastVisible(true);
    setTimeout(() => {
      setToastVisible(false);
    }, 3500);
  };

  // Execute trade order
  const handleExecuteTrade = (type: 'BUY' | 'SELL', amount: number, price: number) => {
    const assetId = selectedTradeAsset;
    const totalCostValue = amount * price;

    setState(prev => {
      const nextHoldings = { ...prev.holdings };
      const currentHolding = nextHoldings[assetId] || { assetId, amount: 0, averageBuyPrice: 0 };
      
      let nextCash = prev.cash;
      let newAmount = currentHolding.amount;
      let newAvgPrice = currentHolding.averageBuyPrice;

      if (type === 'BUY') {
        nextCash -= totalCostValue;
        const totalAmount = currentHolding.amount + amount;
        if (totalAmount > 0) {
          newAvgPrice = ((currentHolding.amount * currentHolding.averageBuyPrice) + totalCostValue) / totalAmount;
        }
        newAmount = totalAmount;
      } else {
        nextCash += totalCostValue;
        newAmount = Math.max(0, currentHolding.amount - amount);
      }

      nextHoldings[assetId] = {
        assetId,
        amount: newAmount,
        averageBuyPrice: newAvgPrice
      };

      // Construct a new completed transaction entry
      const now = new Date();
      const timeStr = now.toTimeString().substring(0, 5); // e.g. "14:32"
      const newTx: Transaction = {
        id: `tx-${Date.now()}`,
        assetId,
        type,
        amount,
        price,
        totalValue: totalCostValue,
        timestamp: timeStr,
        status: 'Completed'
      };

      return {
        ...prev,
        cash: nextCash,
        holdings: nextHoldings,
        transactions: [newTx, ...prev.transactions]
      };
    });

    triggerToast(`Order Executed Successfully: ${type} ${amount.toLocaleString(undefined, { maximumFractionDigits: 6 })} ${assetId}`);
  };

  // Execute Cash operations
  const handleExecuteCash = (amount: number) => {
    const isDeposit = cashModalType === 'DEPOSIT';
    
    setState(prev => {
      const nextCash = isDeposit ? prev.cash + amount : prev.cash - amount;
      
      // Append deposit/withdraw record to activities
      const now = new Date();
      const timeStr = now.toTimeString().substring(0, 5);
      const newTx: Transaction = {
        id: `tx-${Date.now()}`,
        assetId: 'EUR', // Fiat representative
        type: cashModalType,
        amount,
        price: 1,
        totalValue: amount,
        timestamp: timeStr,
        status: 'Completed'
      };

      return {
        ...prev,
        cash: nextCash,
        transactions: [newTx, ...prev.transactions]
      };
    });

    triggerToast(`${isDeposit ? 'Deposited' : 'Withdrawn'} $${amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} successfully.`);
  };

  const handleOpenTradeModal = (assetId: AssetId, type: 'BUY' | 'SELL') => {
    setSelectedTradeAsset(assetId);
    setTradeModalType(type);
    setTradeModalOpen(true);
  };

  const handleOpenCashModal = (type: 'DEPOSIT' | 'WITHDRAW') => {
    setCashModalType(type);
    setCashModalOpen(true);
  };

  return (
    <div className="bg-surface-container-lowest text-on-surface font-sans min-h-screen selection:bg-primary selection:text-on-primary relative flex flex-col">
      
      {/* Top Application Header bar */}
      <header className="fixed top-0 w-full bg-surface-container-lowest/80 backdrop-blur-md border-b border-outline-variant/30 h-16 flex justify-between items-center px-4 z-50 max-w-screen-2xl mx-auto left-1/2 -translate-x-1/2">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="material-symbols-outlined text-primary p-2 hover:bg-surface-container-highest transition-colors rounded-full active:opacity-80 transition-all duration-150 cursor-pointer"
          >
            menu
          </button>
          <h1 
            onClick={() => setState(prev => ({ ...prev, activeTab: 'home' }))}
            className="font-mono text-xs text-primary font-bold tracking-widest uppercase cursor-pointer hover:opacity-90"
          >
            NEXUS TRADER
          </h1>
        </div>

        {/* Navigation Desktop Hub Links */}
        <div className="hidden md:flex items-center gap-6 font-mono text-[11px] font-bold">
          <button 
            onClick={() => setState(prev => ({ ...prev, activeTab: 'home' }))}
            className={`transition-colors cursor-pointer ${state.activeTab === 'home' ? 'text-primary' : 'text-on-surface-variant hover:text-primary'}`}
          >
            DASHBOARD
          </button>
          <button 
            onClick={() => setState(prev => ({ ...prev, activeTab: 'markets' }))}
            className={`transition-colors cursor-pointer ${state.activeTab === 'markets' ? 'text-primary' : 'text-on-surface-variant hover:text-primary'}`}
          >
            TERMINAL
          </button>
          <button 
            onClick={() => setState(prev => ({ ...prev, activeTab: 'signals' }))}
            className={`transition-colors cursor-pointer ${state.activeTab === 'signals' ? 'text-primary' : 'text-on-surface-variant hover:text-primary'}`}
          >
            AI SIGNALS
          </button>
          <button 
            onClick={() => setState(prev => ({ ...prev, activeTab: 'portfolio' }))}
            className={`transition-colors cursor-pointer ${state.activeTab === 'portfolio' ? 'text-primary' : 'text-on-surface-variant hover:text-primary'}`}
          >
            PORTFOLIO
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={() => triggerToast("Neural Engine operating optimally. Scanning 400+ active pairs.")}
            className="material-symbols-outlined text-primary p-2 hover:bg-surface-container-highest transition-colors rounded-full active:opacity-80 transition-all duration-150 cursor-pointer relative"
          >
            notifications
            <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-[#ff3b30] rounded-full animate-pulse"></span>
          </button>
          
          <div className="w-8 h-8 rounded-full border border-outline-variant/50 overflow-hidden ml-2 bg-surface-container select-none">
            <img 
              className="w-full h-full object-cover" 
              src={USER_PROFILE_PIC} 
              alt="Trader Profile" 
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </header>

      {/* Main Content Layout Box */}
      <main className="pt-20 pb-24 md:pb-8 px-4 max-w-screen-2xl mx-auto w-full flex-grow">
        {state.activeTab === 'home' && (
          <HomeDashboard 
            state={state} 
            onTradeAsset={handleOpenTradeModal}
            onNavigate={(tab) => setState(prev => ({ ...prev, activeTab: tab }))}
            onRevealAllSignals={() => setState(prev => ({ ...prev, activeTab: 'signals' }))}
          />
        )}

        {state.activeTab === 'markets' && (
          <LiveCharts 
            state={state}
            onSelectAsset={(id) => setState(prev => ({ ...prev, selectedMarketAsset: id }))}
            onTradeAsset={handleOpenTradeModal}
          />
        )}

        {state.activeTab === 'signals' && (
          <AISignals 
            state={state} 
            onTradeAsset={handleOpenTradeModal}
          />
        )}

        {state.activeTab === 'portfolio' && (
          <PortfolioView 
            state={state} 
            onOpenCashModal={handleOpenCashModal}
            onTradeAsset={handleOpenTradeModal}
          />
        )}
      </main>

      {/* Mobile Drawer Slide sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-[60] flex">
          <div 
            className="fixed inset-0 bg-background/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          ></div>
          <div className="relative w-64 max-w-xs bg-surface-container border-r border-outline-variant/30 h-full p-6 flex flex-col z-10 animate-in slide-in-from-left duration-200">
            <div className="flex justify-between items-center mb-8 border-b border-outline-variant/20 pb-4">
              <h2 className="font-mono text-xs text-primary font-bold tracking-widest uppercase">NEXUS MENU</h2>
              <button onClick={() => setSidebarOpen(false)} className="material-symbols-outlined text-on-surface-variant hover:text-on-surface p-1 hover:bg-surface-container-highest rounded-full">
                close
              </button>
            </div>
            
            <nav className="flex flex-col gap-4 font-mono text-xs font-semibold">
              <button 
                onClick={() => { setState(prev => ({ ...prev, activeTab: 'home' })); setSidebarOpen(false); }}
                className={`flex items-center gap-3 p-3 rounded-lg text-left transition-all ${
                  state.activeTab === 'home' ? 'bg-primary/10 text-primary border-l-2 border-primary' : 'text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">dashboard</span>
                DASHBOARD
              </button>
              <button 
                onClick={() => { setState(prev => ({ ...prev, activeTab: 'markets' })); setSidebarOpen(false); }}
                className={`flex items-center gap-3 p-3 rounded-lg text-left transition-all ${
                  state.activeTab === 'markets' ? 'bg-primary/10 text-primary border-l-2 border-primary' : 'text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">show_chart</span>
                TERMINAL / CHARTS
              </button>
              <button 
                onClick={() => { setState(prev => ({ ...prev, activeTab: 'signals' })); setSidebarOpen(false); }}
                className={`flex items-center gap-3 p-3 rounded-lg text-left transition-all ${
                  state.activeTab === 'signals' ? 'bg-primary/10 text-primary border-l-2 border-primary' : 'text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">psychology_alt</span>
                AI SIGNALS FEED
              </button>
              <button 
                onClick={() => { setState(prev => ({ ...prev, activeTab: 'portfolio' })); setSidebarOpen(false); }}
                className={`flex items-center gap-3 p-3 rounded-lg text-left transition-all ${
                  state.activeTab === 'portfolio' ? 'bg-primary/10 text-primary border-l-2 border-primary' : 'text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">account_balance_wallet</span>
                PORTFOLIO DETAILS
              </button>
            </nav>

            <div className="mt-auto border-t border-outline-variant/20 pt-4 text-center">
              <p className="text-[10px] text-on-surface-variant font-mono">Neural Engine Core v4.1.2</p>
            </div>
          </div>
        </div>
      )}

      {/* Floating Action Quick Trade FAB (Contextual button shown only on Home view) */}
      {state.activeTab === 'home' && (
        <button 
          onClick={() => handleOpenTradeModal('BTC', 'BUY')}
          className="fixed bottom-24 right-6 md:bottom-8 md:right-8 w-14 h-14 bg-primary rounded-full shadow-lg flex items-center justify-center text-on-primary active:scale-90 hover:brightness-110 transition-all z-40 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[32px] font-bold">add</span>
        </button>
      )}

      {/* Mobile Bottom Navigation menu bar */}
      <nav className="md:hidden fixed bottom-0 w-full bg-surface-container border-t border-outline-variant/30 flex justify-around items-center h-20 pb-safe px-4 backdrop-blur-xl z-[45] max-w-screen-2xl mx-auto left-1/2 -translate-x-1/2 select-none">
        <button 
          onClick={() => setState(prev => ({ ...prev, activeTab: 'home' }))}
          className={`flex flex-col items-center justify-center text-xs transition-all active:scale-95 duration-200 cursor-pointer ${
            state.activeTab === 'home' 
              ? 'text-primary bg-primary/5 rounded-xl px-4 py-1 font-bold' 
              : 'text-on-surface-variant hover:text-primary'
          }`}
        >
          <span className="material-symbols-outlined text-[20px] font-medium" style={{ fontVariationSettings: state.activeTab === 'home' ? "'FILL' 1" : "'FILL' 0" }}>
            dashboard
          </span>
          <span className="font-mono text-[9px] mt-0.5 tracking-wide">Home</span>
        </button>

        <button 
          onClick={() => setState(prev => ({ ...prev, activeTab: 'markets' }))}
          className={`flex flex-col items-center justify-center text-xs transition-all active:scale-95 duration-200 cursor-pointer ${
            state.activeTab === 'markets' 
              ? 'text-primary bg-primary/5 rounded-xl px-4 py-1 font-bold' 
              : 'text-on-surface-variant hover:text-primary'
          }`}
        >
          <span className="material-symbols-outlined text-[20px] font-medium" style={{ fontVariationSettings: state.activeTab === 'markets' ? "'FILL' 1" : "'FILL' 0" }}>
            bar_chart
          </span>
          <span className="font-mono text-[9px] mt-0.5 tracking-wide">Markets</span>
        </button>

        <button 
          onClick={() => setState(prev => ({ ...prev, activeTab: 'signals' }))}
          className={`flex flex-col items-center justify-center text-xs transition-all active:scale-95 duration-200 cursor-pointer ${
            state.activeTab === 'signals' 
              ? 'text-primary bg-primary/5 rounded-xl px-4 py-1 font-bold' 
              : 'text-on-surface-variant hover:text-primary'
          }`}
        >
          <span className="material-symbols-outlined text-[20px] font-medium" style={{ fontVariationSettings: state.activeTab === 'signals' ? "'FILL' 1" : "'FILL' 0" }}>
            psychology_alt
          </span>
          <span className="font-mono text-[9px] mt-0.5 tracking-wide">AI Signals</span>
        </button>

        <button 
          onClick={() => setState(prev => ({ ...prev, activeTab: 'portfolio' }))}
          className={`flex flex-col items-center justify-center text-xs transition-all active:scale-95 duration-200 cursor-pointer ${
            state.activeTab === 'portfolio' 
              ? 'text-primary bg-primary/5 rounded-xl px-4 py-1 font-bold' 
              : 'text-on-surface-variant hover:text-primary'
          }`}
        >
          <span className="material-symbols-outlined text-[20px] font-medium" style={{ fontVariationSettings: state.activeTab === 'portfolio' ? "'FILL' 1" : "'FILL' 0" }}>
            account_balance_wallet
          </span>
          <span className="font-mono text-[9px] mt-0.5 tracking-wide">Portfolio</span>
        </button>
      </nav>

      {/* Trade execution Modal layer overlay */}
      <TradeModal
        isOpen={tradeModalOpen}
        onClose={() => setTradeModalOpen(false)}
        asset={state.assets[selectedTradeAsset]}
        initialType={tradeModalType}
        cash={state.cash}
        holding={state.holdings[selectedTradeAsset]}
        onExecute={handleExecuteTrade}
      />

      {/* Cash deposit/withdrawal Modal layer overlay */}
      <CashModal
        isOpen={cashModalOpen}
        onClose={() => setCashModalOpen(false)}
        type={cashModalType}
        cash={state.cash}
        onExecute={handleExecuteCash}
      />

      {/* Toast Notification overlay toast view */}
      <div 
        className={`fixed top-20 right-4 transition-all duration-300 z-[110] transform ${
          toastVisible ? 'translate-x-0 opacity-100' : 'translate-x-72 opacity-0'
        }`}
      >
        <div className="bg-surface-container-highest/90 backdrop-blur-md border border-primary/40 px-4 py-3 rounded-lg flex items-center gap-3 shadow-2xl">
          <span className="material-symbols-outlined text-primary text-[20px]">check_circle</span>
          <span className="text-xs font-medium text-on-surface">{toastMessage}</span>
        </div>
      </div>

    </div>
  );
}
