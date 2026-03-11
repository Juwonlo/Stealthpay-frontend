
import React, { useState } from 'react';
import { Shield, Lock } from 'lucide-react';
import type { Page, Token } from '../types';

interface PaymentLinkPageProps {
  onNavigate: (page: Page) => void;
}

const PaymentLinkPage: React.FC<PaymentLinkPageProps> = ({ onNavigate }) => {
  const [amount, setAmount] = useState('0.00');
  const [selectedToken, setSelectedToken] = useState<Token>('USDC');

  return (
    <div className="min-h-screen bg-[#18181B] flex items-center justify-center p-8">
      <div className="w-full max-w-[560px] text-center">
        <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 text-[#8B5CF6] px-5 py-2 rounded-full text-xs font-bold mb-8 uppercase tracking-widest">
           🔒 Stealth Protocol Active
        </div>

        <div className="relative inline-flex mb-8">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#6366F1] border-4 border-[#27272A]" />
          <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-[#8B5CF6] border-4 border-[#18181B] rounded-full flex items-center justify-center text-white">
            <Shield size={16} />
          </div>
        </div>

        <h1 className="text-3xl font-bold mb-10 leading-tight">
          Send a private payment to<br />
          <span className="bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] bg-clip-text text-transparent">@the_privacy_advocate</span>
        </h1>

        <div className="bg-[#27272A] border border-[#3F3F46] rounded-2xl p-8 text-left shadow-2xl">
          <div className="mb-8">
            <label className="text-[11px] font-bold text-[#71717A] uppercase tracking-widest block mb-3">Amount to Send</label>
            <div className="flex items-center gap-4 bg-[#18181B] border-2 border-[#3F3F46] rounded-xl p-4 focus-within:border-[#8B5CF6] transition-all">
              <input 
                type="text"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="flex-1 bg-transparent text-5xl font-bold mono focus:outline-none"
                placeholder="0.00"
              />
              <span className="text-xl font-bold text-[#71717A] uppercase">USD</span>
            </div>
          </div>

          <div className="mb-10">
            <label className="text-[11px] font-bold text-[#71717A] uppercase tracking-widest block mb-3">Select Asset</label>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => setSelectedToken('USDC')}
                className={`flex items-center justify-center gap-3 p-4 rounded-xl font-bold transition-all border-2 ${
                  selectedToken === 'USDC' 
                  ? 'bg-indigo-500/10 border-[#8B5CF6] text-white' 
                  : 'bg-[#18181B] border-[#3F3F46] text-[#A1A1AA] hover:border-[#8B5CF6]'
                }`}
              >
                <div className="w-6 h-6 rounded-full bg-[#3B82F6] flex items-center justify-center text-xs text-white">$</div>
                USDC
              </button>
              <button 
                onClick={() => setSelectedToken('ETH')}
                className={`flex items-center justify-center gap-3 p-4 rounded-xl font-bold transition-all border-2 ${
                  selectedToken === 'ETH' 
                  ? 'bg-indigo-500/10 border-[#8B5CF6] text-white' 
                  : 'bg-[#18181B] border-[#3F3F46] text-[#A1A1AA] hover:border-[#8B5CF6]'
                }`}
              >
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#627EEA] to-[#8B92F0] flex items-center justify-center text-xs text-white">Ξ</div>
                ETH
              </button>
            </div>
          </div>

          <div className="bg-[#18181B] rounded-xl p-4 space-y-2 mb-8">
            <div className="flex justify-between text-sm">
              <span className="text-[#A1A1AA]">Network Fee</span>
              <span className="font-bold">~0.0024 ETH</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#A1A1AA]">Privacy Relay</span>
              <span className="text-[#10B981] font-bold">Encrypted</span>
            </div>
          </div>

          <button className="w-full py-5 bg-[#8B5CF6] text-white rounded-xl font-bold text-lg hover:bg-[#7C3AED] transition-all transform hover:-translate-y-1 animate-glow flex items-center justify-center gap-2">
            <Shield size={20} /> Send Privately
          </button>

          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#A1A1AA]">
            <Lock size={16} /> Recipient will receive funds via a stealth address to maintain privacy.
          </div>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-sm text-[#71717A] cursor-pointer hover:text-white transition-colors" onClick={() => onNavigate('landing')}>
          <Shield size={16} /> Powered by <strong>StealthPay</strong>
        </div>
      </div>
    </div>
  );
};

export default PaymentLinkPage;
