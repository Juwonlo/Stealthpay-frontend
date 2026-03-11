import React from "react";
import { ArrowRight, CheckCircle2, Rocket, Settings, Shield, Wallet } from "lucide-react";
import { useAccount, useChainId, useConnect, useDisconnect, useSwitchChain } from "wagmi";
import { targetChain } from "../lib/wallet";
import type { Page } from "../types";

interface SetupPageProps {
  onNavigate: (page: Page) => void;
}

const SetupPage: React.FC<SetupPageProps> = ({ onNavigate }) => {
  const { address, isConnected, connector } = useAccount();
  const { connect, connectors, isPending: isConnecting, error: connectError } = useConnect();
  const { disconnect } = useDisconnect();
  const chainId = useChainId();
  const { switchChainAsync, isPending: isSwitchingChain } = useSwitchChain();

  const isWrongChain = isConnected && chainId !== targetChain.id;

  return (
    <div className="min-h-screen bg-[#18181B] p-4 md:p-8">
      <div className="mx-auto w-full max-w-[1120px]">
        <div className="relative overflow-hidden rounded-3xl border border-[#3F3F46] bg-[#0F0F12] shadow-2xl shadow-black/30">
          <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl" />

          <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr]">
            <section className="border-b border-[#3F3F46] p-6 md:p-8 lg:border-b-0 lg:border-r">
              <div className="mb-8 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#14B8A6] to-[#0EA5E9] text-white shadow-lg shadow-cyan-500/20">
                  <Shield size={26} />
                </div>
                <div>
                  <div className="text-xl font-bold tracking-tight">StealthPay Onboarding</div>
                  <div className="text-xs uppercase tracking-widest text-[#71717A]">Fast app access</div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="rounded-xl border border-[#3F3F46] bg-[#17171C] p-4">
                  <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-[#71717A]">Step 1</div>
                  <div className="flex items-center justify-between">
                    <div className="font-bold">Connect Wallet</div>
                    <CheckCircle2 size={16} className={isConnected ? "text-emerald-400" : "text-[#52525B]"} />
                  </div>
                </div>
                <div className="rounded-xl border border-[#3F3F46] bg-[#17171C] p-4">
                  <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-[#71717A]">Step 2</div>
                  <div className="flex items-center justify-between">
                    <div className="font-bold">Go to Settings for Keys + ENS</div>
                    <Settings size={16} className="text-[#A1A1AA]" />
                  </div>
                  <div className="mt-1 text-xs text-[#A1A1AA]">
                    Key generation and ENS handle registration are managed in Settings.
                  </div>
                </div>
                <div className="rounded-xl border border-[#3F3F46] bg-[#17171C] p-4">
                  <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-[#71717A]">Step 3</div>
                  <div className="flex items-center justify-between">
                    <div className="font-bold">Launch App</div>
                    <Rocket size={16} className="text-[#A1A1AA]" />
                  </div>
                </div>
              </div>
            </section>

            <section className="p-6 md:p-8">
              <div className="mb-6">
                <h2 className="text-2xl font-bold">Get Started</h2>
                <p className="mt-2 text-sm text-[#A1A1AA]">
                  Wallet connection happens here. Privacy setup lives in Settings so onboarding stays simple.
                </p>
              </div>

              {!isConnected ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {connectors.map((connectorItem) => (
                      <button
                        key={connectorItem.uid}
                        onClick={() => connect({ connector: connectorItem })}
                        disabled={isConnecting}
                        className="group rounded-2xl border border-[#3F3F46] bg-[#15151A] p-4 text-left transition-all hover:-translate-y-0.5 hover:border-[#14B8A6]/50 hover:bg-[#1A1A21] disabled:opacity-60"
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#27272A] font-bold text-[#D4D4D8]">
                            {connectorItem.name.slice(0, 1)}
                          </div>
                          <ArrowRight size={14} className="text-[#52525B] transition-colors group-hover:text-[#14B8A6]" />
                        </div>
                        <div className="text-sm font-bold">{isConnecting ? "Connecting..." : connectorItem.name}</div>
                        <div className="mt-1 text-xs text-[#71717A]">Injected connector</div>
                      </button>
                    ))}
                  </div>
                  {connectError ? (
                    <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                      {connectError.message}
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-5">
                    <div className="mb-2 flex items-center gap-2 text-sm font-bold text-emerald-300">
                      <CheckCircle2 size={18} /> Wallet Connected
                    </div>
                    <div className="break-all text-xs text-[#D4D4D8]">{address}</div>
                    <div className="mt-1 text-xs text-[#A1A1AA]">{connector?.name ?? "Wallet"}</div>
                  </div>

                  {isWrongChain ? (
                    <button
                      onClick={() => {
                        void switchChainAsync({ chainId: targetChain.id });
                      }}
                      disabled={isSwitchingChain}
                      className="w-full rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm font-bold text-amber-300 transition-colors hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSwitchingChain ? "Switching Network..." : `Switch to Arbitrum Sepolia (${targetChain.id})`}
                    </button>
                  ) : null}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                      onClick={() => onNavigate("settings")}
                      className="rounded-xl border border-[#3F3F46] bg-[#15151A] px-4 py-3 text-sm font-bold transition-colors hover:border-[#14B8A6]"
                    >
                      Open Settings
                    </button>
                    <button
                      onClick={() => onNavigate("overview")}
                      className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#14B8A6] to-[#0EA5E9] px-4 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"
                    >
                      Launch App <ArrowRight size={16} />
                    </button>
                  </div>

                  <button
                    onClick={() => disconnect()}
                    className="inline-flex items-center gap-2 text-sm text-[#A1A1AA] transition-colors hover:text-white"
                  >
                    <Wallet size={16} /> Disconnect wallet
                  </button>
                </div>
              )}
            </section>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between px-1">
          <button
            onClick={() => onNavigate("landing")}
            className="text-sm font-medium text-[#A1A1AA] transition-colors hover:text-white"
          >
            Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default SetupPage;
