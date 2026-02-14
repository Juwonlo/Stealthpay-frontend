
import React from 'react';
import { Settings, Shield, Bell, Database, Globe } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { Page } from '../types';

const SettingsPage: React.FC<{ onNavigate: (page: Page) => void }> = ({ onNavigate }) => {
  return (
    <div className="flex min-h-screen bg-[#18181B]">
      <Sidebar currentPage="settings" onNavigate={onNavigate} />
      <main className="flex-1 p-8">
        <header className="mb-10">
          <h1 className="text-4xl font-bold mb-2">Settings</h1>
          <p className="text-[#A1A1AA] text-sm font-medium">Configure your privacy protocol and account preferences.</p>
        </header>

        <div className="max-w-3xl space-y-8">
          <section>
            <h3 className="text-xs font-bold text-[#71717A] uppercase tracking-widest mb-4">Security & Privacy</h3>
            <div className="bg-[#27272A] border border-[#3F3F46] rounded-2xl divide-y divide-[#3F3F46]">
              <div className="p-6 flex items-center justify-between">
                <div className="flex gap-4">
                  <Shield className="text-[#8B5CF6]" />
                  <div>
                    <div className="font-bold">Advanced Stealth Mode</div>
                    <div className="text-sm text-[#A1A1AA]">Auto-generate fresh addresses for every payment.</div>
                  </div>
                </div>
                <div className="w-12 h-6 bg-[#8B5CF6] rounded-full relative">
                  <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow" />
                </div>
              </div>
              <div className="p-6 flex items-center justify-between">
                <div className="flex gap-4">
                  <Globe className="text-[#A1A1AA]" />
                  <div>
                    <div className="font-bold">RPC Endpoint</div>
                    <div className="text-sm text-[#A1A1AA]">Current: Private Stealth Relay (Mainnet)</div>
                  </div>
                </div>
                <button className="text-xs font-bold text-[#8B5CF6] uppercase">Edit</button>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-xs font-bold text-[#71717A] uppercase tracking-widest mb-4">Account</h3>
            <div className="bg-[#27272A] border border-[#3F3F46] rounded-2xl p-6">
               <div className="flex items-center justify-between">
                 <div className="flex items-center gap-4">
                   <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#6366F1]" />
                   <div>
                     <div className="font-bold text-lg">alex.eth</div>
                     <div className="text-xs text-[#71717A] mono uppercase">0x71c...3a4E</div>
                   </div>
                 </div>
                 <button className="px-4 py-2 border border-[#3F3F46] rounded-lg text-sm font-bold hover:bg-[#3F3F46]">Edit Profile</button>
               </div>
            </div>
          </section>

          <div className="pt-10">
            <button className="text-red-500 font-bold text-sm hover:underline">Revoke All Key Permissions</button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SettingsPage;
