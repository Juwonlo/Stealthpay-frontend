
import React from 'react';
import { ChevronDown, Shield } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import PaymentCard from '../components/PaymentCard';
import { Page, Payment } from '../types';

interface InboxPageProps {
  onNavigate: (page: Page) => void;
}

const InboxPage: React.FC<InboxPageProps> = ({ onNavigate }) => {
  const payments: Payment[] = [
    { id: '1', amount: '2,500.00', token: 'USDC', sender: 'vitalik.eth', status: 'stealth', usdValue: '2,500.00' },
    { id: '2', amount: '1.42', token: 'ETH', sender: '0x8a2...fE21', status: 'stealth', usdValue: '3,408.00' },
    { id: '3', amount: '12,000.00', token: 'MATIC', sender: 'metamask.eth', status: 'stealth', usdValue: '6,542.00' },
    { id: '4', amount: '500.00', token: 'USDC', sender: '0x3f1...b902', status: 'stealth', usdValue: '500.00' },
  ];

  return (
    <div className="flex min-h-screen bg-[#18181B]">
      <Sidebar currentPage="inbox" onNavigate={onNavigate} />

      <main className="flex-1 p-8 overflow-y-auto">
        {/* Header */}
        <header className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-1">Inbox</h1>
            <p className="text-[#A1A1AA] text-sm font-medium">Manage your private incoming payments</p>
          </div>
          <button className="px-6 py-2.5 bg-[#8B5CF6] text-white rounded-lg font-bold hover:bg-[#7C3AED] transition-all transform active:scale-95 shadow-lg shadow-indigo-500/20">
            + New Request
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="bg-gradient-to-br from-[#8B5CF6] to-[#6366F1] rounded-2xl p-6 min-w-[300px] shadow-xl shadow-indigo-500/10">
                <div className="text-xs font-bold text-white/80 uppercase tracking-widest mb-2">Total Claimable</div>
                <div className="text-4xl font-bold">$12,450.00</div>
              </div>
              <div className="flex gap-2 self-end">
                <button className="px-5 py-2.5 bg-[#27272A] border border-[#3F3F46] rounded-lg text-sm font-medium hover:bg-[#3F3F46] transition-all">All Payments</button>
                <button className="px-5 py-2.5 border border-[#3F3F46] rounded-lg text-sm font-medium text-[#A1A1AA] hover:bg-[#27272A] transition-all">Pending</button>
                <button className="px-5 py-2.5 border border-[#3F3F46] rounded-lg text-sm font-medium text-[#A1A1AA] hover:bg-[#27272A] transition-all">Claimed</button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button className="px-4 py-2.5 bg-[#27272A] border border-[#3F3F46] rounded-lg text-sm font-medium flex items-center gap-2 hover:border-[#8B5CF6] transition-colors">
                All Tokens <ChevronDown size={16} className="text-[#71717A]" />
              </button>
              <button className="px-4 py-2.5 bg-[#27272A] border border-[#3F3F46] rounded-lg text-sm font-medium flex items-center gap-2 hover:border-[#8B5CF6] transition-colors">
                Recent <ChevronDown size={16} className="text-[#71717A]" />
              </button>
              <div className="flex-1 bg-[#27272A] border border-[#3F3F46] rounded-lg flex items-center px-4 overflow-hidden focus-within:border-[#8B5CF6] transition-colors">
                <input 
                  type="text" 
                  placeholder="Search address..." 
                  className="w-full bg-transparent py-2.5 text-sm focus:outline-none" 
                />
              </div>
            </div>

            <div className="flex flex-col gap-4">
              {payments.map((p) => (
                <PaymentCard key={p.id} payment={p} />
              ))}
            </div>

            {/* Recent Activity Table */}
            <div className="mt-8">
              <h3 className="text-xs font-bold text-[#71717A] uppercase tracking-widest mb-4">Recent Activity</h3>
              <div className="bg-[#27272A] border border-[#3F3F46] rounded-xl overflow-hidden">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-[#18181B] border-b border-[#3F3F46]">
                      <th className="px-4 py-3 text-xs font-bold text-[#71717A] uppercase">Transaction</th>
                      <th className="px-4 py-3 text-xs font-bold text-[#71717A] uppercase">Type</th>
                      <th className="px-4 py-3 text-xs font-bold text-[#71717A] uppercase">Amount</th>
                      <th className="px-4 py-3 text-xs font-bold text-[#71717A] uppercase">Date</th>
                      <th className="px-4 py-3 text-xs font-bold text-[#71717A] uppercase text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#3F3F46]">
                    {[
                      { tx: 'Claimed 100 USDC', type: 'received', amt: '100.00 USDC', date: '2 hours ago' },
                      { tx: 'Sent 0.5 ETH', type: 'transfer', amt: '0.50 ETH', date: '5 hours ago' }
                    ].map((row, idx) => (
                      <tr key={idx} className="hover:bg-[#18181B]/50 transition-colors">
                        <td className="px-4 py-4 text-sm font-medium">{row.tx}</td>
                        <td className="px-4 py-4">
                          <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${row.type === 'received' ? 'bg-emerald-500/10 text-[#10B981]' : 'bg-blue-500/10 text-[#3B82F6]'}`}>
                            {row.type === 'received' ? 'Received' : 'Transfer'}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm font-medium">{row.amt}</td>
                        <td className="px-4 py-4 text-sm text-[#71717A]">{row.date}</td>
                        <td className="px-4 py-4 text-right">
                          <a href="#" className="text-xs text-[#8B5CF6] hover:underline font-bold">View Hash</a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Security Stats Sidebar */}
          <aside className="bg-[#27272A] border border-[#3F3F46] rounded-2xl p-6 h-fit sticky top-8">
            <h3 className="text-lg font-bold mb-6">Security Stats</h3>
            
            <div className="bg-[#18181B] rounded-xl p-5 mb-6">
              <div className="text-[10px] font-bold text-[#71717A] uppercase tracking-wider mb-3">Privacy Score</div>
              <div className="h-2 bg-[#3F3F46] rounded-full overflow-hidden mb-3">
                <div className="h-full bg-gradient-to-r from-[#8B5CF6] to-[#10B981]" style={{ width: '85%' }} />
              </div>
              <div className="text-3xl font-bold text-[#10B981] mb-1">85%</div>
              <div className="text-xs text-[#A1A1AA]">Highly secure transactions</div>
            </div>

            <div className="flex flex-col gap-4 mb-8">
              <div className="flex justify-between items-center text-sm">
                <span className="text-[#A1A1AA]">Mixer Status</span>
                <div className="flex items-center gap-2 font-bold">
                  <div className="w-2 h-2 rounded-full bg-[#10B981]" />
                  <span>Active</span>
                </div>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-[#A1A1AA]">Total Hidden</span>
                <span className="font-bold font-medium">$45,200.00</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-[#A1A1AA]">Shielded UTXOs</span>
                <span className="font-bold">42</span>
              </div>
            </div>

            <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-5 text-center">
              <div className="text-[#8B5CF6] mb-3 flex justify-center">
                <Shield size={32} />
              </div>
              <div className="text-sm font-bold mb-2">Enhanced Privacy</div>
              <p className="text-xs text-[#A1A1AA] leading-relaxed mb-4">
                Your IP and identity are masked using StealthPay Protocol.
              </p>
              <a href="#" className="text-xs text-[#8B5CF6] hover:underline font-bold">Learn More</a>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};

export default InboxPage;
