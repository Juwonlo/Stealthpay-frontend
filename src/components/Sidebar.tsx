
import React from 'react';
import { Shield, Activity, Inbox, Send, Wallet, Clock, Settings } from 'lucide-react';
import { Page } from '../types';

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentPage, onNavigate }) => {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'inbox', label: 'Inbox', icon: Inbox, badge: '4' },
    { id: 'send', label: 'Send', icon: Send },
    { id: 'assets', label: 'Assets', icon: Wallet },
    { id: 'activity', label: 'Activity', icon: Clock },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-[#09090B] border-r border-[#3F3F46] flex flex-col p-6 sticky top-0 h-screen">
      <div className="flex items-center gap-3 mb-10 cursor-pointer" onClick={() => onNavigate('landing')}>
        <div className="w-10 h-10 bg-gradient-to-br from-[#8B5CF6] to-[#6366F1] rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
          <Shield size={22} strokeWidth={2.5} />
        </div>
        <span className="text-xl font-bold tracking-tight">Stealth<span className="text-[#8B5CF6]">Pay</span></span>
      </div>

      <nav className="flex-1 flex flex-col gap-1.5">
        {navItems.map((item) => {
          const isActive = currentPage === item.id;
          const Icon = item.icon;
          
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id as Page)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all group ${
                isActive 
                ? 'bg-[#27272A] text-white' 
                : 'text-[#71717A] hover:bg-[#27272A]/50 hover:text-white'
              }`}
            >
              <Icon size={20} className={isActive ? 'text-[#8B5CF6]' : 'text-[#71717A] group-hover:text-white'} />
              {item.label}
              {item.badge && (
                <span className="ml-auto bg-[#8B5CF6] text-white text-[10px] px-2 py-0.5 rounded-full font-bold">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="mt-auto pt-6 border-t border-[#3F3F46]">
        <div className="bg-[#18181B] border border-[#3F3F46] rounded-xl p-3 mb-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#6366F1] flex-shrink-0" />
          <div className="flex-1 overflow-hidden">
            <div className="text-xs font-bold truncate">alex.eth</div>
            <div className="text-[9px] text-[#71717A] mono truncate uppercase tracking-widest">0x71c...3a4E</div>
          </div>
        </div>
        <button 
          onClick={() => onNavigate('landing')}
          className="w-full text-center text-xs text-[#71717A] font-bold hover:text-white py-3 bg-transparent border border-[#3F3F46] rounded-xl transition-all hover:bg-[#27272A]"
        >
          Disconnect
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
