import React from 'react';
import { ChevronLeft, Shield, Activity, Inbox, Send, Wallet, Clock, Settings } from 'lucide-react';
import { useAccount, useChainId, useConnect, useDisconnect, useSwitchChain } from 'wagmi';
import { shortenHex } from '../lib/typedData';
import { targetChain } from '../lib/wallet';
import type { Page } from '../types';

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentPage, onNavigate }) => {
  const { address, isConnected, connector } = useAccount();
  const chainId = useChainId();
  const { connect, connectors, isPending: isConnecting, error: connectError } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChainAsync, isPending: isSwitchingChain } = useSwitchChain();

  const navItems = [
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'inbox', label: 'Inbox', icon: Inbox },
    { id: 'send', label: 'Send', icon: Send },
    { id: 'assets', label: 'Assets', icon: Wallet },
    { id: 'activity', label: 'Activity', icon: Clock },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const isWrongChain = isConnected && chainId !== targetChain.id;

  async function handleSwitchChain(): Promise<void> {
    await switchChainAsync({ chainId: targetChain.id });
  }

  function handleBack(): void {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      window.history.back();
      return;
    }
    onNavigate('overview');
  }

  return (
    <aside className="w-full bg-[#09090B] border-b border-[#3F3F46] md:w-64 md:border-b-0 md:border-r flex flex-col p-4 md:p-6 md:sticky md:top-0 md:h-screen">
      <div className="flex items-center justify-between mb-6 md:mb-10">
        <div
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => onNavigate('overview')}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              onNavigate('overview');
            }
          }}
        >
          <div className="w-10 h-10 bg-gradient-to-br from-[#8B5CF6] to-[#6366F1] rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <Shield size={22} strokeWidth={2.5} />
          </div>
          <span className="text-xl font-bold tracking-tight">Stealth<span className="text-[#8B5CF6]">Pay</span></span>
        </div>
        <button
          onClick={handleBack}
          className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#3F3F46] text-[#A1A1AA] hover:text-white hover:bg-[#27272A] transition-colors"
          aria-label="Go back"
          title="Go back"
        >
          <ChevronLeft size={18} />
        </button>
      </div>

      <nav className="flex-1 flex gap-1.5 overflow-x-auto md:overflow-visible md:flex-col pb-2 md:pb-0">
        {navItems.map((item) => {
          const isActive = currentPage === item.id;
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id as Page)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all group whitespace-nowrap ${
                isActive
                  ? 'bg-[#27272A] text-white'
                  : 'text-[#71717A] hover:bg-[#27272A]/50 hover:text-white'
              }`}
            >
              <Icon size={20} className={isActive ? 'text-[#8B5CF6]' : 'text-[#71717A] group-hover:text-white'} />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="mt-4 md:mt-auto pt-4 md:pt-6 border-t border-[#3F3F46]">
        {!isConnected ? (
          <div className="space-y-2 mb-4">
            {connectors.map((connectorItem) => (
              <button
                key={connectorItem.uid}
                onClick={() => connect({ connector: connectorItem })}
                disabled={isConnecting}
                className="w-full text-center text-[10px] text-[#A1A1AA] font-bold py-2 bg-transparent border border-[#3F3F46] rounded-xl transition-all hover:bg-[#27272A] hover:text-white disabled:opacity-60"
              >
                {isConnecting ? 'Connecting...' : `Connect ${connectorItem.name}`}
              </button>
            ))}
            {connectError ? (
              <div className="text-[9px] text-red-300 leading-snug">{connectError.message}</div>
            ) : null}
          </div>
        ) : (
          <div className="mb-4">
            <div className="bg-[#18181B] border border-[#3F3F46] rounded-xl p-3 mb-2 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#6366F1] flex-shrink-0" />
              <div className="flex-1 overflow-hidden">
                <div className="text-xs font-bold truncate">{connector?.name ?? 'Wallet'}</div>
                <div className="text-[9px] text-[#71717A] mono truncate uppercase tracking-widest">
                  {shortenHex(address ?? '')}
                </div>
              </div>
            </div>
            {isWrongChain ? (
              <button
                onClick={() => {
                  void handleSwitchChain();
                }}
                disabled={isSwitchingChain}
                className="w-full text-center text-[10px] text-amber-300 font-bold py-2 bg-amber-500/10 border border-amber-500/30 rounded-xl transition-all hover:bg-amber-500/20 disabled:opacity-60 mb-2"
              >
                {isSwitchingChain ? 'Switching...' : `Switch to Arbitrum Sepolia (${targetChain.id})`}
              </button>
            ) : null}
            <button
              onClick={() => disconnect()}
              className="w-full text-center text-xs text-[#71717A] font-bold py-3 bg-transparent border border-[#3F3F46] rounded-xl transition-all hover:bg-[#27272A] hover:text-white"
            >
              Disconnect Wallet
            </button>
          </div>
        )}

        <button
          onClick={() => onNavigate('landing')}
          className="w-full text-center text-[10px] text-[#71717A] font-bold py-2 bg-transparent border border-[#3F3F46] rounded-xl transition-all hover:bg-[#27272A] hover:text-white"
        >
          Marketing Home
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
