import { getVerifierRuntimeEnv } from "@/lib/env";
import type { VerifierQrPayload } from "@/types/verifier-session";

function buildPresentationCallbackUrl(sessionId: string) {
  const { NEXT_PUBLIC_VERIFIER_WEB_BASE_URL } = getVerifierRuntimeEnv();

  return `${NEXT_PUBLIC_VERIFIER_WEB_BASE_URL}/api/verifier/sessions/${sessionId}/presentation`;
}

export function createVerifierQrPayload(
  sessionId: string,
  createdAt: string,
): VerifierQrPayload {
  return {
    type: "VERIFIER_PRESENTATION_REQUEST_POC",
    sessionId,
    callbackUrl: buildPresentationCallbackUrl(sessionId),
    acceptedFormat: "w3c-vc-json",
    mode: "HTTP_JSON_PRESENTATION_POC",
    createdAt,
  };
}

export function serializeVerifierQrPayload(payload: VerifierQrPayload): string {
  return JSON.stringify(payload, null, 2);
}
