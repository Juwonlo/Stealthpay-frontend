
import React from 'react';
import { Plus, ArrowUpRight, Search } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { usePortfolio } from '../hooks/usePortfolio';
import type { Page } from '../types';

const AssetsPage: React.FC<{ onNavigate: (page: Page) => void }> = ({ onNavigate }) => {
  const { assets, totalUsdLabel, statusLabel, isConnected } = usePortfolio();

  return (
    <div className="flex min-h-screen flex-col bg-[#18181B] md:flex-row">
      <Sidebar currentPage="assets" onNavigate={onNavigate} />
      <main className="flex-1 p-4 md:p-8">
        <header className="mb-10 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">My Assets</h1>
            <p className="text-[#A1A1AA] text-sm font-medium">{statusLabel}</p>
          </div>
          <button className="flex items-center gap-2 px-6 py-3 bg-[#8B5CF6] text-white rounded-xl font-bold hover:bg-[#7C3AED] transition-all">
            <Plus size={20} /> Shield New Asset
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-10">
          <div className="bg-[#27272A] border border-[#3F3F46] p-6 rounded-2xl">
            <div className="text-[10px] font-bold text-[#71717A] uppercase mb-4 tracking-widest">Net Worth</div>
            <div className="text-3xl font-bold">{totalUsdLabel}</div>
            <div className="text-xs text-[#A1A1AA] mt-1 font-bold">{statusLabel}</div>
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
          <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left">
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
                  <td className="px-6 py-5 font-medium">{asset.balanceLabel}</td>
                  <td className="px-6 py-5 text-right font-bold">{asset.usdLabel}</td>
                  <td className="px-6 py-5 text-right">
                    <button className="text-[#8B5CF6] hover:text-white font-bold text-xs uppercase flex items-center gap-1 ml-auto">
                      Trade <ArrowUpRight size={14} />
                    </button>
                  </td>
                </tr>
              ))}
              {!assets.length ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-sm text-[#A1A1AA]">
                    {isConnected ? 'No asset balances loaded yet.' : 'Connect wallet to load balances.'}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AssetsPage;
