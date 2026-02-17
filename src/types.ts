
export type Page = 'landing' | 'setup' | 'overview' | 'send' | 'inbox' | 'payment-link' | 'settings' | 'assets' | 'activity' | 'style-guide';

export type Token = 'USDC' | 'ETH' | 'MATIC';

export interface Payment {
  id: string;
  amount: string;
  token: Token;
  sender: string;
  status: 'stealth';
  usdValue: string;
}

export interface ActivityItem {
  id: string;
  description: string;
  type: 'received' | 'transfer';
  amount: string;
  token: Token;
  date: string;
  hash: string;
}
