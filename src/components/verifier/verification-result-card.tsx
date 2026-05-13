import { Card } from "@/components/ui/card";
import { ResultRow } from "@/components/ui/result-row";
import type {
  VerifierBackendVerificationChecks,
  VerifierSession,
} from "@/types/verifier-session";

interface VerificationResultCardProps {
  session: VerifierSession | null;
}

const checkLabels: Record<keyof VerifierBackendVerificationChecks, string> = {
  structureValid: "Estructura de credencial válida",
  issuerExtracted: "Issuer identificado",
  issuerAddressValid: "Dirección del issuer válida",
  credentialNotExpired: "Credencial vigente",
  proofPresent: "Prueba criptográfica presente",
  proofDomainMatchesClaimsVerifier: "Dominio de verificación correcto",
  credentialExists: "Credencial registrada",
  isNotRevoked: "Credencial no revocada",
  issuerSignatureValid: "Firma del issuer válida",
  claimsVerifierNotExpired: "Registro contractual vigente",
  issuerTrusted: "Issuer confiable",
};

function getSessionStatusClassName(status: VerifierSession["status"]) {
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

function getSessionStatusLabel(status: VerifierSession["status"]) {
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

export function VerificationResultCard({
  session,
}: VerificationResultCardProps) {
  const verificationResult = session?.verificationResult;

  return (
    <Card className="p-6 sm:p-8">
      <div className="flex flex-col gap-4 border-b border-slate-200/80 pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-950">
            Estado de verificación
          </h2>
          <p className="mt-2 text-sm leading-7 text-slate-600">
            El verificador procesa la presentación y muestra el resultado.
          </p>
        </div>
        {session ? (
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${getSessionStatusClassName(session.status)}`}
          >
            {getSessionStatusLabel(session.status)}
          </span>
        ) : null}
      </div>

      {!session ? (
        <div className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-5 text-sm text-slate-500">
          Todavía no existe una sesión activa. Crea una solicitud para generar
          el QR y comenzar el flujo con la wallet.
        </div>
      ) : null}

      {session && !verificationResult && session.status === "pending" ? (
        <div className="mt-5 rounded-2xl border border-cyan-200 bg-cyan-50 px-4 py-5 text-sm text-cyan-800">
          Esperando presentación. La wallet debe escanear el QR y enviar la
          credencial para iniciar la validación.
        </div>
      ) : null}

      {session && !verificationResult && session.status === "received" ? (
        <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-5 text-sm text-amber-800">
          Presentación recibida. El verificador está procesando la credencial.
        </div>
      ) : null}

      {session && session.status === "expired" ? (
        <div className="mt-5 rounded-2xl border border-slate-300 bg-slate-100 px-4 py-5 text-sm text-slate-700">
          La sesión expiró antes de completarse. Crea una nueva solicitud de
          presentación.
        </div>
      ) : null}

      {session?.error ? (
        <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-5 text-sm text-rose-700">
          {session.error}
        </div>
      ) : null}

      {verificationResult ? (
        <div className="mt-5 space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-sm font-semibold text-slate-950">
                  {verificationResult.valid
                    ? "Credencial verificada correctamente"
                    : "Verificación no superada"}
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  {verificationResult.valid
                    ? "La presentación fue enviada y validada por el verificador."
                    : "La credencial no cumple todos los criterios requeridos."}
                </p>
              </div>
              <span
                className={
                  verificationResult.valid
                    ? "rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700"
                    : "rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-amber-700"
                }
              >
                {verificationResult.valid ? "Aprobada" : "Revisar"}
              </span>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5">
            <div className="mb-4 text-sm font-semibold text-slate-950">
              Checks principales
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {Object.entries(verificationResult.checks).map(
                ([key, value]) => (
                  <div
                    key={key}
                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                  >
                    <span className="pr-4 text-sm text-slate-700">
                      {checkLabels[key as keyof VerifierBackendVerificationChecks]}
                    </span>
                    <span
                      className={
                        value
                          ? "rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700"
                          : "rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-rose-700"
                      }
                    >
                      {value ? "Aprobado" : "Revisar"}
                    </span>
                  </div>
                ),
              )}
            </div>
          </div>

          <details className="rounded-3xl border border-slate-200 bg-white">
            <summary className="cursor-pointer list-none px-5 py-4 text-sm font-semibold text-slate-950 marker:hidden">
              Detalles técnicos
            </summary>
            <div className="border-t border-slate-200 px-5 py-4">
              {verificationResult.issuer ? (
                <>
                  <ResultRow label="DID del issuer" value={verificationResult.issuer.did} />
                  <ResultRow
                    label="Dirección del issuer"
                    value={verificationResult.issuer.address}
                    mono
                  />
                </>
              ) : null}
              {verificationResult.claimsVerifier ? (
                <>
                  <ResultRow
                    label="Contrato de verificación"
                    value={verificationResult.claimsVerifier.claimsVerifierAddress}
                    mono
                  />
                  <ResultRow
                    label="Consultado en"
                    value={verificationResult.claimsVerifier.checkedAt}
                  />
                </>
              ) : null}
              {verificationResult.trustRegistry ? (
                <>
                  <ResultRow
                    label="DID registrado"
                    value={verificationResult.trustRegistry.did}
                  />
                  <ResultRow
                    label="Issuer confiable"
                    value={String(verificationResult.trustRegistry.isTrusted)}
                  />
                  <ResultRow
                    label="Estado del issuer"
                    value={`${verificationResult.trustRegistry.statusLabel} (${verificationResult.trustRegistry.status})`}
                  />
                </>
              ) : null}
              <ResultRow
                label="Verificado en"
                value={verificationResult.metadata.verifiedAt}
              />
            </div>
          </details>

          {verificationResult.warnings.length > 0 ? (
            <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5">
              <div className="mb-3 text-sm font-semibold text-amber-900">
                Observaciones
              </div>
              <ul className="grid gap-2 text-sm text-amber-800">
                {verificationResult.warnings.map((warning) => (
                  <li
                    key={warning}
                    className="rounded-2xl border border-amber-200 bg-white/70 px-4 py-3"
                  >
                    {warning}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}
