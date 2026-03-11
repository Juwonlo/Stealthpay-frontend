import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import LandingPage from './pages/LandingPage';
import type { Page } from './types';

const SetupPage = lazy(() => import('./pages/SetupPage'));
const OverviewPage = lazy(() => import('./pages/OverviewPage'));
const SendPage = lazy(() => import('./pages/SendPage'));
const InboxPage = lazy(() => import('./pages/InboxPage'));
const PaymentLinkPage = lazy(() => import('./pages/PaymentLinkPage'));
const AssetsPage = lazy(() => import('./pages/AssetsPage'));
const ActivityPage = lazy(() => import('./pages/ActivityPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const StyleGuidePage = lazy(() => import('./pages/StyleGuidePage'));

const APP_PAGES: Page[] = [
  'landing',
  'setup',
  'overview',
  'send',
  'inbox',
  'payment-link',
  'settings',
  'assets',
  'activity',
  'style-guide',
];

function isAppPage(value: string): value is Page {
  return APP_PAGES.includes(value as Page);
}

function hashToPage(hash: string): Page {
  const candidate = hash.replace(/^#/, '').trim();
  return isAppPage(candidate) ? candidate : 'landing';
}

export default function StealthPayApp() {
  const [currentPage, setCurrentPage] = useState<Page>(() => {
    if (typeof window === 'undefined') {
      return 'landing';
    }
    return hashToPage(window.location.hash);
  });
  const [activeAddress, setActiveAddress] = useState('');

  const navigate = useCallback((page: Page) => {
    if (typeof window === 'undefined') {
      setCurrentPage(page);
      return;
    }

    const nextHash = `#${page}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
      return;
    }

    setCurrentPage(page);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const syncFromHash = () => {
      const nextPage = hashToPage(window.location.hash);
      setCurrentPage(nextPage);

      const normalizedHash = `#${nextPage}`;
      if (window.location.hash !== normalizedHash) {
        window.history.replaceState(null, '', normalizedHash);
      }
    };

    if (!window.location.hash) {
      window.history.replaceState(null, '', '#landing');
    }

    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);

    return () => {
      window.removeEventListener('hashchange', syncFromHash);
    };
  }, []);

  const renderPage = () => {
    switch (currentPage) {
      case 'landing':
        return <LandingPage onNavigate={navigate} />;
      case 'setup':
        return <SetupPage onNavigate={navigate} />;
      case 'overview':
        return <OverviewPage onNavigate={navigate} />;
      case 'send':
        return (
          <SendPage
            onNavigate={navigate}
            activeAddress={activeAddress}
            onAddressChange={setActiveAddress}
          />
        );
      case 'inbox':
        return (
          <InboxPage
            onNavigate={navigate}
            activeAddress={activeAddress}
            onAddressChange={setActiveAddress}
          />
        );
      case 'payment-link':
        return <PaymentLinkPage onNavigate={navigate} />;
      case 'assets':
        return <AssetsPage onNavigate={navigate} />;
      case 'activity':
        return (
          <ActivityPage
            onNavigate={navigate}
            activeAddress={activeAddress}
            onAddressChange={setActiveAddress}
          />
        );
      case 'settings':
        return <SettingsPage onNavigate={navigate} />;
      case 'style-guide':
        return <StyleGuidePage onNavigate={navigate} />;
      default:
        return <LandingPage onNavigate={navigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#18181B] text-white">
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center text-sm text-[#A1A1AA]">
            Loading page...
          </div>
        }
      >
        {renderPage()}
      </Suspense>
    </div>
  );
}
