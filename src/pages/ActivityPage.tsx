import { useState } from "react";
import { Clock, Download, ExternalLink, Filter } from "lucide-react";
import Sidebar from "../components/Sidebar";
import { ApiError, getOrdersByMaker, type ApiOrder } from "../lib/api";
import type { Page } from "../types";

interface ActivityPageProps {
  onNavigate: (page: Page) => void;
  activeAddress: string;
  onAddressChange: (address: string) => void;
}

function shortenAddress(address: string): string {
  if (!address.startsWith("0x") || address.length < 12) {
    return address;
  }
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

const ActivityPage = ({ onNavigate, activeAddress, onAddressChange }: ActivityPageProps) => {
  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [limit, setLimit] = useState("50");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLoadHistory(): Promise<void> {
    const maker = activeAddress.trim();
    if (!maker.startsWith("0x")) {
      setError("Enter a valid maker wallet address (0x...) first.");
      return;
    }

    setError("");
    setIsLoading(true);
    try {
      const parsedLimit = Number.parseInt(limit, 10);
      const safeLimit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? parsedLimit : 50;
      const response = await getOrdersByMaker(maker, safeLimit);
      setOrders(Array.isArray(response.orders) ? response.orders : []);
    } catch (apiError) {
      const message = apiError instanceof ApiError ? apiError.message : "Failed to load activity.";
      setError(message);
      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#18181B] md:flex-row">
      <Sidebar currentPage="activity" onNavigate={onNavigate} />
      <main className="flex-1 p-4 md:p-8">
        <header className="mb-10 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="mb-2 text-4xl font-bold">Activity</h1>
            <p className="text-sm font-medium text-[#A1A1AA]">
              History from <code>/v1/orders/:maker?limit=50</code>
            </p>
          </div>
          <div className="flex gap-3">
            <button className="flex items-center gap-2 rounded-xl border border-[#3F3F46] bg-[#27272A] px-4 py-2 text-sm font-bold hover:bg-[#3F3F46]">
              <Filter size={18} /> Filter
            </button>
            <button className="flex items-center gap-2 rounded-xl border border-[#3F3F46] bg-[#27272A] px-4 py-2 text-sm font-bold hover:bg-[#3F3F46]">
              <Download size={18} /> Export
            </button>
          </div>
        </header>

        <div className="mb-6 rounded-2xl border border-[#3F3F46] bg-[#27272A] p-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_120px_180px]">
            <input
              type="text"
              value={activeAddress}
              onChange={(event) => onAddressChange(event.target.value)}
              className="mono rounded-xl border border-[#3F3F46] bg-[#18181B] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              placeholder="Maker address (0x...)"
            />
            <input
              type="text"
              value={limit}
              onChange={(event) => setLimit(event.target.value.replace(/[^\d]/g, ""))}
              className="mono rounded-xl border border-[#3F3F46] bg-[#18181B] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              placeholder="Limit"
            />
            <button
              onClick={() => {
                void handleLoadHistory();
              }}
              disabled={isLoading}
              className="rounded-xl bg-[#8B5CF6] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#7C3AED] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? "Loading..." : "Load Activity"}
            </button>
          </div>
          {error ? <div className="mt-3 text-xs text-red-300">{error}</div> : null}
        </div>

        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.nonce}
              className="flex flex-col gap-4 rounded-2xl border border-[#3F3F46] bg-[#27272A] p-5 transition-all hover:border-[#8B5CF6] md:flex-row md:items-center md:justify-between"
            >
              <div className="flex items-center gap-5">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                  <Clock size={24} />
                </div>
                <div>
                  <div className="flex items-center gap-2 font-bold">
                    Sent {order.amount}
                    <span className="rounded bg-[#8B5CF6]/10 px-2 py-0.5 text-[10px] font-bold uppercase text-[#8B5CF6]">
                      Shielded
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-[#71717A]">
                    Recipient {shortenAddress(order.recipient)} • Token {shortenAddress(order.token)}
                  </div>
                  <div className="mt-1 text-xs text-[#71717A]">
                    Fee {order.fee} • Nonce {order.nonce} • Deadline {order.deadline}
                  </div>
                </div>
              </div>
              <button className="p-3 text-[#71717A] transition-colors hover:text-[#8B5CF6]">
                <ExternalLink size={20} />
              </button>
            </div>
          ))}
          {!orders.length && !isLoading ? (
            <div className="rounded-2xl border border-[#3F3F46] bg-[#27272A] p-6 text-sm text-[#A1A1AA]">
              No history loaded yet.
            </div>
          ) : null}
        </div>
      </main>
    </div>
  );
};

export default ActivityPage;
