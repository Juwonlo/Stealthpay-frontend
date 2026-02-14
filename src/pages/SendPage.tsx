
import React, { useState } from 'react';
import { ChevronDown, UserPlus, QrCode, Lock, Shield } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { Page, Token } from '../types';

interface SendPageProps {
  onNavigate: (page: Page) => void;
}

const SendPage: React.FC<SendPageProps> = ({ onNavigate }) => {
  const [amount, setAmount] = useState('1,200.00');
  const [token, setToken] = useState<Token>('USDC');
  const [stealthMode, setStealthMode] = useState(true);
  const [recipientAddress, setRecipientAddress] = useState('');

  return (
    <div className="flex min-h-screen bg-[#18181B]">
      <Sidebar currentPage="send" onNavigate={onNavigate} />

      <main className="flex-1 p-8 overflow-y-auto">
        {/* Header */}
        <header className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-1">Send Private Payment</h1>
            <div className="text-sm text-[#A1A1AA]">Balance: <span className="text-white font-medium">12,450.00 USDC</span></div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-[#27272A] border border-[#3F3F46] rounded-lg text-xs">
              <div className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse-slow" />
              <span className="text-[#A1A1AA]">MAINNET CONNECTED</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#6366F1]" />
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8">
          <div className="space-y-6">
            {/* Amount Form */}
            <div className="bg-[#27272A] border border-[#3F3F46] rounded-2xl p-6">
              <label className="text-[10px] font-bold text-[#71717A] uppercase tracking-widest block mb-4">You Send</label>
              <div className="flex items-center gap-4">
                <input 
                  type="text"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="flex-1 bg-transparent text-5xl font-bold mono focus:outline-none"
                  placeholder="0.00"
                />
                <button className="flex items-center gap-2 px-4 py-3 bg-[#18181B] border border-[#3F3F46] rounded-lg font-bold hover:border-[#8B5CF6] transition-colors">
                  <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-xs text-white">
                    {token === 'USDC' ? '$' : 'Ξ'}
                  </div>
                  <span>{token}</span>
                  <ChevronDown size={20} className="text-[#71717A]" />
                </button>
              </div>
              <div className="mt-2 text-sm text-[#71717A]">≈ ${amount} USD</div>
            </div>

            {/* Recipient Form */}
            <div className="bg-[#27272A] border border-[#3F3F46] rounded-2xl p-6">
              <label className="text-[10px] font-bold text-[#71717A] uppercase tracking-widest block mb-4">Recipient Address</label>
              <div className="flex items-center bg-[#18181B] border border-[#3F3F46] rounded-xl overflow-hidden focus-within:border-[#8B5CF6] focus-within:ring-4 focus-within:ring-indigo-500/10 transition-all">
                <div className="px-4 py-4 text-[#71717A] bg-[#27272A] font-medium">@</div>
                <input 
                  type="text"
                  value={recipientAddress}
                  onChange={(e) => setRecipientAddress(e.target.value)}
                  className="flex-1 bg-transparent px-4 py-4 text-sm mono focus:outline-none"
                  placeholder="ENS domain or wallet address (0x...)"
                />
              </div>
              <div className="mt-4 flex gap-4">
                <button className="flex items-center gap-2 px-3 py-1.5 border border-[#3F3F46] text-[#A1A1AA] rounded-lg text-[10px] font-bold hover:bg-[#27272A] hover:text-white transition-all uppercase">
                  <UserPlus size={16} /> Add to Contacts
                </button>
                <button className="flex items-center gap-2 px-3 py-1.5 border border-[#3F3F46] text-[#A1A1AA] rounded-lg text-[10px] font-bold hover:bg-[#27272A] hover:text-white transition-all uppercase">
                  <QrCode size={16} /> Scan QR
                </button>
              </div>
            </div>

            {/* Privacy Note */}
            <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4 flex gap-4">
              <div className="text-xl">ℹ️</div>
              <div>
                <div className="text-sm font-bold text-[#6366F1] mb-1">Privacy Note</div>
                <p className="text-xs text-[#D4D4D8] leading-relaxed">
                  Payments are routed through the StealthPay Privacy Relay. Your transaction history remains encrypted and visible only to you and the recipient.
                </p>
              </div>
            </div>
          </div>

          {/* Transaction Summary Sidebar */}
          <aside className="bg-[#27272A] border border-[#3F3F46] rounded-2xl p-6 h-fit sticky top-8">
            <h3 className="text-lg font-bold mb-6">Transaction Summary</h3>
            
            <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4 flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#8B5CF6] rounded-lg flex items-center justify-center text-white">
                  <Lock size={20} />
                </div>
                <div>
                  <div className="text-sm font-bold">Stealth Mode</div>
                  <div className="text-[10px] font-bold text-[#8B5CF6] uppercase">Fully Anonymous</div>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={stealthMode}
                  onChange={(e) => setStealthMode(e.target.checked)} 
                  className="sr-only peer" 
                />
                <div className="w-12 h-6 bg-[#3F3F46] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[3px] after:left-[3px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-[18px] after:w-[18px] after:transition-all peer-checked:bg-[#8B5CF6]"></div>
              </label>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-[#A1A1AA]">Estimated Gas Fee</span>
                <span className="font-medium">0.0024 ETH ($4.82)</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#A1A1AA]">Privacy Relay Fee</span>
                <span className="font-medium">2.50 USDC</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#A1A1AA]">Relayer Priority</span>
                <span className="text-[#8B5CF6] font-bold uppercase text-[10px] bg-indigo-500/10 px-2 py-0.5 rounded">Instant</span>
              </div>
            </div>

            <div className="bg-[#18181B] rounded-xl p-5 mb-6 text-center">
              <div className="text-xs text-[#71717A] mb-2 uppercase tracking-widest font-bold">Total Amount</div>
              <div className="text-3xl font-bold text-[#8B5CF6] mb-1">1,202.50 USDC</div>
              <div className="text-sm text-[#A1A1AA]">+ 0.0024 ETH</div>
            </div>

            <button className="w-full py-4 bg-[#8B5CF6] text-white rounded-xl font-bold text-lg hover:bg-[#7C3AED] transition-all transform hover:-translate-y-1 animate-glow shadow-2xl mb-4">
              Send Private Payment →
            </button>

            <div className="text-[10px] font-bold text-[#71717A] text-center uppercase tracking-widest mb-6">Secured by Zero-Knowledge Proofs</div>

            <div className="bg-[#18181B] border border-[#3F3F46] rounded-xl p-4 space-y-3">
              <div className="text-[10px] font-bold text-[#71717A] uppercase mb-1">Network Status</div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#10B981]" />
                <span className="text-xs font-medium">Ethereum Mainnet</span>
                <span className="ml-auto text-xs text-[#71717A]">12ms</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#10B981]" />
                <span className="text-xs font-medium">Stealth Relay v2</span>
                <span className="ml-auto text-xs text-[#10B981]">Active</span>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};

export default SendPage;
