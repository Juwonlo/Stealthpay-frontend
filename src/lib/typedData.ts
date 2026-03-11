type TypedDataField = {
  name: string;
  type: string;
};

export interface SignableTypedDataPayload {
  domain: Record<string, unknown>;
  types: Record<string, TypedDataField[]>;
  primaryType: string;
  message: Record<string, unknown>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isTypedDataFieldArray(value: unknown): value is TypedDataField[] {
  if (!Array.isArray(value)) {
    return false;
  }

  return value.every((item) => {
    if (!isRecord(item)) {
      return false;
    }

    return typeof item.name === "string" && typeof item.type === "string";
  });
}

export function toSignableTypedDataPayload(value: unknown): SignableTypedDataPayload {
  if (!isRecord(value)) {
    throw new Error("Typed data payload must be an object.");
  }

  const domain = isRecord(value.domain) ? value.domain : {};
  const message = isRecord(value.message) ? value.message : {};
  const rawTypes = isRecord(value.types) ? value.types : null;
  if (!rawTypes) {
    throw new Error("Typed data payload is missing `types`.");
  }

  const types: Record<string, TypedDataField[]> = {};
  for (const [typeName, fields] of Object.entries(rawTypes)) {
    if (!isTypedDataFieldArray(fields)) {
      continue;
    }
    types[typeName] = fields;
  }

  if (!Object.keys(types).length) {
    throw new Error("Typed data payload has no valid type definitions.");
  }

  const inferredPrimaryType = Object.keys(types).find((key) => key !== "EIP712Domain");
  const primaryType =
    typeof value.primaryType === "string" && value.primaryType.length > 0
      ? value.primaryType
      : inferredPrimaryType;

  if (!primaryType) {
    throw new Error("Typed data payload is missing `primaryType`.");
  }

  return { domain, types, primaryType, message };
}

export function shortenHex(value: string): string {
  if (!value.startsWith("0x") || value.length < 12) {
    return value;
  }

  return `${value.slice(0, 6)}...${value.slice(-4)}`;
}
