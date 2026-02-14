
import React from 'react';
import { Copy } from 'lucide-react';
import { Payment } from '../types';

interface PaymentCardProps {
  payment: Payment;
}

const PaymentCard: React.FC<PaymentCardProps> = ({ payment }) => {
  const getTokenIcon = (token: string) => {
    switch (token) {
      case 'USDC': return '$';
      case 'ETH': return 'Ξ';
      case 'MATIC': return '◆';
      default: return '●';
    }
  };

  const getTokenBg = (token: string) => {
    switch (token) {
      case 'USDC': return 'bg-[#3B82F6]';
      case 'ETH': return 'bg-gradient-to-br from-[#627EEA] to-[#8B92F0]';
      case 'MATIC': return 'bg-[#8247E5]';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="flex items-center gap-6 bg-[#27272A] border border-[#3F3F46] border-l-4 border-l-[#8B5CF6] rounded-xl p-5 transition-all hover:-translate-y-0.5 hover:shadow-[0_0_20px_rgba(139,92,246,0.1)]">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold text-white ${getTokenBg(payment.token)}`}>
          {getTokenIcon(payment.token)}
        </div>
        <div>
          <div className="text-xl font-bold">
            {payment.amount} <span className="text-[#A1A1AA] font-normal text-base">{payment.token}</span>
          </div>
          <div className="text-xs text-[#71717A]">Approx. {payment.usdValue} USD</div>
        </div>
      </div>

      <div className="flex-1">
        <div className="text-[10px] font-bold text-[#71717A] uppercase mb-1">Sender</div>
        <div className="flex items-center gap-2 text-sm mono">
          {payment.sender}
          <Copy size={14} className="text-[#71717A] cursor-pointer hover:text-[#8B5CF6] transition-colors" />
        </div>
        <div className="flex items-center gap-1.5 mt-2 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full w-fit">
          <div className="w-1.5 h-1.5 rounded-full bg-[#8B5CF6]" />
          <span className="text-[10px] font-bold text-[#8B5CF6] uppercase">Stealth</span>
        </div>
      </div>

      <div>
        <button className="px-6 py-2.5 bg-[#8B5CF6] text-white rounded-lg text-sm font-semibold hover:bg-[#7C3AED] transition-all transform active:scale-95">
          Claim
        </button>
      </div>
    </div>
  );
};

export default PaymentCard;
