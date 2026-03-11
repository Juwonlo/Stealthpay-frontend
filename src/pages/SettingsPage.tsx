import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Globe, KeyRound, Shield } from 'lucide-react';
import { useAccount, useChainId, usePublicClient, useSwitchChain, useWalletClient, useWriteContract } from 'wagmi';
import Sidebar from '../components/Sidebar';
import {
  ApiError,
  getHandlesByAddress,
  getRegistryMeta,
  prepareRegistryRegistration,
  registerHandle,
  type PreparedRegistryRegistrationBundle,
} from '../lib/api';
import { REGISTRY_ABI, REGISTRY_CONTRACT_ADDRESS } from '../lib/contracts';
import {
  STEALTH_SCHEME_ID,
  deriveStealthRecipient,
  loadStealthKeysForAddress,
  saveStealthKeysForAddress,
  type DerivedStealthRecipient,
  type LocalStealthKeys,
} from '../lib/stealth';
import { shortenHex } from '../lib/typedData';
import { targetChain } from '../lib/wallet';
import type { Page } from '../types';

const SettingsPage: React.FC<{ onNavigate: (page: Page) => void }> = ({ onNavigate }) => {
  const { address, isConnected, connector } = useAccount();
  const chainId = useChainId();
  const { switchChainAsync, isPending: isSwitchingChain } = useSwitchChain();
  const { data: walletClient } = useWalletClient();
  const publicClient = usePublicClient();
  const { writeContractAsync } = useWriteContract();

  const [handleInput, setHandleInput] = useState('');
  const [handleStatus, setHandleStatus] = useState('');
  const [isSavingHandle, setIsSavingHandle] = useState(false);
  const [savedHandles, setSavedHandles] = useState<Array<{ handle: string; createdAt: string }>>([]);

  const [localKeys, setLocalKeys] = useState<LocalStealthKeys | null>(null);
  const [registryMetaAddress, setRegistryMetaAddress] = useState('');
  const [isCheckingRegistry, setIsCheckingRegistry] = useState(false);
  const [isPreparingKeys, setIsPreparingKeys] = useState(false);
  const [isRegisteringKeys, setIsRegisteringKeys] = useState(false);
  const [keysStatus, setKeysStatus] = useState('');
  const [keysError, setKeysError] = useState('');
  const [derivedRecipientPreview, setDerivedRecipientPreview] = useState<DerivedStealthRecipient | null>(null);

  const normalizedHandle = useMemo(() => {
    const value = handleInput.trim().toLowerCase().replace(/^@/, '');
    return value;
  }, [handleInput]);

  const primaryHandle = savedHandles[0]?.handle;
  const accountName = primaryHandle ? `@${primaryHandle}` : 'No handle set';
  const accountAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : 'Wallet not connected';

  const isWrongChain = isConnected && chainId !== targetChain.id;
  const hasLocalKeys = Boolean(localKeys);
  const isRegisteredOnchain = registryMetaAddress.length > 0;
  const keyStatusLabel = hasLocalKeys ? 'Loaded locally' : 'Not loaded';
  const registryStatusLabel = isCheckingRegistry ? 'Checking...' : isRegisteredOnchain ? 'Registered' : 'Not registered';

  function deriveRecipientPreviewFromMetaAddress(metaAddress: LocalStealthKeys['metaAddress']): DerivedStealthRecipient {
    return deriveStealthRecipient(metaAddress);
  }

  function applyLocalKeys(nextKeys: LocalStealthKeys): void {
    if (!address) {
      return;
    }

    saveStealthKeysForAddress(address, nextKeys);
    setLocalKeys(nextKeys);
    try {
      setDerivedRecipientPreview(deriveRecipientPreviewFromMetaAddress(nextKeys.metaAddress));
    } catch {
      setDerivedRecipientPreview(null);
    }
  }

  function mapPreparedBundleToLocalKeys(
    bundle: PreparedRegistryRegistrationBundle,
    createdAt?: string
  ): LocalStealthKeys {
    return {
      schemeId: STEALTH_SCHEME_ID,
      spendingPrivateKey: bundle.spendingPrivateKey as LocalStealthKeys['spendingPrivateKey'],
      spendingPublicKey: bundle.spendingPubKey as LocalStealthKeys['spendingPublicKey'],
      viewingPrivateKey: bundle.viewingPrivateKey as LocalStealthKeys['viewingPrivateKey'],
      viewingPublicKey: bundle.viewingPubKey as LocalStealthKeys['viewingPublicKey'],
      metaAddress: bundle.metaAddress as LocalStealthKeys['metaAddress'],
      createdAt: typeof createdAt === 'string' ? createdAt : new Date().toISOString(),
    };
  }

  async function loadAllocatedKeys(walletAddress: string, options?: { silent?: boolean }): Promise<boolean> {
    setIsPreparingKeys(true);
    if (!options?.silent) {
      setKeysError('');
      setKeysStatus('');
    }

    try {
      const prepared = await prepareRegistryRegistration(walletAddress, STEALTH_SCHEME_ID);
      const bundle = prepared.registrationBundle ?? prepared.preparedRegistration?.registrationBundle ?? null;

      if (prepared.currentRegistration?.status === 'registered') {
        setRegistryMetaAddress(
          typeof prepared.currentRegistration.metaAddress === 'string'
            ? prepared.currentRegistration.metaAddress
            : registryMetaAddress
        );
      }

      if (!bundle) {
        if (!options?.silent) {
          setKeysStatus('Stealth keys are already registered onchain.');
        }
        return false;
      }

      const allocatedAt =
        typeof prepared.preparedRegistration?.allocatedAt === 'string'
          ? prepared.preparedRegistration.allocatedAt
          : undefined;
      const nextKeys = mapPreparedBundleToLocalKeys(bundle, allocatedAt);
      applyLocalKeys(nextKeys);

      if (!options?.silent) {
        const allocationStatus = prepared.preparedRegistration?.allocationStatus;
        setKeysStatus(
          allocationStatus === 'existing'
            ? 'Loaded allocated stealth keys from backend.'
            : 'Allocated stealth keys created and saved in browser storage.'
        );
      }
      setKeysError('');
      return true;
    } catch (error) {
      if (!options?.silent) {
        setKeysError(error instanceof Error ? error.message : 'Failed to load allocated stealth keys.');
      }
      return false;
    } finally {
      setIsPreparingKeys(false);
    }
  }

  useEffect(() => {
    async function bootstrap(): Promise<void> {
      if (!address) {
        setSavedHandles([]);
        setLocalKeys(null);
        setRegistryMetaAddress('');
        setDerivedRecipientPreview(null);
        return;
      }

      try {
        const handlesResponse = await getHandlesByAddress(address);
        setSavedHandles(Array.isArray(handlesResponse.handles) ? handlesResponse.handles : []);
      } catch {
        setSavedHandles([]);
      }

      const storedKeys = loadStealthKeysForAddress(address);
      setLocalKeys(storedKeys);
      if (storedKeys?.metaAddress) {
        try {
          setDerivedRecipientPreview(deriveRecipientPreviewFromMetaAddress(storedKeys.metaAddress));
        } catch {
          setDerivedRecipientPreview(null);
        }
      } else {
        setDerivedRecipientPreview(null);
      }

      setIsCheckingRegistry(true);
      let shouldLoadAllocatedKeys = false;
      try {
        const registry = await getRegistryMeta(address, STEALTH_SCHEME_ID);
        setRegistryMetaAddress(typeof registry.metaAddress === 'string' ? registry.metaAddress : '');
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          setRegistryMetaAddress('');
          shouldLoadAllocatedKeys = true;
        } else {
          setRegistryMetaAddress('');
          setKeysError(error instanceof Error ? error.message : 'Failed to check registry.');
        }
      } finally {
        setIsCheckingRegistry(false);
      }

      if (shouldLoadAllocatedKeys) {
        await loadAllocatedKeys(address, { silent: true });
      }
    }

    void bootstrap();
  }, [address]);

  async function handleGenerateKeys(): Promise<void> {
    if (!address) {
      setKeysError('Connect your wallet first.');
      return;
    }
    await loadAllocatedKeys(address);
  }

  async function handleRegisterOnchain(): Promise<void> {
    if (!address) {
      setKeysError('Connect your wallet first.');
      return;
    }
    if (!localKeys) {
      setKeysError('Load allocated stealth keys first.');
      return;
    }
    if (!publicClient) {
      setKeysError('Public client is not initialized.');
      return;
    }

    setIsRegisteringKeys(true);
    setKeysError('');
    setKeysStatus('');

    try {
      if (chainId !== targetChain.id) {
        await switchChainAsync({ chainId: targetChain.id });
      }

      const walletChainId = walletClient?.chain?.id;
      const effectiveChainId = walletChainId ?? chainId;
      if (effectiveChainId !== targetChain.id) {
        throw new Error(
          `Wallet is on chain ${effectiveChainId ?? 'unknown'}. Switch wallet network to Arbitrum Sepolia (${targetChain.id}) and retry.`
        );
      }

      const registerTx = {
        chainId: targetChain.id,
        address: REGISTRY_CONTRACT_ADDRESS,
        abi: REGISTRY_ABI,
        functionName: 'register',
        args: [BigInt(STEALTH_SCHEME_ID), localKeys.metaAddress],
      } as const;

      let txHash: `0x${string}`;
      try {
        txHash = await writeContractAsync(registerTx);
      } catch (error) {
        const message = error instanceof Error ? error.message.toLowerCase() : '';
        const shouldRetryWithHigherFee =
          message.includes('max fee per gas less than block base fee') ||
          message.includes('fee cap less than block base fee');

        if (!shouldRetryWithHigherFee) {
          throw error;
        }

        const latestBlock = await publicClient.getBlock();
        const feeEstimate = await publicClient.estimateFeesPerGas({ type: 'eip1559' });
        const baseFee = latestBlock.baseFeePerGas ?? feeEstimate.maxFeePerGas ?? 0n;
        const priorityFee = feeEstimate.maxPriorityFeePerGas ?? 2_000_000n;
        const boostedPriorityFee = priorityFee * 2n;
        const boostedMaxFee = baseFee * 2n + boostedPriorityFee + 5_000_000n;

        txHash = await writeContractAsync({
          ...registerTx,
          maxFeePerGas: boostedMaxFee,
          maxPriorityFeePerGas: boostedPriorityFee,
        });
      }

      const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash });

      if (receipt.status !== 'success') {
        throw new Error('Registry transaction reverted.');
      }

      setRegistryMetaAddress(localKeys.metaAddress);
      if (!derivedRecipientPreview) {
        try {
          setDerivedRecipientPreview(deriveRecipientPreviewFromMetaAddress(localKeys.metaAddress));
        } catch {
          setDerivedRecipientPreview(null);
        }
      }
      setKeysStatus(`Stealth keys registered onchain. Tx: ${shortenHex(txHash)}`);
    } catch (error) {
      setKeysError(error instanceof Error ? error.message : 'Failed to register keys onchain.');
    } finally {
      setIsRegisteringKeys(false);
    }
  }

  async function handleRegisterSubmit(): Promise<void> {
    if (!address) {
      setHandleStatus('Connect your wallet first.');
      return;
    }
    if (!/^[a-z0-9_-]{3,32}(\.eth)?$/.test(normalizedHandle)) {
      setHandleStatus('ENS must be 3-32 chars and use only lowercase letters, numbers, _ or - (optional .eth).');
      return;
    }

    setIsSavingHandle(true);
    setHandleStatus('');
    try {
      await registerHandle({
        handle: normalizedHandle,
        ownerAddress: address,
      });
      const handlesResponse = await getHandlesByAddress(address);
      setSavedHandles(Array.isArray(handlesResponse.handles) ? handlesResponse.handles : []);
      setHandleStatus(`${normalizedHandle} registered`);
      setHandleInput('');
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Failed to register handle';
      setHandleStatus(message);
    } finally {
      setIsSavingHandle(false);
    }
  }

  async function handleCopyMetaAddress(): Promise<void> {
    if (!localKeys?.metaAddress) {
      setKeysError('Load allocated stealth keys first.');
      return;
    }

    try {
      await navigator.clipboard.writeText(localKeys.metaAddress);
      setKeysError('');
      setKeysStatus('Stealth meta address copied to clipboard.');
    } catch {
      setKeysError('Failed to copy stealth meta address.');
    }
  }

  function handleGenerateDerivedRecipientPreview(): void {
    if (!localKeys?.metaAddress) {
      setKeysError('Load allocated stealth keys first.');
      return;
    }

    try {
      const derived = deriveRecipientPreviewFromMetaAddress(localKeys.metaAddress);
      setDerivedRecipientPreview(derived);
      setKeysError('');
      setKeysStatus('Generated one-time recipient address from your stealth meta address.');
    } catch (error) {
      setDerivedRecipientPreview(null);
      setKeysError(error instanceof Error ? error.message : 'Failed to derive one-time recipient.');
    }
  }

  async function handleCopyDerivedRecipient(): Promise<void> {
    if (!derivedRecipientPreview?.stealthAddress) {
      setKeysError('Generate a one-time recipient address first.');
      return;
    }

    try {
      await navigator.clipboard.writeText(derivedRecipientPreview.stealthAddress);
      setKeysError('');
      setKeysStatus('Derived one-time recipient address copied to clipboard.');
    } catch {
      setKeysError('Failed to copy derived one-time recipient address.');
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#18181B] md:flex-row">
      <Sidebar currentPage="settings" onNavigate={onNavigate} />
      <main className="flex-1 p-4 md:p-8">
        <header className="mb-10">
          <h1 className="text-4xl font-bold mb-2">Settings</h1>
          <p className="text-[#A1A1AA] text-sm font-medium">Keys, ENS identity, and privacy preferences.</p>
        </header>

        <div className="max-w-3xl space-y-8">
          <section>
            <h3 className="text-xs font-bold text-[#71717A] uppercase tracking-widest mb-4">Stealth Keys & Registry</h3>
            <div className="bg-[#27272A] border border-[#3F3F46] rounded-2xl p-6 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#3F3F46] bg-[#18181B] p-4">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-[#71717A] mb-2">Local Keys</div>
                  <div className="font-bold">{keyStatusLabel}</div>
                </div>
                <div className="rounded-xl border border-[#3F3F46] bg-[#18181B] p-4">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-[#71717A] mb-2">Onchain Registry</div>
                  <div className="font-bold">{registryStatusLabel}</div>
                </div>
              </div>

              <div className="rounded-xl border border-[#3F3F46] bg-[#18181B] p-4">
                <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-[#71717A]">Stealth Meta Address</div>
                <button
                  type="button"
                  onClick={() => {
                    void handleCopyMetaAddress();
                  }}
                  disabled={!localKeys?.metaAddress}
                  className="mono w-full break-all text-left text-xs text-[#D4D4D8] transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                  title={localKeys?.metaAddress ? 'Copy stealth meta address' : 'Load allocated keys to enable copy'}
                >
                  {localKeys?.metaAddress ?? 'Not loaded'}
                </button>
                <div className="mt-2 text-[11px] text-[#A1A1AA]">
                  {localKeys ? `Allocated ${new Date(localKeys.createdAt).toLocaleString()}` : 'Load allocated keys to continue.'}
                </div>

                <div className="mt-4 rounded-lg border border-cyan-500/20 bg-cyan-500/5 p-3">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                    Derived One-Time Address (MetaMask)
                  </div>
                  <div className="mt-1 text-[11px] text-[#A1A1AA]">
                    Generated from the stealth meta address. This changes each time and is safe to send to in MetaMask.
                  </div>
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={handleGenerateDerivedRecipientPreview}
                      disabled={!localKeys?.metaAddress}
                      className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs font-bold uppercase tracking-wider text-cyan-200 transition-colors hover:bg-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Regenerate One-Time Address
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void handleCopyDerivedRecipient();
                      }}
                      disabled={!derivedRecipientPreview}
                      className="rounded-lg border border-[#3F3F46] bg-[#15151A] px-3 py-2 text-xs font-bold uppercase tracking-wider transition-colors hover:border-[#14B8A6] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Copy Derived 0x
                    </button>
                  </div>
                  <div className="mt-3 rounded-lg border border-[#3F3F46] bg-[#101014] p-3">
                    <button
                      type="button"
                      onClick={() => {
                        if (!derivedRecipientPreview?.stealthAddress) {
                          return;
                        }
                        void handleCopyDerivedRecipient();
                      }}
                      disabled={!derivedRecipientPreview?.stealthAddress}
                      className="mono w-full break-all text-left text-xs text-[#D4D4D8] transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                      title={derivedRecipientPreview?.stealthAddress ? 'Copy derived one-time recipient address' : 'Generate one-time address first'}
                    >
                      {derivedRecipientPreview?.stealthAddress ?? 'Load allocated keys to auto-create a one-time address'}
                    </button>
                    {derivedRecipientPreview ? (
                      <div className="mt-2 text-[11px] text-[#71717A]">
                        Ephemeral key: {shortenHex(derivedRecipientPreview.ephemeralPubKey)} | View tag: {derivedRecipientPreview.metadata}
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>

              {isWrongChain ? (
                <button
                  onClick={() => {
                    void switchChainAsync({ chainId: targetChain.id });
                  }}
                  disabled={isSwitchingChain}
                  className="w-full rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm font-bold text-amber-300 transition-colors hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSwitchingChain ? 'Switching Network...' : `Switch to Arbitrum Sepolia (${targetChain.id})`}
                </button>
              ) : null}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  onClick={() => {
                    void handleGenerateKeys();
                  }}
                  disabled={!isConnected || isPreparingKeys}
                  className="rounded-xl border border-[#3F3F46] bg-[#15151A] px-4 py-3 text-sm font-bold transition-colors hover:border-[#14B8A6] disabled:opacity-60"
                >
                  {isPreparingKeys ? 'Loading Allocated Keys...' : localKeys ? 'Reload Allocated Keys' : 'Load Allocated Keys'}
                </button>
                <button
                  onClick={() => {
                    void handleRegisterOnchain();
                  }}
                  disabled={!localKeys || isRegisteringKeys || isWrongChain || isSwitchingChain}
                  className="rounded-xl bg-gradient-to-r from-[#14B8A6] to-[#0EA5E9] px-4 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isRegisteringKeys ? 'Registering...' : 'Register Onchain'}
                </button>
              </div>

              {keysStatus ? <div className="text-xs text-emerald-300">{keysStatus}</div> : null}
              {keysError ? <div className="text-xs text-red-300">{keysError}</div> : null}

              <div className="text-[11px] text-[#71717A]">
                Registry: {shortenHex(REGISTRY_CONTRACT_ADDRESS)} | Scheme ID: {STEALTH_SCHEME_ID} | Connector: {connector?.name ?? 'none'}
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-xs font-bold text-[#71717A] uppercase tracking-widest mb-4">ENS Handle</h3>
            <div className="bg-[#27272A] border border-[#3F3F46] rounded-2xl p-6">
              <div className="mb-3 text-sm text-[#A1A1AA]">
                Register one ENS identity for this wallet (example: <code>alice</code> or <code>alice.eth</code>).
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  value={handleInput}
                  onChange={(event) => setHandleInput(event.target.value)}
                  placeholder="yourname or yourname.eth"
                  className="mono flex-1 rounded-xl border border-[#3F3F46] bg-[#18181B] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                />
                <button
                  onClick={() => {
                    void handleRegisterSubmit();
                  }}
                  disabled={!isConnected || isSavingHandle}
                  className="rounded-xl bg-[#8B5CF6] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#7C3AED] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSavingHandle ? 'Saving...' : 'Register ENS'}
                </button>
              </div>
              {handleStatus ? <div className="mt-3 text-xs text-[#A1A1AA]">{handleStatus}</div> : null}
              <div className="mt-4 space-y-2">
                <div className="text-[10px] font-bold text-[#71717A] uppercase tracking-widest">Your ENS</div>
                {savedHandles.length > 0 ? (
                  savedHandles.map((entry) => (
                    <div key={entry.handle} className="rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-sm">
                      {entry.handle.endsWith('.eth') ? entry.handle : `${entry.handle}.eth`}
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-[#A1A1AA]">No ENS registered yet.</div>
                )}
              </div>
            </div>
          </section>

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
                    <div className="text-sm text-[#A1A1AA]">Current: Arbitrum Sepolia profile</div>
                  </div>
                </div>
                <button className="text-xs font-bold text-[#8B5CF6] uppercase">Edit</button>
              </div>
              <div className="p-6 flex items-center justify-between">
                <div className="flex gap-4">
                  <KeyRound className="text-[#A1A1AA]" />
                  <div>
                    <div className="font-bold">Stealth Key Health</div>
                    <div className="text-sm text-[#A1A1AA]">
                      {hasLocalKeys && isRegisteredOnchain ? 'Healthy and synced onchain.' : 'Generate and register keys.'}
                    </div>
                  </div>
                </div>
                <CheckCircle2 className={hasLocalKeys && isRegisteredOnchain ? 'text-emerald-400' : 'text-[#52525B]'} />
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
                    <div className="font-bold text-lg">{accountName}</div>
                    <div className="text-xs text-[#71717A] mono uppercase">{accountAddress}</div>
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
