
import React, { useState } from 'react';
import LandingPage from './pages/LandingPage';
import SetupPage from './pages/SetupPage';
import OverviewPage from './pages/OverviewPage';
import SendPage from './pages/SendPage';
import InboxPage from './pages/InboxPage';
import PaymentLinkPage from './pages/PaymentLinkPage';
import AssetsPage from './pages/AssetsPage';
import ActivityPage from './pages/ActivityPage';
import SettingsPage from './pages/SettingsPage';
import StyleGuidePage from './pages/StyleGuidePage';
import { Page } from './types';

export default function StealthPayApp() {
  const [currentPage, setCurrentPage] = useState<Page>('landing');

  const renderPage = () => {
    switch (currentPage) {
      case 'landing': return <LandingPage onNavigate={setCurrentPage} />;
      case 'setup': return <SetupPage onNavigate={setCurrentPage} />;
      case 'overview': return <OverviewPage onNavigate={setCurrentPage} />;
      case 'send': return <SendPage onNavigate={setCurrentPage} />;
      case 'inbox': return <InboxPage onNavigate={setCurrentPage} />;
      case 'payment-link': return <PaymentLinkPage onNavigate={setCurrentPage} />;
      case 'assets': return <AssetsPage onNavigate={setCurrentPage} />;
      case 'activity': return <ActivityPage onNavigate={setCurrentPage} />;
      case 'settings': return <SettingsPage onNavigate={setCurrentPage} />;
      default: return <LandingPage onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#18181B] text-white">
      {renderPage()}
      
      {/* Dev Preview Helper */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[1000] p-2 bg-[#27272A]/80 backdrop-blur border border-[#3F3F46] rounded-full flex gap-1 shadow-2xl scale-75 lg:scale-100">
        {['landing', 'overview', 'send', 'inbox', 'payment-link'].map((p) => (
          <button 
            key={p}
            onClick={() => setCurrentPage(p as Page)}
            className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter transition-colors ${
              currentPage === p ? 'bg-[#8B5CF6] text-white' : 'text-[#71717A] hover:text-white'
            }`}
          >
            {p.replace('-', ' ')}
          </button>
        ))}
      </div>
    </div>
  );
}
