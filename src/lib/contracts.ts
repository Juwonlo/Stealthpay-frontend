import { isAddress, type Address } from "viem";

const rawRegistryAddress =
  import.meta.env.VITE_CONTRACT_REGISTRY ??
  import.meta.env.NEXT_PUBLIC_CONTRACT_REGISTRY ??
  "0xBD60d7F02DDd6990e0564c4da9DC58F37F2e95e4";

export const REGISTRY_CONTRACT_ADDRESS = (
  isAddress(rawRegistryAddress) ? rawRegistryAddress : "0xBD60d7F02DDd6990e0564c4da9DC58F37F2e95e4"
) as Address;

const rawPermit2Address =
  import.meta.env.VITE_CONTRACT_PERMIT2 ??
  import.meta.env.NEXT_PUBLIC_CONTRACT_PERMIT2 ??
  "0x000000000022D473030F116dDEE9F6B43aC78BA3";

export const PERMIT2_CONTRACT_ADDRESS = (
  isAddress(rawPermit2Address) ? rawPermit2Address : "0x000000000022D473030F116dDEE9F6B43aC78BA3"
) as Address;

export const REGISTRY_ABI = [
  {
    name: "register",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "schemeId", type: "uint256" },
      { name: "metaAddress", type: "bytes" },
    ],
    outputs: [],
  },
  {
    name: "metaAddressOf",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "registrant", type: "address" },
      { name: "schemeId", type: "uint256" },
    ],
    outputs: [{ name: "", type: "bytes" }],
  },
] as const;
