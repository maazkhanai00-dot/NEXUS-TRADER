import { AssetInfo, Holding, Transaction, Signal, AssetId } from './types';

export const USER_PROFILE_PIC = "https://lh3.googleusercontent.com/aida-public/AB6AXuBPsteHNOGbZ5f1ayaSYt9CMl5wDskw4lseFq8XGT40y_9tjYWbXgDRi8qQMvqUFrp1zurQkJmkmihvK52t5Wv2c2n3siOYy2qa-X0ewErvn53VGMPtuznSujytHdxRrf51-F3VxHIsPivtp1nSOT6HNQiLHvxQp_fplCSAnhT6UDbRKV_J5uS5vHDqExNWaTT9Jq5pyON4Nw7A6RReisuSxCfczC0uTeuHmQZhAadBKEycFTdIuTTM";

export const INITIAL_ASSETS: Record<AssetId, AssetInfo> = {
  BTC: {
    id: 'BTC',
    symbol: 'BTC',
    name: 'Bitcoin',
    price: 64281.50,
    change24h: 2.45,
    sparkline: [63800, 63950, 63700, 64100, 63900, 64250, 64150, 64300, 64200, 64450, 64281.50],
    marketCap: '$1.26T',
    volume24h: '2.4B',
    icon: "https://lh3.googleusercontent.com/aida-public/AB6AXuDW3oZI9LsVKykw9LCkhuxa9V3asS4szb2-jViV2B1gtf_fhPdBq12yCbg46xoWH7TNDkF-Ueul022GLiu0krqHKvvoxndngQKzeQipdipxPJmIda2-jOr5PtD_i3qcJ3BWMBHsV2dpXNmode4gb_2apefFZI7sEsCfSg75LaDq5TnkkzbLCfgBUS0asUZarORd8ZoK8o5VU9WDCYLbPxIwxWbkGpcdbcX03k-x-0fkWeeh_CUHMHBZ"
  },
  ETH: {
    id: 'ETH',
    symbol: 'ETH',
    name: 'Ethereum',
    price: 3452.12,
    change24h: 1.82,
    sparkline: [3380, 3410, 3390, 3420, 3400, 3440, 3430, 3460, 3445, 3452.12, 3452.12],
    marketCap: '$415.6B',
    volume24h: '1.1B',
    icon: "https://lh3.googleusercontent.com/aida-public/AB6AXuDcZ3cvvOgp3EbahT1QOeAjSN2B2Yta9K0euemtS23O3CvHIeAzKCCS2Xsb9ZV3FrDaQYOJIbUtyJLTubcgr_gALXaXIlVfmAIG5NOxD-U7dNyGsOBCEeehgVBaeHfzv_8mqQ7wXPnFvmaJ60CrwSLe-4QtTYFbjME_k6miryph3HZXUqcXoVeX8iGnuxh7TxlQqJmUwwEN03BAXAPd97uQU2-KyZkM_KI5IQOPL7oZWRFf3fc8Vq2w"
  },
  SOL: {
    id: 'SOL',
    symbol: 'SOL',
    name: 'Solana',
    price: 146.72,
    change24h: 8.12,
    sparkline: [130, 132, 131, 136, 134, 140, 138, 144, 142, 148, 146.72],
    marketCap: '$68.3B',
    volume24h: '850M',
    icon: "https://lh3.googleusercontent.com/aida-public/AB6AXuAAyqZL-u2bDsp0sQNB19powrRWCVgjyN4etqF6smDCN_XOxFfb_3Dqq4Q92IoN2I8o2TF34QH8ZcBzlrBSCVJCDxFOZPSSW3vMM7co2qckczs0lJg1AiQdsIM4-TjD9JFLfp6-lLyFLpP7p8mO6nlt2cXRHfkW8S6hH7jUckVzYERa4A9a2kmbtnxP4Uh5RxoghFx7UnpLfzzfMHu0e9ZYhgHHlJiLSl9p-z4QNRNB5_HCZGwCTofo"
  },
  EUR: {
    id: 'EUR',
    symbol: 'EUR/USD',
    name: 'Euro',
    price: 1.0824,
    change24h: -0.04,
    sparkline: [1.0850, 1.0840, 1.0845, 1.0830, 1.0835, 1.0820, 1.0825, 1.0815, 1.0822, 1.0824, 1.0824],
    marketCap: 'N/A',
    volume24h: '5.2B',
    icon: "https://lh3.googleusercontent.com/aida-public/AB6AXuDz-PnsbR8JevOh2wsXubO9lCY19pBGFalZ9MqdMGbpX5jGInYk_whc-PEQa0gPatznyhjBxvsl9C4bymwq1SvtnFYBVc9rIxwqKfgTxqI5CU76m6YoSIyOA57bCFiIaudYs_ybqnyNaru-1SO0SALRwpqwAyiOcuHSTiv0H7tiQAqaZhg0OfDGyKFqpzlZHAamI_LpbAVJ4qxNh13QAz1VNBZ2Ntb7JNyeU3AOyTjIRak--GB1ui36"
  }
};

export const INITIAL_HOLDINGS: Record<AssetId, Holding> = {
  BTC: {
    assetId: 'BTC',
    amount: 1.2402,
    averageBuyPrice: 62500.00
  },
  ETH: {
    assetId: 'ETH',
    amount: 8.4500,
    averageBuyPrice: 3380.00
  },
  SOL: {
    assetId: 'SOL',
    amount: 24.50,
    averageBuyPrice: 135.00
  },
  EUR: {
    assetId: 'EUR',
    amount: 11200.00,
    averageBuyPrice: 1.08
  }
};

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-1',
    assetId: 'BTC',
    type: 'BUY',
    amount: 0.005,
    price: 64228.23,
    totalValue: 321.14,
    timestamp: '14:32',
    status: 'Completed'
  },
  {
    id: 'tx-2',
    assetId: 'ETH',
    type: 'SELL',
    amount: 0.24,
    price: 3444.37,
    totalValue: 826.65,
    timestamp: '10:15',
    status: 'Completed'
  }
];

export const INITIAL_SIGNALS: Signal[] = [
  {
    id: 'sig-1',
    assetId: 'SOL',
    pair: 'SOL/USD',
    name: 'Solana',
    type: 'STRONG BUY',
    time: '2 mins ago',
    confidence: 94,
    status: 'ACTIVE',
    entry: 154.22,
    tp: 168.50,
    sl: 149.80,
    description: 'Solana (SOL) showing massive accumulation on the 4H timeframe. RSI divergence suggests imminent breakout.',
    icon: "https://lh3.googleusercontent.com/aida-public/AB6AXuB41Qdi5thJMTkVGacLBZP3pnl0eMiHImD7EocCYJIgbVOKCYnSy2pIUeMsnCU4vQeNXPCw6_8IBuhMkXg8ZQ0kyqOV4SiP7i-pqyU3zk0zDN8PZa7ggT78XzxU5xrbJ-_1eBC5Lc0il67OZM1GcRKPKjzpyboegkNk2DsbNQPpCldbbkwb-E4FV9dHA0RoaEvdWqdGsYaFkvqbsF89lvwt8cBiNfpnHQ2dkzKKxLrIxiw81yqW9X2v"
  },
  {
    id: 'sig-2',
    assetId: 'EUR',
    pair: 'EUR/USD',
    name: 'Euro',
    type: 'SELL',
    time: '14 mins ago',
    confidence: 68,
    status: 'MONITORING',
    entry: 1.0845,
    tp: 1.0790,
    sl: 1.0875,
    description: 'Euro facing key resistance at the psychological 1.0850 level. MACD bearish crossover on the hourly chart signal downside risk.',
    icon: "https://lh3.googleusercontent.com/aida-public/AB6AXuDz-PnsbR8JevOh2wsXubO9lCY19pBGFalZ9MqdMGbpX5jGInYk_whc-PEQa0gPatznyhjBxvsl9C4bymwq1SvtnFYBVc9rIxwqKfgTxqI5CU76m6YoSIyOA57bCFiIaudYs_ybqnyNaru-1SO0SALRwpqwAyiOcuHSTiv0H7tiQAqaZhg0OfDGyKFqpzlZHAamI_LpbAVJ4qxNh13QAz1VNBZ2Ntb7JNyeU3AOyTjIRak--GB1ui36"
  },
  {
    id: 'sig-3',
    assetId: 'BTC',
    pair: 'BTC/USD',
    name: 'Bitcoin',
    type: 'BUY',
    time: 'JUST NOW',
    confidence: 87,
    status: 'HOT',
    entry: 64520,
    tp: 69000,
    sl: 63100,
    description: 'Bitcoin breaks above $64k with robust volume. Institutional buying volume accelerating. Bull flag patterns confirming target.',
    icon: "https://lh3.googleusercontent.com/aida-public/AB6AXuCXEuBl7WEzjAKMe8IjpT3NB-ELadsZjHMqDMyekqizU2O-JeziOf5bUHq_bCxSX81Pu9GVfhdRt7bZGSDOHkwoK_StxmdjI-BdJjwxTckWVZMKSeFlWflAYa8yvIA3ts2bvseHOViPMt0Ltd2tZ_3kC6iSDLlHrbQ-8BnnV4ueZgUI37__B6pmNidGqm-Nxbup4ON4U1hkAgK5yArgYufFkgZH-iSODh2a_Xjd0SHI59UDgjG7Okn-"
  },
  {
    id: 'sig-4',
    assetId: 'BTC',
    pair: 'GOLD',
    name: 'XAU/USD',
    type: 'CLOSED',
    time: '1h ago',
    confidence: 75,
    status: 'CLOSED',
    entry: 2320,
    tp: 2375,
    sl: 2300,
    finalResult: '+2.4%',
    success: true,
    description: 'Gold trade reached target profit of 2375. Signal expired.',
    icon: "https://lh3.googleusercontent.com/aida-public/AB6AXuBW6udR6nslW2jiO9a7rxvTdBAiWVDXwyCZvyr1GcMShQ5md1MLmGJXfBQja8L30ZzgvGpjWLOBqce9dFsSd0F8gdZXwaAoeT9I-CLenrdjsNgGXxbPlmoHm0ogRIJZqLkhp8VpIgkZl0OR2PZmxwugbfV16ZcdY11RqwkfApi7PE53CqmvE_cXiePkfJoz_i0BtK_fjt2-MC2RHjLbB3klie0W1zFJtizwxYFHGs72a7LpcEgtnksZ"
  }
];
