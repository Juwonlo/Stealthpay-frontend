
import React, { useState } from 'react';
import { Shield, Copy, CheckCircle, ArrowRight } from 'lucide-react';
import { Page } from '../types';

interface SetupPageProps {
  onNavigate: (page: Page) => void;
}

const SetupPage: React.FC<SetupPageProps> = ({ onNavigate }) => {
  const [keysGenerated, setKeysGenerated] = useState(false);
  
  const spendingKey = '0x4f2a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a';
  const viewingKey = '0x9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b';

  return (
    <div className="min-h-screen bg-[#18181B] flex items-center justify-center p-8">
      <div className="w-full max-w-[680px]">
        <div className="text-center mb-10">
          <div className="w-14 h-14 bg-gradient-to-br from-[#8B5CF6] to-[#6366F1] rounded-2xl flex items-center justify-center text-white mx-auto mb-4">
            <Shield size={32} />
          </div>
          <h1 className="text-3xl font-bold">StealthPay</h1>
        </div>

        <div className="mb-10">
          <div className="flex justify-between items-end mb-2">
            <div className="text-xs font-bold text-[#8B5CF6] uppercase tracking-wider">Step 1 of 3</div>
            <div className="text-sm text-[#A1A1AA]">Account Security</div>
          </div>
          <div className="h-2 bg-[#3F3F46] rounded-full overflow-hidden">
            <div className="h-full bg-[#8B5CF6] transition-all" style={{ width: '33%' }} />
          </div>
        </div>

        <div className="bg-[#27272A] border border-[#3F3F46] rounded-2xl p-10">
          <h2 className="text-2xl font-bold mb-4 text-center">Generate Stealth Keys</h2>
          <p className="text-[#A1A1AA] text-center mb-10 leading-relaxed">
            To enable anonymous payments, we need to generate your unique cryptographic keys. 
            These keys are used to verify and sign transactions without exposing your identity.
          </p>

          {!keysGenerated ? (
            <button 
              onClick={() => setKeysGenerated(true)}
              className="w-full py-5 bg-[#8B5CF6] text-white rounded-xl font-bold text-lg hover:bg-[#7C3AED] transition-all animate-glow flex items-center justify-center gap-3"
            >
              🔑 Generate Keys
            </button>
          ) : (
            <div className="space-y-6">
              <div className="bg-[#18181B] border border-[#3F3F46] rounded-xl p-5">
                <div className="text-[10px] font-bold text-[#71717A] uppercase tracking-wider mb-3">Secret Spending Key</div>
                <div className="flex items-center gap-4">
                  <code className="flex-1 text-xs text-[#8B5CF6] break-all mono">{spendingKey}</code>
                  <button className="flex items-center gap-2 px-3 py-1.5 bg-[#27272A] border border-[#3F3F46] rounded-lg text-[10px] font-bold hover:bg-[#3F3F46] transition-colors">
                    <Copy size={16} /> COPY
                  </button>
                </div>
              </div>

              <div className="bg-[#18181B] border border-[#3F3F46] rounded-xl p-5">
                <div className="text-[10px] font-bold text-[#71717A] uppercase tracking-wider mb-3">Secret Viewing Key</div>
                <div className="flex items-center gap-4">
                  <code className="flex-1 text-xs text-[#8B5CF6] break-all mono">{viewingKey}</code>
                  <button className="flex items-center gap-2 px-3 py-1.5 bg-[#27272A] border border-[#3F3F46] rounded-lg text-[10px] font-bold hover:bg-[#3F3F46] transition-colors">
                    <Copy size={16} /> COPY
                  </button>
                </div>
              </div>

              <div className="flex gap-4 p-5 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                <div className="text-2xl pt-1">⚠️</div>
                <div>
                  <div className="text-sm font-bold text-amber-500 mb-1">Critical Security Warning</div>
                  <p className="text-xs text-[#D4D4D8] leading-relaxed">
                    Save these keys securely (e.g., in a password manager). They cannot be recovered, and losing them means losing access to your funds forever.
                  </p>
                </div>
              </div>

              <button 
                onClick={() => onNavigate('send')}
                className="w-full py-4 bg-[#8B5CF6] text-white rounded-xl font-bold text-lg hover:bg-[#7C3AED] transition-all flex items-center justify-center gap-2"
              >
                Next Step <ArrowRight size={20} />
              </button>
            </div>
          )}

          <div className="text-center mt-6 text-xs text-[#71717A] italic">
            Keys are generated locally in your browser.
          </div>
        </div>

        <div className="flex items-center justify-between mt-8">
          <button 
            onClick={() => onNavigate('landing')}
            className="text-sm font-medium text-[#A1A1AA] hover:text-white transition-colors"
          >
            Cancel
          </button>
          <div className="flex items-center gap-6 text-[13px] text-[#71717A]">
            <a href="#" className="hover:text-[#8B5CF6] transition-colors">Security Protocol</a>
            <a href="#" className="hover:text-[#8B5CF6] transition-colors">Help Center</a>
            <a href="#" className="hover:text-[#8B5CF6] transition-colors">Privacy Policy</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SetupPage;
