import { getVerifierRuntimeEnv } from "@/lib/env";
import type { TrustedIssuerCheckResult } from "@/types/trust-registry";

export class InvalidIssuerAddressError extends Error {
  constructor(message = "Dirección del issuer inválida.") {
    super(message);
    this.name = "InvalidIssuerAddressError";
  }
}

export class TrustRegistryUnavailableError extends Error {
  status: number;

  constructor(message = "No fue posible consultar el estado del issuer.", status = 503, options?: ErrorOptions) {
    super(message, options);
    this.name = "TrustRegistryUnavailableError";
    this.status = status;
  }
}

function isAddress(value: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isTrustedIssuerCheckResult(
  payload: unknown,
): payload is TrustedIssuerCheckResult {
  return (
    isRecord(payload) &&
    typeof payload.address === "string" &&
    typeof payload.did === "string" &&
    typeof payload.hash === "string" &&
    typeof payload.expires === "string" &&
    (typeof payload.expiresAt === "string" || payload.expiresAt === null) &&
    typeof payload.status === "number" &&
    typeof payload.statusLabel === "string" &&
    typeof payload.exists === "boolean" &&
    typeof payload.isActive === "boolean" &&
    typeof payload.isRevoked === "boolean" &&
    typeof payload.isExpired === "boolean" &&
    typeof payload.isTrusted === "boolean"
  );
}

function extractBackendErrorMessage(payload: unknown): string | null {
  if (!isRecord(payload)) {
    return null;
  }

  if (typeof payload.message === "string" && payload.message.trim().length > 0) {
    return payload.message;
  }

  if (typeof payload.error === "string" && payload.error.trim().length > 0) {
    return payload.error;
  }

  return null;
}

export async function checkTrustedIssuer(
  issuerAddress: string,
): Promise<TrustedIssuerCheckResult> {
  if (!issuerAddress || issuerAddress.trim().length === 0) {
    throw new InvalidIssuerAddressError("Dirección del issuer inválida.");
  }

  if (!isAddress(issuerAddress)) {
    throw new InvalidIssuerAddressError("Dirección del issuer inválida.");
  }

  const normalizedAddress = issuerAddress.trim();
  const { VERIFIER_BACKEND_URL } = getVerifierRuntimeEnv();
  const url = `${VERIFIER_BACKEND_URL}/trust-registry/entities/${normalizedAddress}`;

  let response: Response;

  try {
    response = await fetch(url, {
      method: "GET",
      cache: "no-store",
    });
  } catch (error) {
    throw new TrustRegistryUnavailableError("No fue posible consultar el estado del issuer.", 503, {
      cause: error,
    });
  }

  let payload: unknown;

  try {
    payload = await response.json();
  } catch (error) {
    throw new TrustRegistryUnavailableError("No fue posible consultar el estado del issuer.", 502, {
      cause: error,
    });
  }

  if (!response.ok) {
    throw new TrustRegistryUnavailableError(
      extractBackendErrorMessage(payload) ??
        "No fue posible consultar el estado del issuer.",
      response.status,
    );
  }

  if (!isTrustedIssuerCheckResult(payload)) {
    throw new TrustRegistryUnavailableError(
      "No fue posible consultar el estado del issuer.",
      502,
    );
  }

  return payload;
}
