export type AssetId = 'BTC' | 'ETH' | 'SOL' | 'EUR';

export interface AssetInfo {
  id: AssetId;
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  sparkline: number[];
  marketCap: string;
  volume24h: string;
  icon: string;
}

export interface Holding {
  assetId: AssetId;
  amount: number;
  averageBuyPrice: number;
}

export interface Transaction {
  id: string;
  assetId: AssetId;
  type: 'BUY' | 'SELL' | 'DEPOSIT' | 'WITHDRAW';
  amount: number;
  price: number;
  totalValue: number;
  timestamp: string; // "14:32"
  status: 'Completed' | 'Pending' | 'Failed';
}

export interface Signal {
  id: string;
  assetId: AssetId;
  pair: string;
  name: string;
  type: 'BUY' | 'STRONG BUY' | 'SELL' | 'STRONG SELL' | 'CLOSED';
  time: string;
  confidence: number;
  status: 'ACTIVE' | 'MONITORING' | 'HOT' | 'CLOSED';
  entry: number;
  tp: number;
  sl: number;
  finalResult?: string;
  success?: boolean;
  description: string;
  icon: string;
}

export interface TradingState {
  cash: number;
  holdings: Record<AssetId, Holding>;
  transactions: Transaction[];
  assets: Record<AssetId, AssetInfo>;
  signals: Signal[];
  activeTab: 'home' | 'markets' | 'signals' | 'portfolio';
  selectedMarketAsset: AssetId;
  chartTimeframe: '1H' | '4H' | '1D' | '1W';
}
