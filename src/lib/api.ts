const rawApiBaseUrl =
  import.meta.env.VITE_API_BASE_URL ??
  import.meta.env.NEXT_PUBLIC_API_BASE_URL ??
  "http://localhost:3001";

export const API_BASE_URL = String(rawApiBaseUrl).replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export interface ApiHealthResponse {
  status?: string;
  db?: string;
  chain?: string;
  solverBalance?: string;
  [key: string]: unknown;
}

export interface ApiOrder {
  maker: string;
  token: string;
  amount: string;
  fee: string;
  recipient: string;
  schemeId: number;
  deadline: number;
  nonce: string;
  [key: string]: unknown;
}

export interface QuoteOrderRequest {
  maker?: string;
  recipient: string;
  token: string;
  amount: string;
}

export interface QuoteRecipientResolution {
  input: string;
  type: "address" | "ens";
  resolvedRecipient: string;
  ensName?: string;
  handle?: string;
  ownerAddress?: string;
  ephemeralPubKey?: string;
  metadata?: string;
  rotationWindow?: {
    windowId: number;
    windowStart: number;
    windowEnd: number;
  };
  [key: string]: unknown;
}

export interface QuoteOrderResponse {
  quoteId: string;
  quoteExpiresAt: string;
  feeQuote: string;
  order: ApiOrder;
  permit2TypedData: unknown;
  orderTypedData: unknown;
  recipientResolution?: QuoteRecipientResolution;
  [key: string]: unknown;
}

export interface SubmitOrderRequest {
  quoteId: string;
  order: ApiOrder;
  orderSig: string;
  permit2Sig: string;
  ephemeralPubKey?: string;
  metadata?: string;
}

export interface SubmitOrderResponse {
  txHash?: string;
  status?: string;
  [key: string]: unknown;
}

export interface RegistryCheckResponse {
  isRegistered: boolean;
  [key: string]: unknown;
}

export interface RegistryMetaResponse {
  address: string;
  schemeId: number;
  metaAddress: string;
  spendingPubKey: string;
  viewingPubKey: string;
  isRegistered: boolean;
  [key: string]: unknown;
}

export interface RegistryRegistrationSummary {
  address: string;
  schemeId: number;
  status: "registered" | "unregistered" | "unknown";
  isRegistered: boolean | null;
  requiresRegistration: boolean;
  metaAddress?: string;
  spendingPubKey?: string;
  viewingPubKey?: string;
  [key: string]: unknown;
}

export interface PreparedRegistryRegistrationBundle {
  schemeId: number;
  metaAddress: string;
  spendingPrivateKey: string;
  viewingPrivateKey: string;
  spendingPubKey: string;
  viewingPubKey: string;
  spendingPublicKeyUncompressed?: string;
  viewingPublicKeyUncompressed?: string;
  [key: string]: unknown;
}

export interface PreparedRegistryRegistration {
  address: string;
  schemeId: number;
  allocationStatus: "created" | "existing";
  allocatedAt: string;
  registrationBundle: PreparedRegistryRegistrationBundle;
  [key: string]: unknown;
}

export interface RegistryPrepareResponse {
  success: boolean;
  address: string;
  schemeId: number;
  currentRegistration: RegistryRegistrationSummary;
  preparedRegistration: PreparedRegistryRegistration | null;
  registrationBundle: PreparedRegistryRegistrationBundle | null;
  [key: string]: unknown;
}

export interface ApiInboxItem {
  stealthAddress?: string;
  caller?: string;
  sender?: string;
  ephemeralPubKey?: string;
  metadata?: string;
  txHash?: string;
  blockNumber?: string;
  timestamp?: string;
  schemeId?: number;
  amount?: string;
  token?: string;
  tokenSymbol?: string;
  [key: string]: unknown;
}

export interface InboxResponse {
  address: string;
  announcements: ApiInboxItem[];
  count: number;
  [key: string]: unknown;
}

export interface AnnouncementsByRangeResponse {
  fromBlock: string;
  toBlock: string;
  announcements: ApiInboxItem[];
  count: number;
  [key: string]: unknown;
}

export interface OrdersResponse {
  orders: ApiOrder[];
  count: number;
  [key: string]: unknown;
}

export interface RegisterHandleRequest {
  handle: string;
  ownerAddress: string;
}

export interface RegisterHandleResponse {
  success: boolean;
  handle: string;
  ownerAddress: string;
  createdAt: string;
  [key: string]: unknown;
}

export interface ResolveHandleResponse {
  handle: string;
  ownerAddress: string;
  createdAt: string;
  [key: string]: unknown;
}

export interface HandlesByAddressResponse {
  address: string;
  handles: Array<{ handle: string; createdAt: string }>;
  count: number;
  [key: string]: unknown;
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload !== null &&
      (
        ("message" in payload && typeof payload.message === "string")
        || ("error" in payload && typeof payload.error === "string")
      )
        ? String(("message" in payload && typeof payload.message === "string") ? payload.message : (payload as { error: string }).error)
        : `Request failed: ${response.status}`;
    throw new ApiError(message, response.status, payload);
  }

  return payload as T;
}

export function getHealth(): Promise<ApiHealthResponse> {
  return apiFetch<ApiHealthResponse>("/health");
}

export function getIndexerStatus(): Promise<Record<string, unknown>> {
  return apiFetch<Record<string, unknown>>("/indexer/status");
}

export function quoteOrder(body: QuoteOrderRequest): Promise<QuoteOrderResponse> {
  return apiFetch<QuoteOrderResponse>("/v1/orders/quote", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function submitOrder(body: SubmitOrderRequest): Promise<SubmitOrderResponse> {
  return apiFetch<SubmitOrderResponse>("/v1/orders/submit", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function getOrdersByMaker(maker: string, limit = 50): Promise<OrdersResponse> {
  const params = new URLSearchParams({ limit: String(limit) });
  return apiFetch<OrdersResponse>(`/v1/orders/${maker}?${params.toString()}`);
}

export function checkRegistry(address: string, schemeId = 1): Promise<RegistryCheckResponse> {
  const params = new URLSearchParams({ schemeId: String(schemeId) });
  return apiFetch<RegistryCheckResponse>(`/v1/registry/${address}/check?${params.toString()}`);
}

export function getRegistryMeta(address: string, schemeId = 1): Promise<RegistryMetaResponse> {
  const params = new URLSearchParams({ schemeId: String(schemeId) });
  return apiFetch<RegistryMetaResponse>(`/v1/registry/${address}?${params.toString()}`);
}

export function prepareRegistryRegistration(address: string, schemeId = 1): Promise<RegistryPrepareResponse> {
  const params = new URLSearchParams({ schemeId: String(schemeId) });
  return apiFetch<RegistryPrepareResponse>(`/v1/registry/${address}/prepare?${params.toString()}`, {
    method: "POST",
  });
}

export function getInbox(address: string): Promise<InboxResponse> {
  return apiFetch<InboxResponse>(`/v1/inbox/${address}`);
}

export function getAnnouncementsByRange(
  fromBlock: bigint | number | string,
  toBlock: bigint | number | string,
  limit = 1000
): Promise<AnnouncementsByRangeResponse> {
  const params = new URLSearchParams({
    fromBlock: String(fromBlock),
    toBlock: String(toBlock),
    limit: String(limit),
  });
  return apiFetch<AnnouncementsByRangeResponse>(`/v1/announcements?${params.toString()}`);
}

export function registerHandle(body: RegisterHandleRequest): Promise<RegisterHandleResponse> {
  return apiFetch<RegisterHandleResponse>("/v1/handle", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function resolveHandle(handle: string): Promise<ResolveHandleResponse> {
  return apiFetch<ResolveHandleResponse>(`/v1/handle/${encodeURIComponent(handle)}`);
}

export function getHandlesByAddress(address: string): Promise<HandlesByAddressResponse> {
  return apiFetch<HandlesByAddressResponse>(`/v1/handles/${address}`);
}
