
import React from 'react';
import { Shield, Sparkles, Send, Inbox, ArrowLeft, Copy, Lock, Eye } from 'lucide-react';
import { Page } from '../types';

interface StyleGuidePageProps {
  onNavigate: (page: Page) => void;
}

const StyleGuidePage: React.FC<StyleGuidePageProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-[#18181B] p-8 lg:p-16">
      <header className="max-w-6xl mx-auto mb-16 flex items-center justify-between">
        <div>
          <button 
            onClick={() => onNavigate('overview')}
            className="flex items-center gap-2 text-sm text-[#71717A] hover:text-white mb-4 transition-colors font-bold uppercase tracking-widest"
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
          <h1 className="text-5xl font-bold mb-2">Design System</h1>
          <p className="text-[#A1A1AA] text-lg font-medium">The visual language of private digital finance.</p>
        </div>
        <div className="w-16 h-16 bg-gradient-to-br from-[#8B5CF6] to-[#6366F1] rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-indigo-500/20">
          <Shield size={32} strokeWidth={2.5} />
        </div>
      </header>

      <div className="max-w-6xl mx-auto space-y-24">
        {/* Colors Section */}
        <section>
          <div className="flex items-center gap-3 mb-8">
            <h2 className="text-2xl font-bold">Brand Palette</h2>
            <div className="h-px flex-1 bg-[#3F3F46]" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
            <ColorSwatch color="#8B5CF6" label="Stealth Purple" sub="Primary Brand" />
            <ColorSwatch color="#18181B" label="Zinc 900" sub="Background" />
            <ColorSwatch color="#27272A" label="Zinc 800" sub="Card Surface" />
            <ColorSwatch color="#10B981" label="Emerald 500" sub="Success / Safe" />
            <ColorSwatch color="#3B82F6" label="Blue 500" sub="Information" />
          </div>
        </section>

        {/* Typography Section */}
        <section>
          <div className="flex items-center gap-3 mb-8">
            <h2 className="text-2xl font-bold">Typography</h2>
            <div className="h-px flex-1 bg-[#3F3F46]" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="space-y-6">
              <h3 className="text-xs font-bold text-[#71717A] uppercase tracking-widest">UI Font: Inter</h3>
              <div className="space-y-4">
                <p className="text-5xl font-bold tracking-tight">The quick brown fox</p>
                <p className="text-3xl font-semibold">The quick brown fox</p>
                <p className="text-lg text-[#A1A1AA]">Modern, readable, and professional interface typeface used for all navigation and content.</p>
              </div>
            </div>
            <div className="space-y-6">
              <h3 className="text-xs font-bold text-[#71717A] uppercase tracking-widest">Data Font: JetBrains Mono</h3>
              <div className="space-y-4 bg-[#09090B] p-8 rounded-2xl border border-[#3F3F46]">
                <p className="text-2xl mono text-[#8B5CF6]">0x71c35b882A...3a4E</p>
                <p className="text-sm mono text-[#A1A1AA]">transaction_hash: 8f2b3e...</p>
                <p className="text-xs text-[#71717A] leading-relaxed">High-precision monospaced font for addresses, hashes, and cryptographic keys ensuring maximum clarity.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Components Section */}
        <section>
          <div className="flex items-center gap-3 mb-8">
            <h2 className="text-2xl font-bold">Interactive Components</h2>
            <div className="h-px flex-1 bg-[#3F3F46]" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            <div className="space-y-6">
              <h3 className="text-xs font-bold text-[#71717A] uppercase tracking-widest">Buttons</h3>
              <div className="flex flex-col gap-4">
                <button className="px-6 py-3 bg-[#8B5CF6] text-white rounded-xl font-bold shadow-lg shadow-indigo-500/20 hover:bg-[#7C3AED] transition-all">Primary Action</button>
                <button className="px-6 py-3 bg-[#27272A] border border-[#3F3F46] text-white rounded-xl font-bold hover:bg-[#3F3F46] transition-all">Secondary Action</button>
                <button className="px-6 py-3 bg-transparent border border-[#8B5CF6] text-[#8B5CF6] rounded-xl font-bold hover:bg-[#8B5CF6]/10 transition-all">Outlined Action</button>
              </div>
            </div>
            <div className="space-y-6">
              <h3 className="text-xs font-bold text-[#71717A] uppercase tracking-widest">Status Badges</h3>
              <div className="flex flex-wrap gap-3">
                <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[10px] font-bold uppercase tracking-widest rounded-full">Confirmed</span>
                <span className="px-3 py-1 bg-[#8B5CF6]/10 border border-[#8B5CF6]/20 text-[#8B5CF6] text-[10px] font-bold uppercase tracking-widest rounded-full flex items-center gap-1">
                  <Lock size={10} /> Stealth
                </span>
                <span className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-500 text-[10px] font-bold uppercase tracking-widest rounded-full">Relayed</span>
              </div>
            </div>
            <div className="space-y-6">
              <h3 className="text-xs font-bold text-[#71717A] uppercase tracking-widest">Inputs</h3>
              <div className="space-y-4">
                <div className="bg-[#18181B] border border-[#3F3F46] rounded-xl p-3 focus-within:border-[#8B5CF6] transition-all">
                  <input type="text" placeholder="Default Input" className="w-full bg-transparent focus:outline-none text-sm" />
                </div>
                <div className="bg-[#18181B] border-2 border-[#8B5CF6] rounded-xl p-3 shadow-[0_0_15px_rgba(139,92,246,0.1)]">
                   <input type="text" defaultValue="Focused State" className="w-full bg-transparent focus:outline-none text-sm font-bold" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Effects Section */}
        <section className="pb-24">
          <div className="flex items-center gap-3 mb-8">
            <h2 className="text-2xl font-bold">Visual Effects</h2>
            <div className="h-px flex-1 bg-[#3F3F46]" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-[#27272A] border border-[#3F3F46] rounded-3xl p-12 flex flex-col items-center justify-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-[#8B5CF6]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="w-24 h-24 bg-[#8B5CF6] rounded-full blur-[40px] opacity-20 animate-glow mb-8" />
              <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#8B5CF6] animate-pulse">Stealth Glow Effect</p>
            </div>
            <div className="bg-gradient-to-br from-[#8B5CF6] to-[#6366F1] rounded-3xl p-12 text-white shadow-2xl shadow-indigo-500/30">
              <h3 className="text-3xl font-bold mb-4">Brand Gradient</h3>
              <p className="text-white/80 leading-relaxed mb-6">Our signature dual-purple gradient represents the secure flow of data through the privacy relay.</p>
              <div className="flex gap-2">
                <div className="w-10 h-10 rounded-lg bg-white/20 backdrop-blur flex items-center justify-center"><Send size={20} /></div>
                <div className="w-10 h-10 rounded-lg bg-white/20 backdrop-blur flex items-center justify-center"><Inbox size={20} /></div>
                <div className="w-10 h-10 rounded-lg bg-white/20 backdrop-blur flex items-center justify-center"><Eye size={20} /></div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

const ColorSwatch: React.FC<{ color: string; label: string; sub: string }> = ({ color, label, sub }) => (
  <div className="space-y-3">
    <div 
      className="h-32 rounded-2xl border border-[#3F3F46] shadow-xl group cursor-pointer relative overflow-hidden" 
      style={{ backgroundColor: color }}
    >
      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
        <Copy size={20} className="text-white" />
      </div>
    </div>
    <div>
      <div className="text-sm font-bold">{label}</div>
      <div className="text-[10px] font-bold text-[#71717A] uppercase mono">{color}</div>
      <div className="text-[10px] text-[#A1A1AA] mt-0.5">{sub}</div>
    </div>
  </div>
);

export default StyleGuidePage;
