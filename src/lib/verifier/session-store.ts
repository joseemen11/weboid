import { createVerifierQrPayload } from "@/lib/verifier/qr-payload";
import { createVerifierSessionId } from "@/lib/verifier/session-id";
import type {
  VerifierBackendVerificationResult,
  VerifierSession,
} from "@/types/verifier-session";

const SESSION_TTL_MS = 10 * 60 * 1000;

// PoC only: in-memory session store. Replace with Redis or database for production.
type VerifierSessionMap = Map<string, VerifierSession>;

declare global {
  var __verifierSessionStore: VerifierSessionMap | undefined;
}

const sessionStore =
  globalThis.__verifierSessionStore ??
  (globalThis.__verifierSessionStore = new Map<string, VerifierSession>());

export class VerifierSessionStoreError extends Error {
  code: "not_found" | "expired";

  constructor(code: "not_found" | "expired", message: string) {
    super(message);
    this.name = "VerifierSessionStoreError";
    this.code = code;
  }
}

function cloneSession(session: VerifierSession): VerifierSession {
  return structuredClone(session);
}

function isExpired(session: VerifierSession) {
  return Date.parse(session.expiresAt) <= Date.now();
}

function shouldExpire(session: VerifierSession) {
  return (
    isExpired(session) &&
    session.status !== "verified" &&
    session.status !== "failed" &&
    session.status !== "expired"
  );
}

function cleanupExpiredSessions() {
  for (const [sessionId, session] of sessionStore.entries()) {
    if (!shouldExpire(session)) {
      continue;
    }

    sessionStore.set(sessionId, {
      ...session,
      status: "expired",
      updatedAt: new Date().toISOString(),
      error: session.error ?? "Verification session expired.",
    });
  }
}

function requireMutableSession(sessionId: string): VerifierSession {
  cleanupExpiredSessions();

  const session = sessionStore.get(sessionId);

  if (!session) {
    throw new VerifierSessionStoreError(
      "not_found",
      "Verification session was not found.",
    );
  }

  if (session.status === "expired" || shouldExpire(session)) {
    const expiredSession = {
      ...session,
      status: "expired" as const,
      updatedAt: new Date().toISOString(),
      error: session.error ?? "Verification session expired.",
    };

    sessionStore.set(sessionId, expiredSession);

    throw new VerifierSessionStoreError(
      "expired",
      "Verification session has expired.",
    );
  }

  return session;
}

export function createVerifierSession(): VerifierSession {
  cleanupExpiredSessions();

  const createdAt = new Date().toISOString();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  const sessionId = createVerifierSessionId();

  const session: VerifierSession = {
    id: sessionId,
    status: "pending",
    qrPayload: createVerifierQrPayload(sessionId, createdAt),
    createdAt,
    updatedAt: createdAt,
    expiresAt,
  };

  sessionStore.set(sessionId, session);

  return cloneSession(session);
}

export function getVerifierSession(sessionId: string): VerifierSession | null {
  cleanupExpiredSessions();

  const session = sessionStore.get(sessionId);

  return session ? cloneSession(session) : null;
}

export function setPresentationReceived(sessionId: string): VerifierSession {
  const session = requireMutableSession(sessionId);
  const now = new Date().toISOString();

  const updatedSession: VerifierSession = {
    ...session,
    status: "received",
    presentationReceivedAt: now,
    updatedAt: now,
    error: undefined,
  };

  sessionStore.set(sessionId, updatedSession);

  return cloneSession(updatedSession);
}

export function setVerificationResult(
  sessionId: string,
  result: VerifierBackendVerificationResult,
): VerifierSession {
  const session = requireMutableSession(sessionId);
  const now = new Date().toISOString();

  const updatedSession: VerifierSession = {
    ...session,
    status: "verified",
    verificationResult: result,
    updatedAt: now,
    error: undefined,
  };

  sessionStore.set(sessionId, updatedSession);

  return cloneSession(updatedSession);
}

export function setVerificationError(
  sessionId: string,
  error: string,
): VerifierSession {
  const session = requireMutableSession(sessionId);
  const now = new Date().toISOString();

  const updatedSession: VerifierSession = {
    ...session,
    status: "failed",
    updatedAt: now,
    error,
  };

  sessionStore.set(sessionId, updatedSession);

  return cloneSession(updatedSession);
}
