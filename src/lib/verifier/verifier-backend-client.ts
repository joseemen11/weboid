import { EnvironmentError, getVerifierRuntimeEnv } from "@/lib/env";
import type { VerifierBackendVerificationResult } from "@/types/verifier-session";

const VERIFIER_BACKEND_TIMEOUT_MS = 15000;

export class VerifierBackendError extends Error {
  status: number;

  constructor(message: string, status = 502, options?: ErrorOptions) {
    super(message, options);
    this.name = "VerifierBackendError";
    this.status = status;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isVerifierBackendVerificationResult(
  payload: unknown,
): payload is VerifierBackendVerificationResult {
  return (
    isRecord(payload) &&
    typeof payload.valid === "boolean" &&
    typeof payload.message === "string" &&
    isRecord(payload.checks) &&
    Array.isArray(payload.warnings) &&
    isRecord(payload.metadata)
  );
}

function createHardTimeout<T>(timeoutMs: number): Promise<T> {
  return new Promise((_, reject) => {
    setTimeout(() => {
      reject(new VerifierBackendError("No fue posible completar la verificación.", 502));
    }, timeoutMs);
  });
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

export async function verifyCredentialWithBackend(
  vc: unknown,
): Promise<VerifierBackendVerificationResult> {
  const { VERIFIER_BACKEND_URL } = getVerifierRuntimeEnv();
  const url = `${VERIFIER_BACKEND_URL}/verifier/verify-vc`;

  let response: Response;

  try {
    response = await Promise.race<Response>([
      fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ vc }),
        cache: "no-store",
      }),
      createHardTimeout<Response>(VERIFIER_BACKEND_TIMEOUT_MS),
    ]);
  } catch (error) {
    console.error("Credential verification request failed", error);
    throw new VerifierBackendError("No fue posible completar la verificación.", 502, {
      cause: error,
    });
  }

  let payload: unknown;

  try {
    payload = await response.json();
  } catch (error) {
    throw new VerifierBackendError(
      "No fue posible interpretar la respuesta de verificación.",
      502,
      { cause: error },
    );
  }

  if (!response.ok) {
    throw new VerifierBackendError(
      extractBackendErrorMessage(payload) ??
        "No fue posible completar la verificación.",
      response.status,
    );
  }

  if (!isRecord(payload)) {
    throw new VerifierBackendError(
      "No fue posible interpretar la respuesta de verificación.",
      502,
    );
  }

  if (!isVerifierBackendVerificationResult(payload)) {
    throw new VerifierBackendError(
      "No fue posible interpretar la respuesta de verificación.",
      502,
    );
  }

  return payload;
}

export function getVerifierBackendBaseUrl(): string {
  try {
    return getVerifierRuntimeEnv().VERIFIER_BACKEND_URL;
  } catch (error) {
    if (error instanceof EnvironmentError) {
      throw error;
    }

    throw error;
  }
}
