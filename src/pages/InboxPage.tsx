import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Shield } from "lucide-react";
import { createWalletClient, erc20Abi, formatUnits, getAddress, http, isAddress, type Hex } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { useAccount, useChainId, usePublicClient, useSwitchChain, useWalletClient } from "wagmi";
import PaymentCard from "../components/PaymentCard";
import Sidebar from "../components/Sidebar";
import {
  ApiError,
  checkRegistry,
  getAnnouncementsByRange,
  getHandlesByAddress,
  getInbox,
  type ApiInboxItem,
} from "../lib/api";
import {
  deriveStealthAccountFromAnnouncement,
  loadStealthKeysForAddress,
} from "../lib/stealth";
import { targetChain } from "../lib/wallet";
import type { Page, Payment, Token } from "../types";

interface InboxPageProps {
  onNavigate: (page: Page) => void;
  activeAddress: string;
  onAddressChange: (address: string) => void;
}

type SweepCandidate = {
  stealthAddress: `0x${string}`;
  stealthPrivateKey: Hex;
};

const rawUsdcTokenAddress = (
  import.meta.env.VITE_USDC_TOKEN_ADDRESS ??
  import.meta.env.NEXT_PUBLIC_USDC_TOKEN_ADDRESS ??
  "0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d"
).trim();

const rawUsdcDecimals =
  import.meta.env.VITE_USDC_DECIMALS ??
  import.meta.env.NEXT_PUBLIC_USDC_DECIMALS ??
  "6";

const usdcDecimals = Number.parseInt(String(rawUsdcDecimals), 10) || 6;
const tokenAddress = isAddress(rawUsdcTokenAddress) ? (rawUsdcTokenAddress as `0x${string}`) : null;
const fallbackRpcUrl =
  (import.meta.env.VITE_ARBITRUM_SEPOLIA_RPC_URL as string | undefined)?.trim() ||
  targetChain.rpcUrls.default.http[0];
const MIN_SWEEP_GAS_TOP_UP_WEI = 20_000_000_000_000n; // 0.00002 ETH
const SWEEP_GAS_BUFFER_WEI = 5_000_000_000_000n; // 0.000005 ETH

function isFeeCapTooLowError(error: unknown): boolean {
  const message = error instanceof Error ? error.message.toLowerCase() : "";
  return (
    message.includes("max fee per gas less than block base fee") ||
    message.includes("fee cap less than block base fee")
  );
}

async function getBoostedFeeOverrides(publicClient: NonNullable<ReturnType<typeof usePublicClient>>) {
  const latestBlock = await publicClient.getBlock();
  let maxFeePerGas = 0n;
  let maxPriorityFeePerGas = 2_000_000n;

  try {
    const feeEstimate = await publicClient.estimateFeesPerGas({ type: "eip1559" });
    if (typeof feeEstimate.maxFeePerGas === "bigint") {
      maxFeePerGas = feeEstimate.maxFeePerGas;
    }
    if (typeof feeEstimate.maxPriorityFeePerGas === "bigint") {
      maxPriorityFeePerGas = feeEstimate.maxPriorityFeePerGas;
    }
  } catch {
    const gasPrice = await publicClient.getGasPrice();
    maxFeePerGas = gasPrice;
  }

  const baseFee = latestBlock.baseFeePerGas ?? maxFeePerGas;
  const boostedPriorityFee = maxPriorityFeePerGas * 2n;
  const boostedMaxFee = baseFee * 2n + boostedPriorityFee + 5_000_000n;

  return {
    maxFeePerGas: boostedMaxFee,
    maxPriorityFeePerGas: boostedPriorityFee,
  } as const;
}

function getString(record: ApiInboxItem, keys: string[], fallback: string): string {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.length > 0) {
      return value;
    }
    if (typeof value === "number") {
      return String(value);
    }
  }
  return fallback;
}

function normalizeToken(raw: string): Token {
  const upper = raw.toUpperCase();
  if (upper === "USDC" || upper === "ETH" || upper === "MATIC") {
    return upper;
  }
  return "USDC";
}

function shortenAddress(address: string): string {
  if (!address.startsWith("0x") || address.length < 12) {
    return address;
  }
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function isHexAddress(value: string): value is `0x${string}` {
  return /^0x[a-fA-F0-9]{40}$/.test(value);
}

function isHexBytes(value: string): value is Hex {
  return /^0x[a-fA-F0-9]+$/.test(value);
}

function formatSmallestAmount(raw: string): string {
  if (!/^\d+$/.test(raw)) {
    return raw;
  }
  try {
    return formatUnits(BigInt(raw), usdcDecimals);
  } catch {
    return raw;
  }
}

function announcementId(item: ApiInboxItem, index: number): string {
  const txHash = getString(item, ["txHash"], "");
  const stealthAddress = getString(item, ["stealthAddress"], "");
  if (txHash && stealthAddress) {
    return `${txHash.toLowerCase()}-${stealthAddress.toLowerCase()}`;
  }
  if (txHash) {
    return txHash.toLowerCase();
  }
  return `row-${index}`;
}

function dedupeAnnouncements(items: ApiInboxItem[]): ApiInboxItem[] {
  const seen = new Set<string>();
  const result: ApiInboxItem[] = [];

  for (const item of items) {
    const txHash = getString(item, ["txHash"], "").toLowerCase();
    const stealthAddress = getString(item, ["stealthAddress"], "").toLowerCase();
    const key = txHash && stealthAddress ? `${txHash}-${stealthAddress}` : JSON.stringify(item);
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    result.push(item);
  }

  return result;
}

function toPayment(item: ApiInboxItem, index: number, senderLabels: Record<string, string>): Payment {
  const rawToken = getString(item, ["tokenSymbol", "symbol", "token"], "USDC");
  const rawAmount = getString(item, ["amount", "rawAmount", "value"], "Hidden");
  const amount = rawAmount === "Hidden" ? "Hidden" : formatSmallestAmount(rawAmount);
  const senderRaw = getString(item, ["sender", "from", "maker", "caller"], "Unknown");
  const senderKey = senderRaw.toLowerCase();
  const sender = senderLabels[senderKey] ?? (isHexAddress(senderRaw) ? shortenAddress(senderRaw) : senderRaw);
  const usdValue = rawAmount === "Hidden" ? "-" : amount;
  return {
    id: announcementId(item, index),
    amount,
    token: normalizeToken(rawToken),
    sender,
    status: "stealth",
    usdValue,
  };
}

const InboxPage = ({ onNavigate, activeAddress, onAddressChange }: InboxPageProps) => {
  const { address: connectedAddress } = useAccount();
  const chainId = useChainId();
  const { switchChainAsync } = useSwitchChain();
  const { data: walletClient } = useWalletClient();
  const publicClient = usePublicClient();
  const [items, setItems] = useState<ApiInboxItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [registryStatus, setRegistryStatus] = useState("");
  const [senderLabels, setSenderLabels] = useState<Record<string, string>>({});
  const [sweepCandidates, setSweepCandidates] = useState<Record<string, SweepCandidate>>({});
  const [sweptEntryIds, setSweptEntryIds] = useState<Record<string, true>>({});
  const [sweepingId, setSweepingId] = useState("");
  const senderLabelCache = useRef<Map<string, string>>(new Map());

  useEffect(() => {
    if (!activeAddress && connectedAddress) {
      onAddressChange(connectedAddress);
    }
  }, [activeAddress, connectedAddress, onAddressChange]);

  useEffect(() => {
    setSweptEntryIds({});
  }, [activeAddress]);

  const payments = useMemo(
    () => items.map((item, index) => toPayment(item, index, senderLabels)),
    [items, senderLabels]
  );

  async function hydrateSenderLabels(inboxItems: ApiInboxItem[]): Promise<void> {
    const senderAddresses = Array.from(
      new Set(
        inboxItems
          .map((item) => getString(item, ["sender", "from", "maker", "caller"], ""))
          .filter((value): value is `0x${string}` => isHexAddress(value))
          .map((value) => value.toLowerCase() as `0x${string}`)
      )
    );

    if (senderAddresses.length === 0) {
      setSenderLabels({});
      return;
    }

    const entries = await Promise.all(
      senderAddresses.map(async (senderAddress): Promise<[string, string]> => {
        const cached = senderLabelCache.current.get(senderAddress);
        if (cached) {
          return [senderAddress, cached];
        }

        try {
          const handlesResponse = await getHandlesByAddress(senderAddress);
          const handle = handlesResponse.handles?.[0]?.handle;
          const label =
            typeof handle === "string" && handle.length > 0
              ? `@${handle}`
              : shortenAddress(senderAddress);
          senderLabelCache.current.set(senderAddress, label);
          return [senderAddress, label];
        } catch {
          const fallback = shortenAddress(senderAddress);
          senderLabelCache.current.set(senderAddress, fallback);
          return [senderAddress, fallback];
        }
      })
    );

    setSenderLabels(Object.fromEntries(entries));
  }

  function getOwnedStealthAnnouncements(
    address: `0x${string}`,
    announcements: ApiInboxItem[]
  ): { owned: ApiInboxItem[]; candidates: Record<string, SweepCandidate> } {
    const keys = loadStealthKeysForAddress(address);
    if (!keys) {
      return { owned: [], candidates: {} };
    }

    const owned: ApiInboxItem[] = [];
    const candidates: Record<string, SweepCandidate> = {};

    announcements.forEach((item, index) => {
      const stealthAddressRaw = getString(item, ["stealthAddress"], "");
      const ephemeralPubKeyRaw = getString(item, ["ephemeralPubKey"], "");
      const metadataRaw = getString(item, ["metadata"], "");

      if (!isHexAddress(stealthAddressRaw) || !isHexBytes(ephemeralPubKeyRaw)) {
        return;
      }

      try {
        const derived = deriveStealthAccountFromAnnouncement(
          keys,
          ephemeralPubKeyRaw as Hex,
          isHexBytes(metadataRaw) ? (metadataRaw as Hex) : undefined
        );
        if (!derived.matchesViewTag) {
          return;
        }
        if (derived.stealthAddress.toLowerCase() !== stealthAddressRaw.toLowerCase()) {
          return;
        }

        const id = announcementId(item, index);
        owned.push(item);
        candidates[id] = {
          stealthAddress: getAddress(stealthAddressRaw),
          stealthPrivateKey: derived.stealthPrivateKey,
        };
      } catch {
        return;
      }
    });

    return { owned, candidates };
  }

  async function handleLoadInbox(): Promise<void> {
    const address = activeAddress.trim();
    if (!isHexAddress(address)) {
      setError("Enter a valid address (0x...) to load inbox.");
      return;
    }

    setError("");
    setStatusMessage("");
    setRegistryStatus("");
    setIsLoading(true);
    setSweepCandidates({});
    try {
      const [directInboxResponse, registryResponse] = await Promise.all([
        getInbox(address),
        checkRegistry(address, 1),
      ]);

      const directAnnouncements = Array.isArray(directInboxResponse.announcements)
        ? directInboxResponse.announcements
        : [];

      let ownedStealthAnnouncements: ApiInboxItem[] = [];
      let ownedSweepCandidates: Record<string, SweepCandidate> = {};

      if (publicClient) {
        const currentBlock = await publicClient.getBlockNumber();
        const fromBlock = currentBlock > 8000n ? currentBlock - 8000n : 1n;
        const rangeResponse = await getAnnouncementsByRange(fromBlock, currentBlock, 2000);
        const rangeAnnouncements = Array.isArray(rangeResponse.announcements)
          ? rangeResponse.announcements
          : [];

        const detected = getOwnedStealthAnnouncements(address, rangeAnnouncements);
        ownedStealthAnnouncements = detected.owned;
        ownedSweepCandidates = detected.candidates;
      }

      const mergedItems = dedupeAnnouncements([...directAnnouncements, ...ownedStealthAnnouncements]);
      setItems(mergedItems);
      setSweepCandidates(ownedSweepCandidates);
      void hydrateSenderLabels(mergedItems);
      setRegistryStatus(registryResponse.isRegistered ? "Registered for stealth" : "Not registered");
    } catch (apiError) {
      const message = apiError instanceof ApiError ? apiError.message : "Failed to load inbox.";
      setError(message);
      setItems([]);
      setSenderLabels({});
      setSweepCandidates({});
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSweep(id: string): Promise<void> {
    if (!connectedAddress || !isHexAddress(connectedAddress)) {
      setError("Connect your wallet before sweeping.");
      return;
    }

    const candidate = sweepCandidates[id];
    if (!candidate) {
      setError("Sweep key not found for this payment.");
      return;
    }
    if (!publicClient) {
      setError("Public client not available.");
      return;
    }
    if (!tokenAddress) {
      setError("USDC token address is not configured.");
      return;
    }
    if (!fallbackRpcUrl) {
      setError("RPC URL is not configured.");
      return;
    }

    setError("");
    setStatusMessage("");
    setSweepingId(id);
    try {
      if (!walletClient) {
        throw new Error("Wallet client not available. Reconnect your wallet and try again.");
      }
      if (chainId !== targetChain.id) {
        await switchChainAsync({ chainId: targetChain.id });
      }

      const stealthAccount = privateKeyToAccount(candidate.stealthPrivateKey);
      const [tokenBalance, gasBalance, estimatedGas, feeEstimate] = await Promise.all([
        publicClient.readContract({
          address: tokenAddress,
          abi: erc20Abi,
          functionName: "balanceOf",
          args: [candidate.stealthAddress],
        }),
        publicClient.getBalance({ address: candidate.stealthAddress }),
        publicClient.estimateContractGas({
          account: candidate.stealthAddress,
          address: tokenAddress,
          abi: erc20Abi,
          functionName: "transfer",
          args: [getAddress(connectedAddress), 1n],
        }),
        publicClient
          .estimateFeesPerGas({ type: "eip1559" })
          .catch(async () => ({ maxFeePerGas: await publicClient.getGasPrice() })),
      ]);

      if (tokenBalance <= 0n) {
        throw new Error("No USDC available in this stealth address.");
      }

      const maxFeePerGas =
        ("maxFeePerGas" in feeEstimate && typeof feeEstimate.maxFeePerGas === "bigint"
          ? feeEstimate.maxFeePerGas
          : 0n) || 20_000_000n;
      const requiredGasWei =
        (((estimatedGas * 130n) / 100n) * maxFeePerGas) + SWEEP_GAS_BUFFER_WEI;
      const targetGasBalance = requiredGasWei > MIN_SWEEP_GAS_TOP_UP_WEI ? requiredGasWei : MIN_SWEEP_GAS_TOP_UP_WEI;

      if (gasBalance < targetGasBalance) {
        const topUpValue = targetGasBalance - gasBalance;
        setStatusMessage(`Sponsoring gas to ${shortenAddress(candidate.stealthAddress)}...`);

        let topUpHash: `0x${string}`;
        try {
          topUpHash = await walletClient.sendTransaction({
            account: getAddress(connectedAddress),
            chain: targetChain,
            to: candidate.stealthAddress,
            value: topUpValue,
          });
        } catch (error) {
          if (!isFeeCapTooLowError(error)) {
            throw error;
          }

          const boostedFees = await getBoostedFeeOverrides(publicClient);
          topUpHash = await walletClient.sendTransaction({
            account: getAddress(connectedAddress),
            chain: targetChain,
            to: candidate.stealthAddress,
            value: topUpValue,
            ...boostedFees,
          });
        }

        const topUpReceipt = await publicClient.waitForTransactionReceipt({ hash: topUpHash });
        if (topUpReceipt.status !== "success") {
          throw new Error("Gas sponsorship transaction reverted.");
        }
      }

      const stealthWalletClient = createWalletClient({
        account: stealthAccount,
        chain: targetChain,
        transport: http(fallbackRpcUrl),
      });

      setStatusMessage("Sweeping USDC to connected wallet...");
      const sweepTx = {
        address: tokenAddress,
        abi: erc20Abi,
        functionName: "transfer",
        args: [getAddress(connectedAddress), tokenBalance],
      } as const;

      let hash: `0x${string}`;
      try {
        hash = await stealthWalletClient.writeContract(sweepTx);
      } catch (error) {
        if (!isFeeCapTooLowError(error)) {
          throw error;
        }

        const boostedFees = await getBoostedFeeOverrides(publicClient);
        hash = await stealthWalletClient.writeContract({
          ...sweepTx,
          ...boostedFees,
        });
      }

      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      if (receipt.status !== "success") {
        throw new Error("Sweep transaction reverted.");
      }

      setSweptEntryIds((current) => ({ ...current, [id]: true }));
      setSweepCandidates((current) => {
        const next = { ...current };
        delete next[id];
        return next;
      });
      await handleLoadInbox();
      setStatusMessage("Sweep complete. USDC sent to your connected wallet.");
    } catch (sweepError) {
      setStatusMessage("");
      setError(sweepError instanceof Error ? sweepError.message : "Sweep failed.");
    } finally {
      setSweepingId("");
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#18181B] md:flex-row">
      <Sidebar currentPage="inbox" onNavigate={onNavigate} />

      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="mb-1 text-3xl font-bold md:text-4xl">Inbox</h1>
            <p className="text-sm font-medium text-[#A1A1AA]">Detect, review, and sweep private incoming payments.</p>
          </div>
          <button
            onClick={() => {
              void handleLoadInbox();
            }}
            className="rounded-lg bg-[#8B5CF6] px-6 py-2.5 font-bold text-white shadow-lg shadow-indigo-500/20 transition-all hover:bg-[#7C3AED]"
          >
            {isLoading ? "Loading..." : "Load Inbox"}
          </button>
        </header>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#3F3F46] bg-[#27272A] p-5">
              <label className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                Recipient Address
              </label>
              <input
                type="text"
                value={activeAddress}
                onChange={(event) => onAddressChange(event.target.value)}
                className="mono w-full rounded-xl border border-[#3F3F46] bg-[#18181B] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                placeholder={connectedAddress ? connectedAddress : "0x..."}
              />
              {registryStatus ? (
                <div className="mt-3 text-xs text-emerald-300">Registry status: {registryStatus}</div>
              ) : null}
              {statusMessage ? <div className="mt-3 text-xs text-emerald-300">{statusMessage}</div> : null}
              {error ? <div className="mt-3 text-xs text-red-300">{error}</div> : null}
            </div>

            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="rounded-2xl bg-gradient-to-br from-[#8B5CF6] to-[#6366F1] p-6 shadow-xl shadow-indigo-500/10 md:min-w-[300px]">
                <div className="mb-2 text-xs font-bold uppercase tracking-widest text-white/80">
                  Detectable Entries
                </div>
                <div className="text-4xl font-bold">{payments.length}</div>
              </div>
              <div className="self-end">
                <button className="rounded-lg border border-[#3F3F46] bg-[#27272A] px-5 py-2.5 text-sm font-medium transition-all hover:bg-[#3F3F46]">
                  All Payments
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 rounded-lg border border-[#3F3F46] bg-[#27272A] px-4 py-2.5 text-sm font-medium transition-colors hover:border-[#8B5CF6]">
                All Tokens <ChevronDown size={16} className="text-[#71717A]" />
              </button>
              <button className="flex items-center gap-2 rounded-lg border border-[#3F3F46] bg-[#27272A] px-4 py-2.5 text-sm font-medium transition-colors hover:border-[#8B5CF6]">
                Recent <ChevronDown size={16} className="text-[#71717A]" />
              </button>
            </div>

            <div className="flex flex-col gap-4">
              {payments.map((payment) => {
                const isSwept = Boolean(sweptEntryIds[payment.id]);
                const candidate = isSwept ? undefined : sweepCandidates[payment.id];
                return (
                  <PaymentCard
                    key={payment.id}
                    payment={payment}
                    actionLabel={candidate ? "Sweep" : "Received"}
                    actionDisabled={!candidate || sweepingId.length > 0}
                    actionPending={sweepingId === payment.id}
                    onAction={
                      candidate
                        ? () => {
                            void handleSweep(payment.id);
                          }
                        : undefined
                    }
                  />
                );
              })}
              {!payments.length && !isLoading ? (
                <div className="rounded-xl border border-[#3F3F46] bg-[#27272A] p-5 text-sm text-[#A1A1AA]">
                  No inbox payments loaded yet.
                </div>
              ) : null}
            </div>
          </div>

          <aside className="h-fit rounded-2xl border border-[#3F3F46] bg-[#27272A] p-6 lg:sticky lg:top-8">
            <h3 className="mb-6 text-lg font-bold">Privacy Stats</h3>

            <div className="mb-6 rounded-xl bg-[#18181B] p-5">
              <div className="mb-3 text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                Shielded Coverage
              </div>
              <div className="mb-3 h-2 overflow-hidden rounded-full bg-[#3F3F46]">
                <div className="h-full bg-gradient-to-r from-[#8B5CF6] to-[#10B981]" style={{ width: "88%" }} />
              </div>
              <div className="mb-1 text-3xl font-bold text-[#10B981]">88%</div>
              <div className="text-xs text-[#A1A1AA]">Stealth scanning + local derivation active</div>
            </div>

            <div className="mb-8 flex flex-col gap-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#A1A1AA]">Registered</span>
                <div className="flex items-center gap-2 font-bold">
                  <div className={`h-2 w-2 rounded-full ${registryStatus.startsWith("Registered") ? "bg-[#10B981]" : "bg-[#71717A]"}`} />
                  <span>{registryStatus || "Unknown"}</span>
                </div>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#A1A1AA]">Sweepable Entries</span>
                <span className="font-bold">
                  {Object.keys(sweepCandidates).filter((id) => !sweptEntryIds[id]).length}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#A1A1AA]">Token</span>
                <span className="font-bold">{tokenAddress ? shortenAddress(tokenAddress) : "USDC unset"}</span>
              </div>
            </div>

            <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-5 text-center">
              <div className="mb-3 flex justify-center text-[#8B5CF6]">
                <Shield size={32} />
              </div>
              <div className="mb-2 text-sm font-bold">Stealth Claim Flow</div>
              <p className="text-xs leading-relaxed text-[#A1A1AA]">
                Sweep signs from your derived stealth key and moves USDC to your connected wallet.
              </p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};

export default InboxPage;
