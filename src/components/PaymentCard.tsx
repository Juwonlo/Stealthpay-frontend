
import React from 'react';
import { Copy } from 'lucide-react';
import type { Payment } from '../types';

interface PaymentCardProps {
  payment: Payment;
  actionLabel?: string;
  actionDisabled?: boolean;
  actionPending?: boolean;
  onAction?: () => void;
}

const PaymentCard: React.FC<PaymentCardProps> = ({
  payment,
  actionLabel = 'Claim',
  actionDisabled = false,
  actionPending = false,
  onAction,
}) => {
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
    <div className="flex flex-col gap-4 rounded-xl border border-[#3F3F46] border-l-4 border-l-[#8B5CF6] bg-[#27272A] p-5 transition-all hover:-translate-y-0.5 hover:shadow-[0_0_20px_rgba(139,92,246,0.1)] md:flex-row md:items-center md:gap-6">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold text-white ${getTokenBg(payment.token)}`}>
          {getTokenIcon(payment.token)}
        </div>
        <div>
          <div className="text-lg font-bold sm:text-xl">
            {payment.amount} <span className="text-[#A1A1AA] font-normal text-base">{payment.token}</span>
          </div>
          <div className="text-xs text-[#71717A]">Approx. {payment.usdValue} USD</div>
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <div className="text-[10px] font-bold text-[#71717A] uppercase mb-1">Sender</div>
        <div className="flex items-center gap-2 text-sm mono min-w-0">
          <span className="truncate">{payment.sender}</span>
          <Copy size={14} className="shrink-0 text-[#71717A] cursor-pointer hover:text-[#8B5CF6] transition-colors" />
        </div>
        <div className="flex items-center gap-1.5 mt-2 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full w-fit">
          <div className="w-1.5 h-1.5 rounded-full bg-[#8B5CF6]" />
          <span className="text-[10px] font-bold text-[#8B5CF6] uppercase">Stealth</span>
        </div>
      </div>

      <div className="md:shrink-0">
        <button
          onClick={onAction}
          disabled={actionDisabled || actionPending}
          className="w-full rounded-lg bg-[#8B5CF6] px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[#7C3AED] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 md:w-auto"
        >
          {actionPending ? 'Processing...' : actionLabel}
        </button>
      </div>
    </div>
  );
};

export default PaymentCard;
