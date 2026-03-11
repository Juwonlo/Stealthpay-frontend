import { useEffect, useMemo, useState } from "react";
import { erc20Abi, formatUnits, isAddress } from "viem";
import { useAccount, useBalance, useReadContract } from "wagmi";

const rawUsdcTokenAddress = (
  import.meta.env.VITE_USDC_TOKEN_ADDRESS ??
  import.meta.env.NEXT_PUBLIC_USDC_TOKEN_ADDRESS ??
  "0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d"
).trim();

const rawUsdcDecimals =
  import.meta.env.VITE_USDC_DECIMALS ??
  import.meta.env.NEXT_PUBLIC_USDC_DECIMALS ??
  "6";

const parsedUsdcDecimals = Number.parseInt(String(rawUsdcDecimals), 10);
const usdcDecimals =
  Number.isFinite(parsedUsdcDecimals) && parsedUsdcDecimals >= 0 ? parsedUsdcDecimals : 6;
const usdcTokenAddress = isAddress(rawUsdcTokenAddress)
  ? (rawUsdcTokenAddress as `0x${string}`)
  : undefined;

function formatUsd(value: number): string {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
}

function formatTokenAmount(value: number, maxFractionDigits = 6): string {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxFractionDigits,
  });
}

function parseNumber(value: string): number {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export interface PortfolioAsset {
  name: string;
  symbol: "USDC" | "ETH";
  icon: string;
  color: string;
  balance: number;
  balanceLabel: string;
  usdValue: number | null;
  usdLabel: string;
}

export function usePortfolio() {
  const { address, isConnected } = useAccount();
  const { data: nativeBalance, isLoading: isNativeLoading } = useBalance({
    address,
    query: { enabled: Boolean(address) },
  });
  const { data: usdcBalanceRaw, isLoading: isUsdcLoading } = useReadContract({
    abi: erc20Abi,
    address: usdcTokenAddress,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: {
      enabled: Boolean(address && usdcTokenAddress),
    },
  });
  const [ethUsdPrice, setEthUsdPrice] = useState<number | null>(null);
  const [isPriceLoading, setIsPriceLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const fetchEthPrice = async (): Promise<void> => {
      setIsPriceLoading(true);
      try {
        const response = await fetch(
          "https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd"
        );
        const payload = (await response.json()) as { ethereum?: { usd?: number } };
        const price = payload.ethereum?.usd;
        if (!cancelled && typeof price === "number" && Number.isFinite(price) && price > 0) {
          setEthUsdPrice(price);
        }
      } catch {
        if (!cancelled) {
          setEthUsdPrice(null);
        }
      } finally {
        if (!cancelled) {
          setIsPriceLoading(false);
        }
      }
    };

    void fetchEthPrice();
    const intervalId = window.setInterval(() => {
      void fetchEthPrice();
    }, 60_000);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, []);

  const ethBalance = useMemo(() => {
    if (!nativeBalance) {
      return 0;
    }
    return parseNumber(formatUnits(nativeBalance.value, nativeBalance.decimals));
  }, [nativeBalance]);

  const usdcBalance = useMemo(() => {
    if (typeof usdcBalanceRaw !== "bigint") {
      return 0;
    }
    return parseNumber(formatUnits(usdcBalanceRaw, usdcDecimals));
  }, [usdcBalanceRaw]);

  const usdcUsdValue = usdcBalance;
  const ethUsdValue = ethUsdPrice === null ? null : ethBalance * ethUsdPrice;
  const knownEthUsd = ethUsdValue ?? 0;
  const totalUsd = usdcUsdValue + knownEthUsd;

  const assets = useMemo<PortfolioAsset[]>(
    () => [
      {
        name: "USD Coin",
        symbol: "USDC",
        icon: "$",
        color: "bg-blue-500",
        balance: usdcBalance,
        balanceLabel: formatTokenAmount(usdcBalance, 6),
        usdValue: usdcUsdValue,
        usdLabel: formatUsd(usdcUsdValue),
      },
      {
        name: "Ethereum",
        symbol: "ETH",
        icon: "E",
        color: "bg-slate-500",
        balance: ethBalance,
        balanceLabel: formatTokenAmount(ethBalance, 6),
        usdValue: ethUsdValue,
        usdLabel: ethUsdValue === null ? "Price unavailable" : formatUsd(ethUsdValue),
      },
    ],
    [ethBalance, ethUsdValue, usdcBalance]
  );

  const isLoading = isNativeLoading || isUsdcLoading || isPriceLoading;
  const statusLabel = !isConnected
    ? "Connect wallet to load live data."
    : isLoading
      ? "Loading live wallet data..."
      : "Live wallet data";

  return {
    isConnected,
    address: address ?? "",
    assets,
    totalUsd,
    totalUsdLabel: isConnected ? formatUsd(totalUsd) : "--",
    statusLabel,
    isLoading,
  };
}
