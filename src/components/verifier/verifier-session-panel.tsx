"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { VerifierQrCard } from "@/components/verifier/verifier-qr-card";
import { VerificationResultCard } from "@/components/verifier/verification-result-card";
import type {
  VerifierSession,
  VerifierSessionResponse,
} from "@/types/verifier-session";

const POLLING_INTERVAL_MS = 3_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isVerifierSession(value: unknown): value is VerifierSession {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.status === "string" &&
    isRecord(value.qrPayload)
  );
}

function isVerifierSessionResponse(
  value: unknown,
): value is VerifierSessionResponse {
  return isRecord(value) && isVerifierSession(value.session);
}

function getApiErrorMessage(value: unknown): string | null {
  if (!isRecord(value)) {
    return null;
  }

  if (typeof value.error === "string" && value.error.trim().length > 0) {
    return value.error;
  }

  if (typeof value.message === "string" && value.message.trim().length > 0) {
    return value.message;
  }

  return null;
}

function isPollingStatus(status: VerifierSession["status"]) {
  return status === "pending" || status === "received";
}

function getStatusLabel(status: VerifierSession["status"]) {
  switch (status) {
    case "received":
      return "Presentación recibida";
    case "verified":
      return "Verificación completada";
    case "failed":
      return "Verificación fallida";
    case "expired":
      return "Solicitud expirada";
    default:
      return "Esperando presentación";
  }
}

export function VerifierSessionPanel() {
  const [session, setSession] = useState<VerifierSession | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pollingInFlightRef = useRef(false);

  const shouldPoll = session ? isPollingStatus(session.status) : false;

  async function refreshSession(sessionId: string) {
    const response = await fetch(`/api/verifier/sessions/${sessionId}`, {
      method: "GET",
      cache: "no-store",
    });

    const payload: unknown = await response.json();

    if (!response.ok) {
      throw new Error(
        getApiErrorMessage(payload) ??
          "No fue posible consultar el estado de la sesión.",
      );
    }

    if (!isVerifierSessionResponse(payload)) {
      throw new Error("No fue posible interpretar la respuesta del verificador.");
    }

    return payload.session;
  }

  async function createSession() {
    setCreating(true);
    setError(null);

    try {
      const response = await fetch("/api/verifier/sessions", {
        method: "POST",
      });

      const payload: unknown = await response.json();

      if (!response.ok) {
        setError(
          getApiErrorMessage(payload) ??
            "No fue posible crear la sesión de verificación.",
        );
        return;
      }

      if (!isVerifierSessionResponse(payload)) {
        setError("No fue posible interpretar la respuesta del verificador.");
        return;
      }

      setSession(payload.session);
    } catch {
      setError("No fue posible crear la sesión de verificación.");
    } finally {
      setCreating(false);
    }
  }

  useEffect(() => {
    if (!session?.id) {
      return;
    }

    if (!shouldPoll) {
      return;
    }

    let cancelled = false;
    const sessionId = session.id;

    async function pollSessionState() {
      if (cancelled || pollingInFlightRef.current) {
        return;
      }

      pollingInFlightRef.current = true;

      try {
        const nextSession = await refreshSession(sessionId);
        if (!cancelled) {
          setSession(nextSession);
        }
      } catch {
        if (!cancelled) {
          setError("No fue posible consultar el estado de la sesión.");
        }
      } finally {
        pollingInFlightRef.current = false;
      }
    }

    const intervalId = window.setInterval(() => {
      void pollSessionState();
    }, POLLING_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [session?.id, session?.status, shouldPoll]);

  return (
    <div className="grid gap-6">
      <div className="flex flex-col gap-4 rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-[0_24px_80px_-32px_rgba(15,23,42,0.35)] backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <h2 className="text-xl font-semibold text-slate-950">
            Crear solicitud de presentación
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">
            Crea una solicitud temporal para que la wallet escanee el código,
            presente la credencial y reciba el resultado.
          </p>
        </div>
        <Button
          className="sm:min-w-72"
          loading={creating}
          loadingLabel="Creando solicitud..."
          onClick={() => void createSession()}
        >
          Crear solicitud de presentación
        </Button>
      </div>

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      {session ? (
        <div className="grid gap-6">
          <div className="grid gap-3 rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-[0_24px_80px_-32px_rgba(15,23,42,0.20)] backdrop-blur sm:grid-cols-3 sm:p-6">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                Solicitud
              </div>
              <div className="mt-2 text-sm font-semibold text-slate-900">
                Lista para wallet
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                Estado
              </div>
              <div className="mt-2 text-sm font-semibold text-slate-900">
                {getStatusLabel(session.status)}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                Solicitud
              </div>
              <div className="mt-2 text-sm font-semibold text-slate-900">
                {session.status === "expired"
                  ? "Finalizada"
                  : "Activa"}
              </div>
            </div>
          </div>

          <VerifierQrCard
            expiresAt={session.expiresAt}
            qrPayload={session.qrPayload}
            status={session.status}
          />
        </div>
      ) : null}

      <VerificationResultCard session={session} />
    </div>
  );
}
