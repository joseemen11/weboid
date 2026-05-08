import { isAddress } from "viem";

import type { ExtractedIssuerInfo } from "@/types/verifier";

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null;
}

function readString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
}

function readPath(payload: unknown, path: string[]): string | null {
  let current: unknown = payload;

  for (const segment of path) {
    if (!isRecord(current)) {
      return null;
    }

    current = current[segment];
  }

  return readString(current);
}

function buildResult(source: string, candidate: string): ExtractedIssuerInfo {
  if (isAddress(candidate)) {
    return {
      issuerAddress: candidate,
      issuerDid: null,
      source,
    };
  }

  return {
    issuerAddress: null,
    issuerDid: candidate,
    source,
  };
}

export function extractIssuerFromPayload(payload: unknown): ExtractedIssuerInfo {
  const candidates: Array<{ source: string; value: string | null }> = [
    { source: "issuerAddress", value: readPath(payload, ["issuerAddress"]) },
    { source: "issuer.address", value: readPath(payload, ["issuer", "address"]) },
    {
      source: "credential.issuerAddress",
      value: readPath(payload, ["credential", "issuerAddress"]),
    },
    { source: "vc.issuerAddress", value: readPath(payload, ["vc", "issuerAddress"]) },
    { source: "issuer", value: readPath(payload, ["issuer"]) },
    { source: "issuer.id", value: readPath(payload, ["issuer", "id"]) },
  ];

  for (const candidate of candidates) {
    if (candidate.value) {
      return buildResult(candidate.source, candidate.value);
    }
  }

  return {
    issuerAddress: null,
    issuerDid: null,
    source: null,
  };
}
