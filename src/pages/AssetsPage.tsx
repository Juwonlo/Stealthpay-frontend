
import React from 'react';
import { Wallet, Plus, ArrowUpRight, Search } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { Page } from '../types';

const AssetsPage: React.FC<{ onNavigate: (page: Page) => void }> = ({ onNavigate }) => {
  const assets = [
    { name: 'Ethereum', symbol: 'ETH', balance: '5.241', usd: '$12,410.20', change: '+2.4%' },
    { name: 'USD Coin', symbol: 'USDC', balance: '25,240.00', usd: '$25,240.00', change: '0.0%' },
    { name: 'Polygon', symbol: 'MATIC', balance: '8,420.00', usd: '$5,200.04', change: '-1.2%' },
    { name: 'Tether', symbol: 'USDT', balance: '0.00', usd: '$0.00', change: '0.0%' },
  ];

  return (
    <div className="flex min-h-screen bg-[#18181B]">
      <Sidebar currentPage="assets" onNavigate={onNavigate} />
      <main className="flex-1 p-8">
        <header className="flex justify-between items-start mb-10">
          <div>
            <h1 className="text-4xl font-bold mb-2">My Assets</h1>
            <p className="text-[#A1A1AA] text-sm font-medium">Manage your private liquidity and shielded balances.</p>
          </div>
          <button className="flex items-center gap-2 px-6 py-3 bg-[#8B5CF6] text-white rounded-xl font-bold hover:bg-[#7C3AED] transition-all">
            <Plus size={20} /> Shield New Asset
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-10">
          <div className="bg-[#27272A] border border-[#3F3F46] p-6 rounded-2xl">
            <div className="text-[10px] font-bold text-[#71717A] uppercase mb-4 tracking-widest">Net Worth</div>
            <div className="text-3xl font-bold">$42,850.24</div>
            <div className="text-xs text-[#10B981] mt-1 font-bold">▲ 4.2% (24h)</div>
          </div>
          {/* Add more metric cards if needed */}
        </div>

        <div className="bg-[#27272A] border border-[#3F3F46] rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-[#3F3F46] flex justify-between items-center bg-[#18181B]/30">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" size={18} />
              <input type="text" placeholder="Search tokens..." className="w-full bg-[#18181B] border border-[#3F3F46] rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-[#8B5CF6]" />
            </div>
          </div>
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#3F3F46] bg-[#18181B]/50">
                <th className="px-6 py-4 text-xs font-bold text-[#71717A] uppercase">Asset</th>
                <th className="px-6 py-4 text-xs font-bold text-[#71717A] uppercase">Balance</th>
                <th className="px-6 py-4 text-xs font-bold text-[#71717A] uppercase text-right">Value (USD)</th>
                <th className="px-6 py-4 text-xs font-bold text-[#71717A] uppercase text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3F3F46]">
              {assets.map((asset) => (
                <tr key={asset.symbol} className="hover:bg-[#18181B]/50 transition-colors">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#3F3F46] flex items-center justify-center font-bold text-xs">{asset.symbol[0]}</div>
                      <div>
                        <div className="font-bold">{asset.name}</div>
                        <div className="text-xs text-[#71717A]">{asset.symbol}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5 font-medium">{asset.balance}</td>
                  <td className="px-6 py-5 text-right font-bold">{asset.usd}</td>
                  <td className="px-6 py-5 text-right">
                    <button className="text-[#8B5CF6] hover:text-white font-bold text-xs uppercase flex items-center gap-1 ml-auto">
                      Trade <ArrowUpRight size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};

export default AssetsPage;
