"use client";

import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";

import { Card } from "@/components/ui/card";
import { serializeVerifierQrPayload } from "@/lib/verifier/qr-payload";
import type {
  VerifierQrPayload,
  VerifierSessionStatus,
} from "@/types/verifier-session";

interface VerifierQrCardProps {
  qrPayload: VerifierQrPayload;
  expiresAt: string;
  status: VerifierSessionStatus;
}

function getStatusClassName(status: VerifierSessionStatus) {
  switch (status) {
    case "verified":
      return "bg-emerald-100 text-emerald-700";
    case "failed":
      return "bg-rose-100 text-rose-700";
    case "expired":
      return "bg-slate-200 text-slate-700";
    case "received":
      return "bg-amber-100 text-amber-700";
    default:
      return "bg-cyan-100 text-cyan-700";
  }
}

function getStatusLabel(status: VerifierSessionStatus) {
  switch (status) {
    case "verified":
      return "Verificación completada";
    case "failed":
      return "Verificación fallida";
    case "expired":
      return "Solicitud expirada";
    case "received":
      return "Presentación recibida";
    default:
      return "Esperando presentación";
  }
}

function formatRemainingTime(expiresAt: string, now = Date.now()) {
  const remainingMs = Date.parse(expiresAt) - now;

  if (remainingMs <= 0) {
    return "00:00";
  }

  const totalSeconds = Math.floor(remainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");

  return `${minutes}:${seconds}`;
}

export function VerifierQrCard({
  qrPayload,
  expiresAt,
  status,
}: VerifierQrCardProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [qrError, setQrError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const serializedPayload = useMemo(
    () => serializeVerifierQrPayload(qrPayload),
    [qrPayload],
  );
  const remainingTime = formatRemainingTime(expiresAt, now);

  useEffect(() => {
    let active = true;

    void QRCode.toDataURL(serializedPayload, {
      errorCorrectionLevel: "M",
      margin: 1,
      width: 320,
      color: {
        dark: "#0f172a",
        light: "#ffffff",
      },
    })
      .then((url) => {
        if (!active) {
          return;
        }

        setQrDataUrl(url);
        setQrError(null);
      })
      .catch(() => {
        if (!active) {
          return;
        }

        setQrDataUrl(null);
        setQrError("No fue posible generar el código QR.");
      });

    return () => {
      active = false;
    };
  }, [serializedPayload]);

  useEffect(() => {
    if (status === "expired" || status === "verified" || status === "failed") {
      return;
    }

    const intervalId = window.setInterval(() => {
      setNow(Date.now());
    }, 1_000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [expiresAt, status]);

  return (
    <Card className="overflow-hidden p-6 sm:p-8">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
        <div className="flex w-full max-w-[30rem] flex-col items-center gap-5 rounded-[2rem] border border-slate-200 bg-slate-50 p-6">
          <div className="w-full space-y-3 text-center">
            <h2 className="text-2xl font-semibold text-slate-950">
              Solicitud lista para wallet
            </h2>
            <p className="text-sm leading-7 text-slate-600">
              Escanea este código desde tu wallet.
            </p>
          </div>
          {qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              alt="QR de solicitud de presentación"
              className="h-full w-full max-w-[26rem] rounded-3xl bg-white p-5 shadow-[0_24px_80px_-32px_rgba(15,23,42,0.30)]"
              src={qrDataUrl}
            />
          ) : (
            <div className="flex min-h-72 w-full items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 text-center text-sm text-slate-500">
              {qrError ?? "Generando QR..."}
            </div>
          )}
          <div className="grid w-full gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                Estado
              </div>
              <div className="mt-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${getStatusClassName(status)}`}
                >
                  {getStatusLabel(status)}
                </span>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                Expira en
              </div>
              <div className="mt-2 font-mono text-lg font-semibold text-slate-950">
                {status === "expired" ? "00:00" : remainingTime}
              </div>
            </div>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-5">
          <div className="rounded-3xl border border-slate-200 bg-white p-6">
            <h3 className="text-lg font-semibold text-slate-950">
              Instrucciones
            </h3>
            <ol className="mt-4 grid gap-3 text-sm leading-7 text-slate-700">
              <li className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                1. Abre la wallet móvil.
              </li>
              <li className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                2. Escanea este código.
              </li>
              <li className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                3. Selecciona la credencial.
              </li>
              <li className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                4. Envía la presentación.
              </li>
            </ol>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              Solicitud
            </div>
            <div className="mt-2 text-sm text-slate-900">
              Lista para escanear desde la wallet.
            </div>
            <details className="mt-5 group rounded-2xl border border-slate-200 bg-slate-50">
              <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-slate-800 marker:hidden">
                Ver detalles técnicos
              </summary>
              <div className="space-y-4 border-t border-slate-200 px-4 py-4">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Identificador de solicitud
                  </div>
                  <div className="mt-2 break-all font-mono text-sm text-slate-900">
                    {qrPayload.sessionId}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Enlace de entrega
                  </div>
                  <div className="mt-2 break-all font-mono text-sm text-slate-900">
                    {qrPayload.callbackUrl}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Expira
                  </div>
                  <div className="mt-2 text-sm text-slate-900">{expiresAt}</div>
                </div>
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950">
                  <div className="border-b border-slate-800 px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                    Contenido del código
                  </div>
                  <pre className="overflow-x-auto px-4 py-4 font-mono text-xs leading-6 text-slate-100">
                    {serializedPayload}
                  </pre>
                </div>
              </div>
            </details>
          </div>
        </div>
      </div>
    </Card>
  );
}
