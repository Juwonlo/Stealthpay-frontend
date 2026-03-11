
import React from 'react';
import { ArrowUpRight, ArrowDownLeft, Shield, Layers, Eye } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import PrivacyGuardian from '../components/PrivacyGuardian';
import { usePortfolio } from '../hooks/usePortfolio';
import type { Page } from '../types';

interface OverviewPageProps {
  onNavigate: (page: Page) => void;
}

const OverviewPage: React.FC<OverviewPageProps> = ({ onNavigate }) => {
  const privacyScore: number | null = null;
  const { assets, totalUsdLabel, statusLabel, isConnected } = usePortfolio();

  return (
    <div className="flex min-h-screen flex-col bg-[#18181B] md:flex-row">
      <Sidebar currentPage="overview" onNavigate={onNavigate} />

      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <header className="mb-10 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-1">Portfolio Overview</h1>
            <p className="text-[#A1A1AA] text-sm">{statusLabel}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-[10px] font-bold text-[#10B981] uppercase tracking-widest">
              <Shield size={14} /> Shielded Mode: ON
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#6366F1]" />
          </div>
        </header>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Main Balance Card */}
          <div className="lg:col-span-2 bg-[#27272A] border border-[#3F3F46] rounded-3xl p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#8B5CF6] opacity-5 rounded-full blur-3xl -mr-20 -mt-20" />
            
            <div className="flex items-center justify-between mb-8">
              <div className="text-[10px] font-bold text-[#71717A] uppercase tracking-[0.2em]">Total Private Balance</div>
              <div className="flex items-center gap-1 text-[#A1A1AA] text-sm font-bold">
                {statusLabel}
              </div>
            </div>

            <div className="flex items-baseline gap-4 mb-8">
              <span className="text-5xl md:text-6xl font-bold tracking-tighter">{totalUsdLabel}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button 
                onClick={() => onNavigate('send')}
                className="flex items-center justify-center gap-2 py-4 bg-[#8B5CF6] text-white rounded-2xl font-bold hover:bg-[#7C3AED] transition-all transform active:scale-95 shadow-lg shadow-indigo-500/20"
              >
                <ArrowUpRight size={20} /> Send
              </button>
              <button 
                onClick={() => onNavigate('inbox')}
                className="flex items-center justify-center gap-2 py-4 bg-[#18181B] border border-[#3F3F46] text-white rounded-2xl font-bold hover:bg-[#27272A] transition-all transform active:scale-95"
              >
                <ArrowDownLeft size={20} /> Receive
              </button>
              <button className="flex items-center justify-center gap-2 py-4 bg-[#18181B] border border-[#3F3F46] text-white rounded-2xl font-bold hover:bg-[#27272A] transition-all transform active:scale-95">
                <Layers size={20} /> Swap
              </button>
            </div>
          </div>

          {/* Privacy Score Card */}
          <div className="bg-[#09090B] border border-[#3F3F46] rounded-3xl p-8 flex flex-col items-center justify-center text-center">
            <div className="relative mb-6">
              <svg className="w-32 h-32 transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="58"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  className="text-[#27272A]"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="58"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={364}
                  strokeDashoffset={364 - (364 * (privacyScore ?? 0)) / 100}
                  className="text-[#8B5CF6]"
                />
              </svg>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <div className="text-3xl font-bold">{privacyScore ?? '--'}</div>
                <div className="text-[10px] text-[#71717A] uppercase font-bold">Score</div>
              </div>
            </div>
            <h3 className="text-xl font-bold mb-2">Privacy Score Pending</h3>
            <p className="text-sm text-[#A1A1AA] leading-relaxed">
              Privacy analytics will render after recent transactions are indexed.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Asset List */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between px-2">
              <h3 className="text-lg font-bold">Assets</h3>
              <button className="text-xs font-bold text-[#8B5CF6] hover:underline uppercase tracking-widest">View All</button>
            </div>
            
            <div className="bg-[#27272A] border border-[#3F3F46] rounded-2xl overflow-hidden">
              {assets.map((asset, i) => (
                <div key={i} className="flex items-center gap-4 p-5 hover:bg-[#3F3F46]/50 transition-colors border-b border-[#3F3F46] last:border-0 cursor-pointer">
                  <div className={`w-10 h-10 rounded-full ${asset.color} flex items-center justify-center font-bold text-white shadow-lg shadow-black/20`}>
                    {asset.icon}
                  </div>
                  <div className="flex-1">
                    <div className="font-bold">{asset.name}</div>
                    <div className="text-xs text-[#71717A]">{asset.symbol}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{asset.balanceLabel}</div>
                    <div className="text-xs text-[#71717A]">{asset.usdLabel}</div>
                  </div>
                </div>
              ))}
              {!assets.length ? (
                <div className="p-5 text-sm text-[#A1A1AA]">
                  {isConnected ? 'No asset data loaded yet.' : 'Connect wallet to load asset data.'}
                </div>
              ) : null}
            </div>
          </div>

          {/* AI Guardian Section */}
          <div className="space-y-4">
            <div className="px-2">
              <h3 className="text-lg font-bold">Security & AI</h3>
            </div>
            <PrivacyGuardian />
            
            <div className="bg-[#18181B] border border-[#3F3F46] rounded-2xl p-6 flex items-center gap-4 cursor-pointer hover:border-[#8B5CF6] transition-all group">
              <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center text-[#3B82F6]">
                <Eye size={24} />
              </div>
              <div>
                <div className="font-bold group-hover:text-[#8B5CF6] transition-colors">Privacy Auditor</div>
                <div className="text-xs text-[#71717A]">Scan for leaks in history</div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default OverviewPage;
