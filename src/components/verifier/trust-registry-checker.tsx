"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ResultRow } from "@/components/ui/result-row";
import type {
  TrustedIssuerCheckRequest,
  TrustedIssuerCheckResult,
} from "@/types/trust-registry";

interface ApiErrorResponse {
  error?: string;
}

const INITIAL_ADDRESS = "";

function isApiErrorResponse(payload: unknown): payload is ApiErrorResponse {
  return typeof payload === "object" && payload !== null && "error" in payload;
}

function isTrustedIssuerCheckResult(
  payload: unknown,
): payload is TrustedIssuerCheckResult {
  return (
    typeof payload === "object" &&
    payload !== null &&
    "address" in payload &&
    "trusted" in payload &&
    "reason" in payload
  );
}

export function TrustRegistryChecker() {
  const [issuerAddress, setIssuerAddress] = useState(INITIAL_ADDRESS);
  const [result, setResult] = useState<TrustedIssuerCheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError(null);
    setResult(null);

    const payload: TrustedIssuerCheckRequest = {
      issuerAddress,
    };

    try {
      const response = await fetch("/api/trust-registry/check", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data: unknown = await response.json();

      if (!response.ok) {
        setError(
          isApiErrorResponse(data)
            ? data.error ?? "No fue posible consultar el Trust Registry."
            : "No fue posible consultar el Trust Registry.",
        );
        return;
      }

      if (!isTrustedIssuerCheckResult(data)) {
        setError("La API respondió con un formato inesperado.");
        return;
      }

      setResult(data);
    } catch {
      setError("No fue posible conectar con la API del verifier.");
    } finally {
      setLoading(false);
    }
  }

  const trustLabel = result ? (result.trusted ? "Sí" : "No") : null;

  return (
    <div className="grid gap-6">
      <Card className="p-6 sm:p-8">
        <form className="grid gap-5" onSubmit={handleSubmit}>
          <Input
            id="issuerAddress"
            label="Issuer address"
            name="issuerAddress"
            placeholder="0x0000000000000000000000000000000000000000"
            value={issuerAddress}
            onChange={(event) => setIssuerAddress(event.target.value)}
            autoComplete="off"
            spellCheck={false}
            hint="La consulta se resuelve desde el backend de Next.js usando viem."
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button className="sm:min-w-56" loading={loading} type="submit">
              Consultar Trust Registry
            </Button>
            <span className="text-sm text-slate-500">
              Primera fase: verificación mínima del issuer on-chain.
            </span>
          </div>
          {error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : null}
        </form>
      </Card>

      <Card className="p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-950">Resultado</h2>
            <p className="mt-1 text-sm text-slate-500">
              Respuesta normalizada del Trust Registry.
            </p>
          </div>
          {result ? (
            <span
              className={
                result.trusted
                  ? "rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700"
                  : "rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-amber-700"
              }
            >
              {trustLabel}
            </span>
          ) : null}
        </div>

        {result ? (
          <div className="mt-4">
            <ResultRow label="address" value={result.address} mono />
            <ResultRow label="did" value={result.did || "-"} />
            <ResultRow label="hash" value={result.hash || "-"} mono />
            <ResultRow label="status" value={String(result.status)} />
            <ResultRow label="expires" value={result.expires} mono />
            <ResultRow label="expiresAt" value={result.expiresAt ?? "-"} />
            <ResultRow label="trusted" value={String(result.trusted)} />
            <ResultRow label="reason" value={result.reason} />
          </div>
        ) : (
          <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-5 text-sm text-slate-500">
            Todavía no hay consulta ejecutada.
          </div>
        )}
      </Card>
    </div>
  );
}
