import { getAddress, isAddress } from "viem";

import { EnvironmentError, getServerEnv } from "@/lib/env";
import { trustedListAbi } from "@/lib/trust-registry/abi";
import {
  getTrustRegistryPublicClient,
  TrustRegistryUnavailableError,
} from "@/lib/trust-registry/client";
import type {
  TrustRegistryEntityRecord,
  TrustedIssuerCheckResult,
} from "@/types/trust-registry";

export class InvalidIssuerAddressError extends Error {
  constructor(message = "Invalid issuer address") {
    super(message);
    this.name = "InvalidIssuerAddressError";
  }
}

function normalizeEntityResult(
  address: string,
  entity: TrustRegistryEntityRecord,
): TrustedIssuerCheckResult {
  const nowInSeconds = BigInt(Math.floor(Date.now() / 1000));
  const did = entity.did.trim();
  const hash = entity.hash.trim();
  const expires = entity.expires.toString();
  const expiresAt =
    entity.expires > 0n && entity.expires <= BigInt(Number.MAX_SAFE_INTEGER)
      ? new Date(Number(entity.expires) * 1000).toISOString()
      : null;

  const notFound =
    did.length === 0 &&
    hash.length === 0 &&
    entity.status === 0 &&
    entity.expires === 0n;

  if (notFound) {
    return {
      address,
      did,
      hash,
      expires,
      expiresAt,
      status: entity.status,
      trusted: false,
      reason: "Issuer not found",
    };
  }

  if (entity.status !== 1) {
    return {
      address,
      did,
      hash,
      expires,
      expiresAt,
      status: entity.status,
      trusted: false,
      reason: "Issuer is not active",
    };
  }

  if (did.length === 0) {
    return {
      address,
      did,
      hash,
      expires,
      expiresAt,
      status: entity.status,
      trusted: false,
      reason: "Issuer not found",
    };
  }

  if (entity.expires <= nowInSeconds) {
    return {
      address,
      did,
      hash,
      expires,
      expiresAt,
      status: entity.status,
      trusted: false,
      reason: "Issuer registration expired",
    };
  }

  return {
    address,
    did,
    hash,
    expires,
    expiresAt,
    status: entity.status,
    trusted: true,
    reason: "Issuer is trusted and active",
  };
}

export async function checkTrustedIssuer(
  issuerAddress: string,
): Promise<TrustedIssuerCheckResult> {
  if (!issuerAddress || issuerAddress.trim().length === 0) {
    throw new InvalidIssuerAddressError("Invalid issuer address");
  }

  if (!isAddress(issuerAddress)) {
    throw new InvalidIssuerAddressError("Invalid issuer address");
  }

  const normalizedAddress = getAddress(issuerAddress);
  const env = getServerEnv();
  const client = getTrustRegistryPublicClient();

  try {
    const entity = await client.readContract({
      address: env.TRUSTED_LIST_CONTRACT_ADDRESS,
      abi: trustedListAbi,
      functionName: "entities",
      args: [normalizedAddress],
    });

    const normalizedEntity: TrustRegistryEntityRecord = {
      did: entity[0],
      hash: entity[1],
      expires: entity[2],
      status: Number(entity[3]),
    };

    return normalizeEntityResult(normalizedAddress, normalizedEntity);
  } catch (error) {
    if (error instanceof InvalidIssuerAddressError) {
      throw error;
    }

    if (error instanceof EnvironmentError) {
      throw error;
    }

    throw new TrustRegistryUnavailableError("Trust Registry unavailable", {
      cause: error,
    });
  }
}
