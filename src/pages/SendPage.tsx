import { useEffect, useMemo, useState } from "react";
import { Lock } from "lucide-react";
import { erc20Abi, formatUnits, isAddress, type Address, type Hex } from "viem";
import {
  useAccount,
  useChainId,
  useConnect,
  useDisconnect,
  usePublicClient,
  useReadContract,
  useSignTypedData,
  useSwitchChain,
  useWriteContract,
} from "wagmi";
import Sidebar from "../components/Sidebar";
import {
  ApiError,
  quoteOrder,
  submitOrder,
  type QuoteOrderResponse,
  type QuoteRecipientResolution,
} from "../lib/api";
import { PERMIT2_CONTRACT_ADDRESS } from "../lib/contracts";
import { deriveStealthRecipient } from "../lib/stealth";
import { shortenHex, toSignableTypedDataPayload } from "../lib/typedData";
import { targetChain } from "../lib/wallet";
import type { Page, Token } from "../types";

interface SendPageProps {
  onNavigate: (page: Page) => void;
  activeAddress: string;
  onAddressChange: (address: string) => void;
}

function sanitizeAmountInput(raw: string): string {
  const stripped = raw.replace(/[^\d.]/g, "");
  const firstDot = stripped.indexOf(".");
  if (firstDot === -1) {
    return stripped;
  }
  const whole = stripped.slice(0, firstDot);
  const fraction = stripped.slice(firstDot + 1).replace(/\./g, "");
  return `${whole}.${fraction}`;
}

function toSmallestUnitAmount(amount: string, decimals: number): string {
  if (!amount) {
    return "";
  }
  const normalized = amount.trim();
  if (!/^\d+(\.\d+)?$/.test(normalized)) {
    return "";
  }

  const [wholePart, fractionPart = ""] = normalized.split(".");
  const safeWhole = wholePart.length > 0 ? wholePart : "0";
  const safeFraction = fractionPart.slice(0, decimals).padEnd(decimals, "0");
  const base = BigInt(10) ** BigInt(decimals);

  try {
    return (BigInt(safeWhole) * base + BigInt(safeFraction || "0")).toString();
  } catch {
    return "";
  }
}

function toErrorMessage(error: unknown, fallbackMessage: string): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallbackMessage;
}

type SignaturePair = {
  orderSig: Hex;
  permit2Sig: Hex;
};

type ResolvedRecipient = {
  input: string;
  type: "address" | "ens" | "stealth_meta";
  resolvedRecipient: `0x${string}`;
  ensName?: string;
  handle?: string;
  ownerAddress?: `0x${string}`;
  ephemeralPubKey?: Hex;
  metadata?: Hex;
};

const defaultUsdcTokenAddress = (
  import.meta.env.VITE_USDC_TOKEN_ADDRESS ??
  import.meta.env.NEXT_PUBLIC_USDC_TOKEN_ADDRESS ??
  "0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d"
).trim();

const rawUsdcDecimals =
  import.meta.env.VITE_USDC_DECIMALS ??
  import.meta.env.NEXT_PUBLIC_USDC_DECIMALS ??
  "6";
const parsedUsdcDecimals = Number.parseInt(String(rawUsdcDecimals), 10);
const usdcDecimals = Number.isFinite(parsedUsdcDecimals) && parsedUsdcDecimals >= 0 ? parsedUsdcDecimals : 6;
const STEALTH_META_ADDRESS_RE = /^0x[0-9a-fA-F]{132}$/;
const MAX_UINT256 = (1n << 256n) - 1n;

function formatDisplayAmount(raw: string, decimals: number): string {
  if (!raw) {
    return "0";
  }
  try {
    return formatUnits(BigInt(raw), decimals);
  } catch {
    return "0";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isFeeCapTooLowError(error: unknown): boolean {
  const message = error instanceof Error ? error.message.toLowerCase() : "";
  return (
    message.includes("max fee per gas less than block base fee") ||
    message.includes("fee cap less than block base fee")
  );
}

function applyMakerToTypedData(rawTypedData: unknown, maker: `0x${string}`): unknown {
  if (!isRecord(rawTypedData)) {
    return rawTypedData;
  }
  const currentMessage = isRecord(rawTypedData.message) ? rawTypedData.message : {};
  const nextMessage: Record<string, unknown> = { ...currentMessage };

  // Common fields used by EIP-712 payloads in this flow.
  nextMessage.maker = maker;
  if (typeof nextMessage.owner === "string") {
    nextMessage.owner = maker;
  }
  if (typeof nextMessage.from === "string") {
    nextMessage.from = maker;
  }
  if (isRecord(nextMessage.order)) {
    nextMessage.order = {
      ...nextMessage.order,
      maker,
    };
  }
  if (isRecord(nextMessage.witness)) {
    nextMessage.witness = {
      ...nextMessage.witness,
      maker,
    };
  }

  return {
    ...rawTypedData,
    message: nextMessage,
  };
}

function hydrateQuoteWithMaker(
  quote: QuoteOrderResponse,
  maker: `0x${string}`
): QuoteOrderResponse {
  return {
    ...quote,
    order: {
      ...quote.order,
      maker,
    },
    orderTypedData: applyMakerToTypedData(quote.orderTypedData, maker),
    permit2TypedData: applyMakerToTypedData(quote.permit2TypedData, maker),
  };
}

const SendPage = ({ onNavigate, activeAddress, onAddressChange }: SendPageProps) => {
  const token: Token = "USDC";
  const quoteToken = defaultUsdcTokenAddress;
  const [amount, setAmount] = useState("");
  const [stealthMode, setStealthMode] = useState(true);
  const [recipientAddress, setRecipientAddress] = useState("");
  const [quoteResult, setQuoteResult] = useState<QuoteOrderResponse | null>(null);
  const [orderSig, setOrderSig] = useState<Hex | "">("");
  const [permit2Sig, setPermit2Sig] = useState<Hex | "">("");
  const [quoteError, setQuoteError] = useState("");
  const [signError, setSignError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitStatus, setSubmitStatus] = useState("");
  const [isQuoting, setIsQuoting] = useState(false);
  const [isApprovingAllowance, setIsApprovingAllowance] = useState(false);
  const [isSigning, setIsSigning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resolvedRecipient, setResolvedRecipient] = useState<ResolvedRecipient | null>(null);

  const { address, isConnected, connector } = useAccount();
  const chainId = useChainId();
  const { connect, connectors, isPending: isConnecting, error: connectError } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChainAsync, isPending: isSwitchingChain } = useSwitchChain();
  const { signTypedDataAsync } = useSignTypedData();
  const { writeContractAsync } = useWriteContract();
  const publicClient = usePublicClient();

  useEffect(() => {
    onAddressChange(address ?? "");
  }, [address, onAddressChange]);

  useEffect(() => {
    setQuoteResult(null);
    setOrderSig("");
    setPermit2Sig("");
    setResolvedRecipient(null);
    setQuoteError("");
    setSignError("");
    setSubmitError("");
    setSubmitStatus("");
  }, [stealthMode]);

  const makerAddress = address ?? activeAddress;
  const amountInSmallestUnit = useMemo(
    () => toSmallestUnitAmount(amount, usdcDecimals),
    [amount]
  );
  const recipient = recipientAddress.trim();
  const isStealthMetaAddressInput = STEALTH_META_ADDRESS_RE.test(recipient);
  const canQuote =
    recipient.length > 0 &&
    amountInSmallestUnit.length > 0 &&
    amountInSmallestUnit !== "0";
  const isWrongChain = isConnected && chainId !== targetChain.id;
  const isQuoteTokenAddress = isAddress(quoteToken);

  const { data: usdcBalanceRaw, refetch: refetchUsdcBalance } = useReadContract({
    abi: erc20Abi,
    address: isQuoteTokenAddress ? (quoteToken as `0x${string}`) : undefined,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: {
      enabled: Boolean(address && isQuoteTokenAddress),
    },
  });

  const usdcBalance = useMemo(() => {
    if (typeof usdcBalanceRaw !== "bigint") {
      return "";
    }
    return formatUnits(usdcBalanceRaw, usdcDecimals);
  }, [usdcBalanceRaw]);

  const totalWithFee = useMemo(() => {
    if (!quoteResult) {
      return "";
    }

    try {
      return (BigInt(amountInSmallestUnit || "0") + BigInt(quoteResult.feeQuote)).toString();
    } catch {
      return "";
    }
  }, [amountInSmallestUnit, quoteResult]);

  const relayFeeDisplay = useMemo(() => {
    if (!quoteResult) {
      return "-";
    }
    return formatDisplayAmount(quoteResult.feeQuote, usdcDecimals);
  }, [quoteResult]);

  const totalWithFeeDisplay = useMemo(() => {
    if (!totalWithFee) {
      return "-";
    }
    return formatDisplayAmount(totalWithFee, usdcDecimals);
  }, [totalWithFee]);


  const isSendingFlow = isQuoting || isApprovingAllowance || isSigning || isSubmitting || isSwitchingChain;
  const sendActionLabel = !isConnected
    ? "Connect Wallet to Send"
    : isQuoting
      ? "1/4 Requesting Quote..."
      : isApprovingAllowance
        ? "2/4 Approving USDC..."
        : isSigning || isSwitchingChain
          ? "3/4 Awaiting Signatures..."
          : isSubmitting
            ? "4/4 Submitting..."
          : "Send Private Payment";
  async function ensureTargetChain(): Promise<void> {
    if (!isConnected) {
      throw new Error("Connect your wallet first.");
    }
    if (chainId === targetChain.id) {
      return;
    }
    await switchChainAsync({ chainId: targetChain.id });
  }

  async function getBoostedFeeOverrides() {
    if (!publicClient) {
      return null;
    }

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
      maxFeePerGas = await publicClient.getGasPrice();
    }

    const baseFee = latestBlock.baseFeePerGas ?? maxFeePerGas;
    const boostedPriorityFee = maxPriorityFeePerGas * 2n;
    const boostedMaxFee = baseFee * 2n + boostedPriorityFee + 5_000_000n;

    return {
      maxFeePerGas: boostedMaxFee,
      maxPriorityFeePerGas: boostedPriorityFee,
    } as const;
  }

  async function ensurePermit2Allowance(requiredAmount: bigint): Promise<void> {
    if (!address) {
      throw new Error("Connect your wallet first.");
    }
    if (!publicClient) {
      throw new Error("Public client not available.");
    }
    if (!isAddress(quoteToken)) {
      throw new Error("USDC token config is invalid.");
    }

    const currentAllowance = await publicClient.readContract({
      address: quoteToken as `0x${string}`,
      abi: erc20Abi,
      functionName: "allowance",
      args: [address, PERMIT2_CONTRACT_ADDRESS],
    });

    if (currentAllowance >= requiredAmount) {
      return;
    }

    await ensureTargetChain();

    setSubmitStatus(
      `Approving USDC for Permit2 (${shortenHex(PERMIT2_CONTRACT_ADDRESS)}) for amount + fee...`
    );

    const approveTx = {
      chainId: targetChain.id,
      address: quoteToken as `0x${string}`,
      abi: erc20Abi,
      functionName: "approve",
      args: [PERMIT2_CONTRACT_ADDRESS, MAX_UINT256],
    } as const;

    let approvalHash: `0x${string}`;
    try {
      approvalHash = await writeContractAsync(approveTx);
    } catch (error) {
      if (!isFeeCapTooLowError(error)) {
        throw error;
      }

      const boostedFees = await getBoostedFeeOverrides();
      if (!boostedFees) {
        throw error;
      }

      approvalHash = await writeContractAsync({
        ...approveTx,
        ...boostedFees,
      });
    }

    const receipt = await publicClient.waitForTransactionReceipt({ hash: approvalHash });
    if (receipt.status !== "success") {
      throw new Error("Permit2 approval transaction reverted.");
    }

    setSubmitStatus("Permit2 allowance updated. Continuing...");
  }

  function applyLocalStealthMetaResolution(inputMetaAddress: string): ResolvedRecipient {
    const derived = deriveStealthRecipient(inputMetaAddress as Hex);
    const parsed: ResolvedRecipient = {
      input: inputMetaAddress,
      type: "stealth_meta",
      resolvedRecipient: derived.stealthAddress as Address,
      ephemeralPubKey: derived.ephemeralPubKey,
      metadata: derived.metadata,
    };
    setResolvedRecipient(parsed);
    return parsed;
  }

  function applyQuoteRecipientResolution(
    resolution: QuoteRecipientResolution | undefined
  ): ResolvedRecipient | null {
    if (
      !resolution ||
      typeof resolution.resolvedRecipient !== "string" ||
      !isAddress(resolution.resolvedRecipient)
    ) {
      setResolvedRecipient(null);
      return null;
    }

    const parsed: ResolvedRecipient = {
      input: typeof resolution.input === "string" ? resolution.input : recipient,
      type: resolution.type,
      resolvedRecipient: resolution.resolvedRecipient,
      ensName: typeof resolution.ensName === "string" ? resolution.ensName : undefined,
      handle: typeof resolution.handle === "string" ? resolution.handle : undefined,
      ownerAddress:
        typeof resolution.ownerAddress === "string" && isAddress(resolution.ownerAddress)
          ? resolution.ownerAddress
          : undefined,
      ephemeralPubKey:
        typeof resolution.ephemeralPubKey === "string" && /^0x[a-fA-F0-9]+$/.test(resolution.ephemeralPubKey)
          ? (resolution.ephemeralPubKey as Hex)
          : undefined,
      metadata:
        typeof resolution.metadata === "string" && /^0x[a-fA-F0-9]+$/.test(resolution.metadata)
          ? (resolution.metadata as Hex)
          : undefined,
    };

    setResolvedRecipient(parsed);
    return parsed;
  }

  async function requestQuoteForCurrentInput(): Promise<{
    quote: QuoteOrderResponse;
    resolved: ResolvedRecipient | null;
  }> {
    if (!canQuote) {
      throw new Error("Enter a recipient (@handle, name.eth, or 0x address) and valid amount.");
    }
    if (!isAddress(quoteToken)) {
      throw new Error("USDC token config is invalid. Set VITE_USDC_TOKEN_ADDRESS to a valid 0x address.");
    }
    if (!stealthMode && !isAddress(recipient)) {
      throw new Error("When Stealth Mode is off, recipient must be a 0x address.");
    }

    let quoteRecipient = recipient;
    let localResolvedRecipient: ResolvedRecipient | null = null;
    if (stealthMode && isStealthMetaAddressInput) {
      localResolvedRecipient =
        resolvedRecipient?.type === "stealth_meta" && resolvedRecipient.input === recipient
          ? resolvedRecipient
          : applyLocalStealthMetaResolution(recipient);
      quoteRecipient = localResolvedRecipient.resolvedRecipient;
    }

    const response = await quoteOrder({
      maker: address,
      recipient: quoteRecipient,
      token: quoteToken,
      amount: amountInSmallestUnit,
    });

    setQuoteResult(response);
    const resolved = localResolvedRecipient ?? applyQuoteRecipientResolution(response.recipientResolution);
    return { quote: response, resolved };
  }

  async function signQuotePayloads(
    baseQuote: QuoteOrderResponse
  ): Promise<{ hydratedQuote: QuoteOrderResponse; signatures: SignaturePair }> {
    if (!address) {
      throw new Error("Wallet address not found. Reconnect and try again.");
    }

    await ensureTargetChain();

    const hydratedQuote = hydrateQuoteWithMaker(baseQuote, address);
    setQuoteResult(hydratedQuote);

    const permit2Payload = toSignableTypedDataPayload(hydratedQuote.permit2TypedData);
    const orderPayload = toSignableTypedDataPayload(hydratedQuote.orderTypedData);

    const signTypedDataWithWallet = signTypedDataAsync as (parameters: {
      account: `0x${string}`;
      domain: Record<string, unknown>;
      types: Record<string, unknown>;
      primaryType: string;
      message: Record<string, unknown>;
    }) => Promise<Hex>;

    const nextPermit2Sig = await signTypedDataWithWallet({
      account: address,
      domain: permit2Payload.domain,
      types: permit2Payload.types,
      primaryType: permit2Payload.primaryType,
      message: permit2Payload.message,
    });

    const nextOrderSig = await signTypedDataWithWallet({
      account: address,
      domain: orderPayload.domain,
      types: orderPayload.types,
      primaryType: orderPayload.primaryType,
      message: orderPayload.message,
    });

    return {
      hydratedQuote,
      signatures: {
        orderSig: nextOrderSig,
        permit2Sig: nextPermit2Sig,
      },
    };
  }

  async function submitSignedOrder(
    currentQuote: QuoteOrderResponse,
    signatures: SignaturePair,
    currentResolvedRecipient: ResolvedRecipient | null
  ): Promise<void> {
    if (!currentQuote.quoteId) {
      throw new Error("Quote is missing quoteId. Request a new quote.");
    }

    const response = await submitOrder({
      quoteId: currentQuote.quoteId,
      order: currentQuote.order,
      orderSig: signatures.orderSig,
      permit2Sig: signatures.permit2Sig,
      ...(currentResolvedRecipient?.ephemeralPubKey && currentResolvedRecipient?.metadata
        ? {
            ephemeralPubKey: currentResolvedRecipient.ephemeralPubKey,
            metadata: currentResolvedRecipient.metadata,
          }
        : {}),
    });
    const txHash = typeof response.txHash === "string" ? response.txHash : "";
    const status = typeof response.status === "string" ? response.status : "submitted";
    if (!txHash) {
      setSubmitStatus(status);
      return;
    }

    setSubmitStatus(`${status}: ${txHash}`);
    setQuoteResult(null);
    setOrderSig("");
    setPermit2Sig("");
    setResolvedRecipient(null);

    if (publicClient) {
      try {
        const receipt = await publicClient.waitForTransactionReceipt({
          hash: txHash as `0x${string}`,
          confirmations: 1,
        });
        if (receipt.status === "success") {
          setSubmitStatus(`confirmed: ${txHash}`);
          setAmount("");
          setRecipientAddress("");
        } else {
          setSubmitStatus(`reverted: ${txHash}`);
        }
      } catch {
        setSubmitStatus(`submitted: ${txHash} (confirmation pending)`);
      }
    }

    void refetchUsdcBalance();
  }

  async function handleOneClickSend(): Promise<void> {
    setQuoteError("");
    setSignError("");
    setSubmitError("");
    setSubmitStatus("");
    setQuoteResult(null);
    setOrderSig("");
    setPermit2Sig("");
    setResolvedRecipient(null);

    if (!isConnected || !address) {
      setSubmitError("Connect your wallet first.");
      return;
    }

    let nextQuote: QuoteOrderResponse | null = null;
    let nextResolvedRecipient: ResolvedRecipient | null = null;

    setIsQuoting(true);
    try {
      const quoteStep = await requestQuoteForCurrentInput();
      nextQuote = quoteStep.quote;
      nextResolvedRecipient = quoteStep.resolved;
    } catch (error) {
      setQuoteError(toErrorMessage(error, "Failed to get quote."));
      return;
    } finally {
      setIsQuoting(false);
    }

    if (!nextQuote) {
      return;
    }

    let signedQuote: QuoteOrderResponse = nextQuote;
    let signatures: SignaturePair | null = null;

    setIsApprovingAllowance(true);
    try {
      const requiredAmount = BigInt(nextQuote.order.amount) + BigInt(nextQuote.order.fee);
      await ensurePermit2Allowance(requiredAmount);
    } catch (error) {
      setSubmitError(toErrorMessage(error, "Failed to approve Permit2 allowance."));
      return;
    } finally {
      setIsApprovingAllowance(false);
    }

    setIsSigning(true);
    try {
      const signed = await signQuotePayloads(nextQuote);
      signedQuote = signed.hydratedQuote;
      signatures = signed.signatures;
      setOrderSig(signed.signatures.orderSig);
      setPermit2Sig(signed.signatures.permit2Sig);
    } catch (error) {
      setSignError(toErrorMessage(error, "Failed to sign typed data."));
      return;
    } finally {
      setIsSigning(false);
    }

    if (!signatures) {
      return;
    }

    setIsSubmitting(true);
    try {
      await submitSignedOrder(signedQuote, signatures, nextResolvedRecipient);
    } catch (error) {
      setSubmitError(toErrorMessage(error, "Failed to submit order."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#18181B] md:flex-row">
      <Sidebar currentPage="send" onNavigate={onNavigate} />

      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="mb-1 text-3xl font-bold md:text-4xl">Send Private Payment</h1>
            <div className="text-sm text-[#A1A1AA]">
              Active Wallet: <span className="font-medium break-all text-white">{makerAddress || "Not connected"}</span>
            </div>
            {usdcBalance ? (
              <div className="mt-1 text-xs text-[#A1A1AA]">
                USDC Balance: <span className="font-medium text-white">{usdcBalance}</span>
              </div>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-3 md:gap-4">
            <div className="flex items-center gap-2 rounded-lg border border-[#3F3F46] bg-[#27272A] px-4 py-2 text-xs">
              <div className={`h-2 w-2 rounded-full ${isWrongChain ? "bg-amber-500" : "bg-[#10B981]"}`} />
              <span className="text-[#A1A1AA]">
                {isWrongChain ? "WRONG NETWORK" : "ARBITRUM SEPOLIA CONNECTED"}
              </span>
            </div>
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#6366F1]" />
          </div>
        </header>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px]">
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#3F3F46] bg-[#27272A] p-6">
              <label className="mb-3 block text-[10px] font-bold uppercase tracking-widest text-[#71717A]">
                Wallet Connection
              </label>
              {!isConnected ? (
                <div className="mb-4 flex flex-wrap gap-2">
                  {connectors.map((connectorItem) => (
                    <button
                      key={connectorItem.uid}
                      onClick={() => connect({ connector: connectorItem })}
                      disabled={isConnecting}
                      className="rounded-lg border border-[#3F3F46] bg-[#18181B] px-3 py-2 text-xs font-bold uppercase tracking-wider transition-colors hover:border-[#8B5CF6] disabled:opacity-60"
                    >
                      {isConnecting ? "Connecting..." : `Connect ${connectorItem.name}`}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="mb-4 flex flex-col gap-3 rounded-xl border border-[#3F3F46] bg-[#18181B] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-xs">
                    <div className="font-bold break-all">{shortenHex(makerAddress)}</div>
                    <div className="text-[#A1A1AA]">{connector?.name ?? "Wallet"}</div>
                  </div>
                  <button
                    onClick={() => disconnect()}
                    className="rounded-lg border border-[#3F3F46] px-3 py-1.5 text-xs font-bold uppercase tracking-wider hover:border-[#8B5CF6]"
                  >
                    Disconnect
                  </button>
                </div>
              )}
              {connectError ? (
                <div className="mt-2 text-xs text-red-300">{toErrorMessage(connectError, "Wallet connect error.")}</div>
              ) : null}
              {isWrongChain ? (
                <div className="mt-2 text-xs text-amber-300">
                  Switch network to Arbitrum Sepolia ({targetChain.id}) before signing/submitting.
                </div>
              ) : null}
            </div>

            <div className="rounded-2xl border border-[#3F3F46] bg-[#27272A] p-6">
              <label className="mb-4 block text-[10px] font-bold uppercase tracking-widest text-[#71717A]">
                You Send
              </label>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <input
                  type="text"
                  value={amount}
                  onChange={(event) => setAmount(sanitizeAmountInput(event.target.value))}
                  className="mono w-full flex-1 bg-transparent text-3xl font-bold focus:outline-none sm:text-4xl md:text-5xl"
                  placeholder="0.00"
                />
                <div className="flex items-center gap-2 rounded-lg border border-[#3F3F46] bg-[#18181B] px-4 py-3 font-bold">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-500 text-xs text-white">
                    $
                  </div>
                  <span>{token}</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#3F3F46] bg-[#27272A] p-6">
              <label className="mb-4 block text-[10px] font-bold uppercase tracking-widest text-[#71717A]">
                Recipient Address
              </label>
              <div className="flex items-center overflow-hidden rounded-xl border border-[#3F3F46] bg-[#18181B] transition-all focus-within:border-[#8B5CF6] focus-within:ring-4 focus-within:ring-indigo-500/10">
                <input
                  type="text"
                  value={recipientAddress}
                  onChange={(event) => {
                    setRecipientAddress(event.target.value);
                    setResolvedRecipient(null);
                  }}
                  className="mono flex-1 bg-transparent px-4 py-4 text-sm focus:outline-none"
                  placeholder="name.eth, stealth meta address, or 0x..."
                />
              </div>
              {resolvedRecipient ? (
                <div className="mt-2 space-y-1 text-xs text-emerald-300">
                  <div>
                    Recipient: {resolvedRecipient.ensName ? `${resolvedRecipient.ensName} ` : ""}
                    {resolvedRecipient.ownerAddress ?? resolvedRecipient.resolvedRecipient}
                  </div>
                  {resolvedRecipient.type === "ens" ? (
                    <div className="text-cyan-300">
                      Rotating stealth recipient: {resolvedRecipient.resolvedRecipient}
                    </div>
                  ) : resolvedRecipient.type === "stealth_meta" ? (
                    <div className="text-cyan-300">
                      Derived one-time recipient from stealth meta address (MetaMask-sendable).
                    </div>
                  ) : null}
                  {resolvedRecipient.type === "stealth_meta" && resolvedRecipient.ephemeralPubKey ? (
                    <div className="text-[#A1A1AA]">
                      Ephemeral pubkey: {shortenHex(resolvedRecipient.ephemeralPubKey)}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            {quoteResult ? (
              <div className="rounded-2xl border border-[#3F3F46] bg-[#27272A] p-6">
                <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#A1A1AA]">
                  Auto Signatures
                </h3>
                <div className="mb-4 text-xs text-[#A1A1AA]">
                  Permit2 and order signatures are requested automatically after quote generation.
                </div>
                <div className="space-y-2 text-xs">
                  <div className="rounded-lg border border-[#3F3F46] bg-[#18181B] p-3">
                    <div className="mb-1 text-[#A1A1AA]">Order Signature</div>
                    <div className="mono">{orderSig ? shortenHex(orderSig) : "Not signed yet"}</div>
                  </div>
                  <div className="rounded-lg border border-[#3F3F46] bg-[#18181B] p-3">
                    <div className="mb-1 text-[#A1A1AA]">Permit2 Signature</div>
                    <div className="mono">{permit2Sig ? shortenHex(permit2Sig) : "Not signed yet"}</div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          <aside className="h-fit rounded-2xl border border-[#3F3F46] bg-[#27272A] p-6 lg:sticky lg:top-8">
            <h3 className="mb-6 text-lg font-bold">Transaction Summary</h3>

            <div className="mb-6 flex items-center justify-between rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#8B5CF6] text-white">
                  <Lock size={20} />
                </div>
                <div>
                  <div className="text-sm font-bold">Stealth Mode</div>
                  <div className="text-[10px] font-bold uppercase text-[#8B5CF6]">
                    Fully Anonymous
                  </div>
                </div>
              </div>
              <label className="relative inline-flex cursor-pointer items-center">
                <input
                  type="checkbox"
                  checked={stealthMode}
                  onChange={(event) => setStealthMode(event.target.checked)}
                  className="peer sr-only"
                />
                <div className="peer h-6 w-12 rounded-full bg-[#3F3F46] after:absolute after:left-[3px] after:top-[3px] after:h-[18px] after:w-[18px] after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-[#8B5CF6] peer-checked:after:translate-x-full peer-checked:after:border-white" />
              </label>
            </div>

            <div className="mb-6 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-[#A1A1AA]">Amount ({token})</span>
                <span className="font-medium">{amount || "0"}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#A1A1AA]">Privacy Relay Fee</span>
                <span className="font-medium">{relayFeeDisplay}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#A1A1AA]">Relayer Priority</span>
                <span className="rounded bg-indigo-500/10 px-2 py-0.5 text-[10px] font-bold uppercase text-[#8B5CF6]">
                  Instant
                </span>
              </div>
            </div>

            <div className="mb-6 rounded-xl bg-[#18181B] p-5 text-center">
              <div className="mb-2 text-xs font-bold uppercase tracking-widest text-[#71717A]">
                Total Amount
              </div>
              <div className="mb-1 text-3xl font-bold text-[#8B5CF6]">{totalWithFeeDisplay}</div>
              <div className="text-sm text-[#A1A1AA]">{quoteResult ? token : "Request quote first"}</div>
            </div>

            <button
              onClick={() => {
                void handleOneClickSend();
              }}
              disabled={isSendingFlow}
              className="mb-4 w-full rounded-xl bg-[#8B5CF6] py-4 text-lg font-bold text-white shadow-2xl transition-all hover:bg-[#7C3AED] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {sendActionLabel}
            </button>

            {quoteError ? (
              <div className="mb-3 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-300">
                {quoteError}
              </div>
            ) : null}
            {signError ? (
              <div className="mb-3 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-300">
                {signError}
              </div>
            ) : null}
            {submitError ? (
              <div className="mb-3 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-300">
                {submitError}
              </div>
            ) : null}
            {submitStatus ? (
              <div className="mb-3 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                {submitStatus}
              </div>
            ) : null}

            <div className="mb-6 text-center text-[10px] font-bold uppercase tracking-widest text-[#71717A]">
              Secured by Zero-Knowledge Proofs
            </div>

            <div className="space-y-3 rounded-xl border border-[#3F3F46] bg-[#18181B] p-4">
              <div className="mb-1 text-[10px] font-bold uppercase text-[#71717A]">Network Status</div>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-[#10B981]" />
                <span className="text-xs font-medium">
                  Arbitrum Sepolia ({targetChain.id})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-[#10B981]" />
                <span className="text-xs font-medium">Stealth Relay API</span>
                <span className="ml-auto text-xs text-[#10B981]">Active</span>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};

export default SendPage;
