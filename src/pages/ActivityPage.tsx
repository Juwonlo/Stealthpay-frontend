
import React from 'react';
import { Clock, Filter, Download, ExternalLink } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { Page } from '../types';

const ActivityPage: React.FC<{ onNavigate: (page: Page) => void }> = ({ onNavigate }) => {
  const activities = [
    { id: '1', type: 'Received', amount: '+2,500 USDC', date: 'Oct 24, 2023', status: 'Shielded', sender: 'vitalik.eth' },
    { id: '2', type: 'Sent', amount: '-0.5 ETH', date: 'Oct 23, 2023', status: 'Shielded', sender: '0x3f1...b2' },
    { id: '3', type: 'Swapped', amount: '1,000 MATIC', date: 'Oct 22, 2023', status: 'Public', sender: 'Relayer' },
  ];

  return (
    <div className="flex min-h-screen bg-[#18181B]">
      <Sidebar currentPage="activity" onNavigate={onNavigate} />
      <main className="flex-1 p-8">
        <header className="flex justify-between items-start mb-10">
          <div>
            <h1 className="text-4xl font-bold mb-2">Activity</h1>
            <p className="text-[#A1A1AA] text-sm font-medium">History of your private and public interactions.</p>
          </div>
          <div className="flex gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-[#27272A] border border-[#3F3F46] rounded-xl text-sm font-bold hover:bg-[#3F3F46]">
              <Filter size={18} /> Filter
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-[#27272A] border border-[#3F3F46] rounded-xl text-sm font-bold hover:bg-[#3F3F46]">
              <Download size={18} /> Export
            </button>
          </div>
        </header>

        <div className="space-y-4">
          {activities.map((act) => (
            <div key={act.id} className="bg-[#27272A] border border-[#3F3F46] p-5 rounded-2xl flex items-center justify-between hover:border-[#8B5CF6] transition-all">
              <div className="flex items-center gap-5">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${act.type === 'Received' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-blue-500/10 text-blue-500'}`}>
                  <Clock size={24} />
                </div>
                <div>
                  <div className="font-bold flex items-center gap-2">
                    {act.type} {act.amount}
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${act.status === 'Shielded' ? 'bg-[#8B5CF6]/10 text-[#8B5CF6]' : 'bg-gray-500/10 text-gray-500'}`}>
                      {act.status}
                    </span>
                  </div>
                  <div className="text-xs text-[#71717A] mt-1">{act.sender} • {act.date}</div>
                </div>
              </div>
              <button className="p-3 text-[#71717A] hover:text-[#8B5CF6] transition-colors">
                <ExternalLink size={20} />
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default ActivityPage;
