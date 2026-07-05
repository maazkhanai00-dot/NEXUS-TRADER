import React, { useState } from 'react';
import { AssetInfo, Holding } from '../types';

interface TradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  asset: AssetInfo;
  initialType: 'BUY' | 'SELL';
  cash: number;
  holding?: Holding;
  onExecute: (type: 'BUY' | 'SELL', amount: number, price: number) => void;
}

export const TradeModal: React.FC<TradeModalProps> = ({
  isOpen,
  onClose,
  asset,
  initialType,
  cash,
  holding,
  onExecute
}) => {
  const [type, setType] = useState<'BUY' | 'SELL'>(initialType);
  const [amount, setAmount] = useState<string>('');
  const [useCashMode, setUseCashMode] = useState<boolean>(true); // true = input USD, false = input Asset qty
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  if (!isOpen) return null;

  const price = asset.price;
  const currentHoldingQty = holding?.amount || 0;

  // Handle calculation
  let computedQty = 0;
  let computedCost = 0;

  if (useCashMode) {
    const usdValue = parseFloat(amount) || 0;
    computedCost = usdValue;
    computedQty = usdValue / price;
  } else {
    const qtyValue = parseFloat(amount) || 0;
    computedQty = qtyValue;
    computedCost = qtyValue * price;
  }

  const handleMax = () => {
    setError('');
    if (type === 'BUY') {
      if (useCashMode) {
        setAmount(cash.toFixed(2));
      } else {
        setAmount((cash / price).toFixed(6));
      }
    } else {
      if (useCashMode) {
        setAmount((currentHoldingQty * price).toFixed(2));
      } else {
        setAmount(currentHoldingQty.toString());
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const parsedQty = computedQty;
    const parsedCost = computedCost;

    if (isNaN(parsedQty) || parsedQty <= 0) {
      setError('Please enter a valid amount.');
      return;
    }

    if (type === 'BUY') {
      if (parsedCost > cash) {
        setError(`Insufficient cash balance. You need $${parsedCost.toLocaleString(undefined, { minimumFractionDigits: 2 })} but only have $${cash.toLocaleString(undefined, { minimumFractionDigits: 2 })}.`);
        return;
      }
    } else {
      if (parsedQty > currentHoldingQty) {
        setError(`Insufficient asset balance. You own ${currentHoldingQty} ${asset.symbol} but are trying to sell ${parsedQty}.`);
        return;
      }
    }

    setIsProcessing(true);
    setTimeout(() => {
      onExecute(type, parsedQty, price);
      setIsProcessing(false);
      onClose();
      setAmount('');
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
      <div className="w-full max-w-md glass-panel bg-surface-container rounded-xl overflow-hidden shadow-2xl border border-outline-variant/50 animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="flex justify-between items-center px-md py-4 border-b border-outline-variant/30 bg-surface-container-high/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-surface-container-highest overflow-hidden flex items-center justify-center">
              {asset.id === 'EUR' ? (
                <span className="material-symbols-outlined text-[18px] text-primary">euro_symbol</span>
              ) : (
                <img src={asset.icon} alt={asset.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              )}
            </div>
            <div>
              <h3 className="font-headline-md-mobile text-headline-md-mobile text-on-surface">Trade {asset.symbol}</h3>
              <p className="text-[10px] text-on-surface-variant font-mono">LIVE: ${price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
            </div>
          </div>
          <button onClick={onClose} className="material-symbols-outlined text-on-surface-variant hover:text-on-surface p-1 rounded-full hover:bg-surface-container-highest transition-colors">
            close
          </button>
        </div>

        {/* Tab Buy/Sell */}
        <div className="flex p-1 bg-surface-container-lowest m-md rounded-lg border border-outline-variant/20">
          <button
            type="button"
            onClick={() => { setType('BUY'); setError(''); }}
            className={`flex-1 py-2 rounded-md font-label-caps text-label-caps transition-all ${
              type === 'BUY'
                ? 'bg-primary text-on-primary font-bold shadow-md'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            BUY
          </button>
          <button
            type="button"
            onClick={() => { setType('SELL'); setError(''); }}
            className={`flex-1 py-2 rounded-md font-label-caps text-label-caps transition-all ${
              type === 'SELL'
                ? 'bg-secondary-container text-on-secondary-container font-bold shadow-md bg-[#ff3b30] text-white'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            SELL
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="px-md pb-md space-y-4">
          <div className="flex justify-between text-[11px] font-mono text-on-surface-variant">
            <span>Cash Available: <strong className="text-on-surface">${cash.toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong></span>
            <span>You Own: <strong className="text-on-surface">{currentHoldingQty} {asset.symbol}</strong></span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[11px] font-label-caps text-on-surface-variant">Order Size</label>
              <button
                type="button"
                onClick={() => { setUseCashMode(!useCashMode); setAmount(''); }}
                className="text-[10px] font-label-caps text-primary hover:underline flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-[12px]">swap_horiz</span>
                Switch to {useCashMode ? asset.symbol : 'USD'}
              </button>
            </div>

            <div className="relative">
              <input
                type="number"
                step="any"
                value={amount}
                onChange={(e) => { setAmount(e.target.value); setError(''); }}
                disabled={isProcessing}
                placeholder={useCashMode ? "0.00" : "0.0000"}
                className="w-full bg-surface-container-lowest border border-outline-variant/30 rounded-lg pl-3 pr-16 py-3 font-mono text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 text-lg"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleMax}
                  className="bg-surface-container-high hover:bg-surface-container-highest text-primary font-label-caps text-[10px] px-2 py-1 rounded"
                >
                  MAX
                </button>
                <span className="text-xs font-semibold text-on-surface-variant pr-1 font-mono">
                  {useCashMode ? 'USD' : asset.symbol}
                </span>
              </div>
            </div>
          </div>

          {/* Computed Summary */}
          <div className="p-sm bg-surface-container-lowest border border-outline-variant/10 rounded-lg space-y-2">
            <div className="flex justify-between text-xs font-mono text-on-surface-variant">
              <span>Execution Price:</span>
              <span className="text-on-surface">${price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between text-xs font-mono text-on-surface-variant">
              <span>Estimated {useCashMode ? `Quantity` : `Cost`}:</span>
              <span className="text-on-surface font-semibold">
                {useCashMode
                  ? `${computedQty.toLocaleString(undefined, { maximumFractionDigits: 6 })} ${asset.symbol}`
                  : `$${computedCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}`
                }
              </span>
            </div>
            <div className="border-t border-outline-variant/10 pt-2 flex justify-between text-xs font-mono text-on-surface-variant">
              <span>Order Type:</span>
              <span className="text-primary font-bold">MARKET ORDER</span>
            </div>
          </div>

          {error && (
            <p className="text-xs text-[#ff3b30] font-mono leading-tight bg-[#ff3b30]/10 border border-[#ff3b30]/20 p-2 rounded">
              {error}
            </p>
          )}

          {/* Action Button */}
          <button
            type="submit"
            disabled={isProcessing}
            className={`w-full py-3 rounded-lg font-label-caps text-label-caps font-bold transition-all shadow-lg flex items-center justify-center gap-2 ${
              type === 'BUY'
                ? 'bg-primary text-on-primary hover:brightness-110'
                : 'bg-[#ff3b30] text-white hover:brightness-110'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isProcessing ? (
              <>
                <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                PROCESSING TRANSACTION...
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-[18px]">
                  {type === 'BUY' ? 'trending_up' : 'trending_down'}
                </span>
                CONFIRM {type} ORDER
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

interface CashModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'DEPOSIT' | 'WITHDRAW';
  cash: number;
  onExecute: (amount: number) => void;
}

export const CashModal: React.FC<CashModalProps> = ({
  isOpen,
  onClose,
  type,
  cash,
  onExecute
}) => {
  const [amount, setAmount] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const parsedVal = parseFloat(amount) || 0;
    if (isNaN(parsedVal) || parsedVal <= 0) {
      setError('Please enter a valid amount.');
      return;
    }

    if (type === 'WITHDRAW' && parsedVal > cash) {
      setError(`Insufficient cash balance. You cannot withdraw $${parsedVal.toLocaleString()} because you only have $${cash.toLocaleString(undefined, { minimumFractionDigits: 2 })}.`);
      return;
    }

    setIsProcessing(true);
    setTimeout(() => {
      onExecute(parsedVal);
      setIsProcessing(false);
      onClose();
      setAmount('');
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
      <div className="w-full max-w-sm glass-panel bg-surface-container rounded-xl overflow-hidden shadow-2xl border border-outline-variant/50 animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="flex justify-between items-center px-md py-4 border-b border-outline-variant/30 bg-surface-container-high/50">
          <div className="flex items-center gap-2 text-primary">
            <span className="material-symbols-outlined text-[20px]">
              {type === 'DEPOSIT' ? 'add_circle' : 'arrow_circle_up'}
            </span>
            <h3 className="font-headline-md-mobile text-headline-md-mobile text-on-surface">
              {type === 'DEPOSIT' ? 'Deposit Funds' : 'Withdraw Funds'}
            </h3>
          </div>
          <button onClick={onClose} className="material-symbols-outlined text-on-surface-variant hover:text-on-surface p-1 rounded-full hover:bg-surface-container-highest transition-colors">
            close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-md space-y-4">
          <div className="text-xs font-mono text-on-surface-variant flex justify-between">
            <span>Available Balance:</span>
            <span className="text-on-surface font-semibold">${cash.toLocaleString(undefined, { minimumFractionDigits: 2 })} USD</span>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-label-caps text-on-surface-variant">Amount (USD)</label>
            <div className="relative">
              <input
                type="number"
                step="any"
                value={amount}
                onChange={(e) => { setAmount(e.target.value); setError(''); }}
                disabled={isProcessing}
                placeholder="0.00"
                className="w-full bg-surface-container-lowest border border-outline-variant/30 rounded-lg pl-8 pr-4 py-3 font-mono text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 text-lg"
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant font-mono">$</span>
              {type === 'WITHDRAW' && (
                <button
                  type="button"
                  onClick={() => setAmount(cash.toFixed(2))}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-surface-container-high hover:bg-surface-container-highest text-primary font-label-caps text-[10px] px-2 py-1 rounded"
                >
                  ALL
                </button>
              )}
            </div>
          </div>

          {error && (
            <p className="text-xs text-[#ff3b30] font-mono leading-tight bg-[#ff3b30]/10 border border-[#ff3b30]/20 p-2 rounded">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isProcessing}
            className="w-full bg-primary text-on-primary py-3 rounded-lg font-label-caps text-label-caps font-bold transition-all shadow-lg hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isProcessing ? (
              <>
                <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                PROCESSING...
              </>
            ) : (
              <>
                {type === 'DEPOSIT' ? 'DEPOSIT CASH' : 'WITHDRAW CASH'}
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
