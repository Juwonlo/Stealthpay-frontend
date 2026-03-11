import { secp256k1 } from "@noble/curves/secp256k1";
import {
  bytesToHex,
  concatHex,
  hexToBytes,
  isAddress,
  keccak256,
  type Address,
  type Hex,
} from "viem";
import { generatePrivateKey, privateKeyToAddress, publicKeyToAddress } from "viem/accounts";

export const STEALTH_SCHEME_ID = 1;

const STORAGE_PREFIX = "stealthpay:stealth-keys:";
const PRIVATE_KEY_HEX_RE = /^0x[0-9a-fA-F]{64}$/;
const COMPRESSED_PUBLIC_KEY_HEX_RE = /^0x0[23][0-9a-fA-F]{64}$/;
const META_ADDRESS_HEX_RE = /^0x[0-9a-fA-F]{132}$/;
const CURVE_N = secp256k1.CURVE.n as bigint;

export type LocalStealthKeys = {
  schemeId: number;
  spendingPrivateKey: Hex;
  spendingPublicKey: Hex;
  viewingPrivateKey: Hex;
  viewingPublicKey: Hex;
  metaAddress: Hex;
  createdAt: string;
};

export type ParsedMetaAddress = {
  spendingPublicKey: Hex;
  viewingPublicKey: Hex;
};

export type DerivedStealthRecipient = {
  stealthAddress: Address;
  ephemeralPubKey: Hex;
  metadata: Hex;
};

export type DerivedStealthAccount = {
  stealthAddress: Address;
  stealthPrivateKey: Hex;
  viewTag: Hex;
  matchesViewTag: boolean;
};

function toPrivateKeyHex(value: bigint): Hex {
  const normalized = value % CURVE_N;
  if (normalized <= 0n) {
    throw new Error("Derived private key is invalid.");
  }
  return `0x${normalized.toString(16).padStart(64, "0")}` as Hex;
}

function toCompressedPublicKey(privateKey: Hex): Hex {
  return bytesToHex(secp256k1.getPublicKey(hexToBytes(privateKey), true)) as Hex;
}

function deriveSharedSecretHash(privateKey: Hex, publicKey: Hex): Hex {
  const sharedSecret = secp256k1.getSharedSecret(hexToBytes(privateKey), hexToBytes(publicKey), false);
  const uncompressedNoPrefix = sharedSecret.slice(1);
  return keccak256(bytesToHex(uncompressedNoPrefix));
}

function tweakFromSharedHash(sharedHash: Hex): bigint {
  const tweak = BigInt(sharedHash) % CURVE_N;
  return tweak === 0n ? 1n : tweak;
}

function viewTagFromHash(sharedHash: Hex): Hex {
  return `0x${sharedHash.slice(2, 4)}` as Hex;
}

function keyForAddress(address: string): string {
  return `${STORAGE_PREFIX}${address.toLowerCase()}`;
}

function isHexString(value: unknown, regex: RegExp): value is Hex {
  return typeof value === "string" && regex.test(value);
}

export function parseMetaAddress(metaAddress: Hex): ParsedMetaAddress {
  if (!isHexString(metaAddress, META_ADDRESS_HEX_RE)) {
    throw new Error("Invalid stealth meta-address format.");
  }

  const spendingPublicKey = `0x${metaAddress.slice(2, 68)}` as Hex;
  const viewingPublicKey = `0x${metaAddress.slice(68, 134)}` as Hex;

  if (!isHexString(spendingPublicKey, COMPRESSED_PUBLIC_KEY_HEX_RE)) {
    throw new Error("Invalid spending public key in meta-address.");
  }
  if (!isHexString(viewingPublicKey, COMPRESSED_PUBLIC_KEY_HEX_RE)) {
    throw new Error("Invalid viewing public key in meta-address.");
  }

  return { spendingPublicKey, viewingPublicKey };
}

export function createStealthKeys(): LocalStealthKeys {
  const spendingPrivateKey = generatePrivateKey();
  const viewingPrivateKey = generatePrivateKey();

  const spendingPublicKey = toCompressedPublicKey(spendingPrivateKey);
  const viewingPublicKey = toCompressedPublicKey(viewingPrivateKey);

  return {
    schemeId: STEALTH_SCHEME_ID,
    spendingPrivateKey,
    spendingPublicKey,
    viewingPrivateKey,
    viewingPublicKey,
    metaAddress: concatHex([spendingPublicKey, viewingPublicKey]) as Hex,
    createdAt: new Date().toISOString(),
  };
}

export function saveStealthKeysForAddress(address: Address, keys: LocalStealthKeys): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(keyForAddress(address), JSON.stringify(keys));
}

export function loadStealthKeysForAddress(address: string): LocalStealthKeys | null {
  if (typeof window === "undefined") {
    return null;
  }
  if (!isAddress(address)) {
    return null;
  }

  const raw = window.localStorage.getItem(keyForAddress(address));
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<LocalStealthKeys>;
    if (
      parsed.schemeId !== STEALTH_SCHEME_ID ||
      !isHexString(parsed.spendingPrivateKey, PRIVATE_KEY_HEX_RE) ||
      !isHexString(parsed.viewingPrivateKey, PRIVATE_KEY_HEX_RE) ||
      !isHexString(parsed.spendingPublicKey, COMPRESSED_PUBLIC_KEY_HEX_RE) ||
      !isHexString(parsed.viewingPublicKey, COMPRESSED_PUBLIC_KEY_HEX_RE) ||
      !isHexString(parsed.metaAddress, META_ADDRESS_HEX_RE)
    ) {
      return null;
    }
    return {
      schemeId: parsed.schemeId,
      spendingPrivateKey: parsed.spendingPrivateKey,
      spendingPublicKey: parsed.spendingPublicKey,
      viewingPrivateKey: parsed.viewingPrivateKey,
      viewingPublicKey: parsed.viewingPublicKey,
      metaAddress: parsed.metaAddress,
      createdAt: typeof parsed.createdAt === "string" ? parsed.createdAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function deriveStealthRecipient(metaAddress: Hex): DerivedStealthRecipient {
  const { spendingPublicKey, viewingPublicKey } = parseMetaAddress(metaAddress);
  const ephemeralPrivateKey = generatePrivateKey();
  const ephemeralPubKey = toCompressedPublicKey(ephemeralPrivateKey);
  const sharedHash = deriveSharedSecretHash(ephemeralPrivateKey, viewingPublicKey);
  const tweak = tweakFromSharedHash(sharedHash);

  const stealthPoint = secp256k1.ProjectivePoint.fromHex(hexToBytes(spendingPublicKey)).add(
    secp256k1.ProjectivePoint.BASE.multiply(tweak)
  );

  const stealthPublicKey = bytesToHex(stealthPoint.toRawBytes(false)) as Hex;
  const stealthAddress = publicKeyToAddress(stealthPublicKey);
  const metadata = viewTagFromHash(sharedHash);

  return {
    stealthAddress,
    ephemeralPubKey,
    metadata,
  };
}

export function deriveStealthAccountFromAnnouncement(
  keys: LocalStealthKeys,
  ephemeralPubKey: Hex,
  metadata?: Hex
): DerivedStealthAccount {
  if (!isHexString(ephemeralPubKey, /^0x[0-9a-fA-F]{66}$|^0x[0-9a-fA-F]{130}$/)) {
    throw new Error("Invalid ephemeral public key.");
  }

  const sharedHash = deriveSharedSecretHash(keys.viewingPrivateKey, ephemeralPubKey);
  const viewTag = viewTagFromHash(sharedHash);
  const metadataViewTag =
    metadata && metadata.length >= 4 ? (`0x${metadata.slice(2, 4)}` as Hex) : null;
  const matchesViewTag = metadataViewTag ? metadataViewTag.toLowerCase() === viewTag.toLowerCase() : true;
  const tweak = tweakFromSharedHash(sharedHash);

  const stealthPrivateKey = toPrivateKeyHex((BigInt(keys.spendingPrivateKey) + tweak) % CURVE_N);
  const stealthAddress = privateKeyToAddress(stealthPrivateKey);

  return {
    stealthAddress,
    stealthPrivateKey,
    viewTag,
    matchesViewTag,
  };
}
