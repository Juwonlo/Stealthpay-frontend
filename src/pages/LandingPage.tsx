
import React from 'react';
import { Shield, Zap, Wallet, Eye, CheckCircle, Lock } from 'lucide-react';
import FeatureCard from '../components/FeatureCard';
import type { Page } from '../types';

interface LandingPageProps {
  onNavigate: (page: Page) => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  return (
    <div className="bg-[#18181B] min-h-screen">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-[#18181B]/80 backdrop-blur-md border-b border-[#3F3F46]">
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-[#8B5CF6] to-[#6366F1] rounded-lg flex items-center justify-center text-white">
              <Shield size={24} />
            </div>
            <span className="text-xl font-bold tracking-tight">Stealth<span className="text-[#8B5CF6]">Pay</span></span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-[#A1A1AA]">
            <a href="#" className="hover:text-white transition-colors">Features</a>
            <a href="#" className="hover:text-white transition-colors">How It Works</a>
            <a href="#" className="hover:text-white transition-colors">Developers</a>
            <a href="#" className="hover:text-white transition-colors">Pricing</a>
          </div>
          <button 
            onClick={() => onNavigate('overview')}
            className="px-6 py-2.5 bg-[#8B5CF6] text-white rounded-lg font-semibold hover:bg-[#7C3AED] transition-all transform active:scale-95 shadow-lg shadow-indigo-500/20"
          >
            Launch App
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-8 py-20 lg:py-32 flex flex-col lg:flex-row items-center gap-20">
        <div className="flex-1 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 text-[#8B5CF6] px-4 py-1.5 rounded-full text-xs font-semibold mb-8">
            <span className="w-2 h-2 rounded-full bg-[#8B5CF6]"></span>
            NEW: V2 PROTOCOL LIVE
          </div>
          <h1 className="text-5xl lg:text-7xl font-bold mb-6 leading-[1.1]">
            Private<br />
            <span className="bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] bg-clip-text text-transparent">Payments</span>,<br />
            Simplified.
          </h1>
          <p className="text-[#D4D4D8] text-lg lg:text-xl mb-10 max-w-xl mx-auto lg:mx-0 leading-relaxed">
            The most secure way to send and receive digital assets without revealing your transaction history. Fast, private, and non-custodial finance for the modern web.
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
            <button 
              onClick={() => onNavigate('overview')}
              className="px-8 py-4 bg-[#8B5CF6] text-white rounded-xl font-bold text-lg hover:bg-[#7C3AED] transition-all transform hover:-translate-y-1 animate-glow"
            >
              Launch App
            </button>
            <button 
              onClick={() => onNavigate('send')}
              className="px-8 py-4 bg-[#27272A] border border-[#3F3F46] text-white rounded-xl font-bold text-lg hover:bg-[#3F3F46] transition-all flex items-center gap-2"
            >
              <span>▶</span> View Demo
            </button>
          </div>
          
          <div className="mt-12 flex items-center justify-center lg:justify-start gap-3">
            <div className="flex -space-x-2">
              {[1,2,3].map(i => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-[#18181B] bg-gradient-to-br from-[#8B5CF6] to-[#6366F1]" />
              ))}
            </div>
            <span className="text-[#A1A1AA] text-sm">2,400+ users joined this week</span>
          </div>
        </div>

        <div className="flex-1 relative flex items-center justify-center">
          <div className="w-[400px] h-[400px] rounded-full bg-indigo-500/10 flex items-center justify-center relative">
            <div className="w-[280px] h-[280px] rounded-full bg-indigo-500/20 flex items-center justify-center relative animate-pulse">
               <div className="relative text-[#8B5CF6]">
                 <Shield size={100} strokeWidth={1.5} />
                 <CheckCircle size={40} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[#10B981]" />
               </div>
               
               {/* Floating Icons */}
               <Lock size={24} className="absolute top-[10%] right-[10%] text-[#8B5CF6] animate-float" />
               <Shield size={18} className="absolute bottom-[20%] left-[10%] text-[#8B5CF6] animate-float delay-1000" />
               <Eye size={18} className="absolute top-[50%] right-0 text-[#8B5CF6] animate-float delay-2000" />
            </div>
          </div>

          {/* Transaction Preview Box */}
          <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 bg-[#27272A] border border-[#3F3F46] rounded-xl p-4 w-[400px] shadow-2xl">
            <div className="text-[10px] text-[#71717A] mono mb-2 uppercase font-bold tracking-widest">Encrypted TX: 0x8a...3f2</div>
            <div className="h-1 bg-[#3F3F46] rounded-full overflow-hidden mb-2">
              <div className="h-full bg-gradient-to-r from-[#8B5CF6] to-[#10B981] animate-progress-fill" />
            </div>
            <div className="text-[10px] text-[#10B981] font-bold text-right">CONFIRMED</div>
          </div>
        </div>
      </section>

      {/* Ecosystem Logos */}
      <section className="border-y border-[#3F3F46] py-16 bg-[#18181B]/50">
        <div className="max-w-7xl mx-auto px-8 text-center">
          <div className="text-[12px] font-bold text-[#71717A] uppercase tracking-[0.2em] mb-8">Trusted By The Best Ecosystems</div>
          <div className="flex flex-wrap justify-center items-center gap-12 md:gap-20">
            {['Ethereum', 'Polygon', 'Optimism', 'Solana', 'Arbitrum'].map(logo => (
              <div key={logo} className="text-lg font-semibold text-[#52525B] hover:text-[#A1A1AA] transition-colors cursor-default uppercase tracking-widest">{logo}</div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-8 py-32">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <FeatureCard 
            icon={<Eye size={32} />}
            title="Zero Knowledge"
            description="Utilize ZK-proofs to verify transactions without exposing sensitive data."
          />
          <FeatureCard 
            icon={<Zap size={32} />}
            title="Instant Settlement"
            description="Experience lightning-fast transactions with optimized layer 2 scaling."
          />
          <FeatureCard 
            icon={<Wallet size={32} />}
            title="Non-Custodial"
            description="You always remain in control of your keys and your private funds."
          />
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
