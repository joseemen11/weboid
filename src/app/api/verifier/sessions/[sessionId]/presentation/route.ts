import { NextResponse } from "next/server";

import { EnvironmentError } from "@/lib/env";
import {
  getVerifierSession,
  setPresentationReceived,
  setVerificationError,
  setVerificationResult,
  VerifierSessionStoreError,
} from "@/lib/verifier/session-store";
import {
  VerifierBackendError,
  verifyCredentialWithBackend,
} from "@/lib/verifier/verifier-backend-client";
import type { VerifierPresentationResponse } from "@/types/verifier-session";

interface SessionRouteContext {
  params: Promise<{
    sessionId: string;
  }>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function extractVerifiableCredential(payload: unknown): unknown {
  if (!isRecord(payload)) {
    return null;
  }

  if ("vc" in payload) {
    return payload.vc;
  }

  if (
    "@context" in payload ||
    "issuer" in payload ||
    "credentialSubject" in payload ||
    "proof" in payload
  ) {
    return payload;
  }

  return null;
}

function buildFailedResponse(
  sessionId: string,
  error: string,
): VerifierPresentationResponse {
  return {
    sessionId,
    status: "failed",
    error,
  };
}

function tryMarkSessionAsFailed(sessionId: string, error: string) {
  try {
    return setVerificationError(sessionId, error);
  } catch {
    return null;
  }
}

export async function POST(
  request: Request,
  { params }: SessionRouteContext,
) {
  const { sessionId } = await params;

  const existingSession = getVerifierSession(sessionId);

  if (!existingSession) {
    return NextResponse.json(
      { error: "Verification session was not found." },
      { status: 404 },
    );
  }

  if (existingSession.status === "expired") {
    return NextResponse.json(
      { error: "Verification session has expired." },
      { status: 410 },
    );
  }

  if (
    existingSession.status === "verified" ||
    existingSession.status === "failed"
  ) {
    return NextResponse.json(
      {
        error: `Verification session is already ${existingSession.status}.`,
      },
      { status: 409 },
    );
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    const session = tryMarkSessionAsFailed(
      sessionId,
      "No fue posible leer la presentación.",
    );

    return NextResponse.json(
      buildFailedResponse(
        sessionId,
        session?.error ?? "No fue posible leer la presentación.",
      ),
      { status: 400 },
    );
  }

  const vc = extractVerifiableCredential(payload);

  if (!vc) {
    const session = tryMarkSessionAsFailed(
      sessionId,
      "La presentación no incluye una credencial válida.",
    );

    return NextResponse.json(
      buildFailedResponse(
        sessionId,
        session?.error ??
          "La presentación no incluye una credencial válida.",
      ),
      { status: 400 },
    );
  }

  try {
    setPresentationReceived(sessionId);
    const verificationResult = await verifyCredentialWithBackend(vc);
    const updatedSession = setVerificationResult(sessionId, verificationResult);

    const response: VerifierPresentationResponse = {
      sessionId: updatedSession.id,
      status: updatedSession.status,
      verificationResult,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    if (error instanceof VerifierSessionStoreError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.code === "expired" ? 410 : 404 },
      );
    }

    const message =
      error instanceof VerifierBackendError || error instanceof EnvironmentError
        ? error.message
        : "No fue posible completar la verificación.";

    console.error("Presentation verification failed", error);

    const updatedSession = tryMarkSessionAsFailed(sessionId, message);

    return NextResponse.json(
      buildFailedResponse(
        sessionId,
        updatedSession?.error ?? "No fue posible completar la verificación.",
      ),
      {
        status:
          error instanceof VerifierBackendError
            ? error.status >= 500
              ? 502
              : 500
            : error instanceof EnvironmentError
              ? 500
              : 500,
      },
    );
  }
}
