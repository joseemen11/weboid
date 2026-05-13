import { Card } from "@/components/ui/card";
import { TrustRegistryChecker } from "@/components/verifier/trust-registry-checker";
import { VerifierSessionPanel } from "@/components/verifier/verifier-session-panel";

export default function VerifierPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 py-16 sm:px-10 lg:px-12">
      <section className="grid gap-6">
        <Card className="overflow-hidden">
          <div className="grid gap-6 bg-[linear-gradient(135deg,rgba(8,145,178,0.12),rgba(15,23,42,0.03))] p-8 sm:p-10">
            <div className="space-y-3">
              <span className="inline-flex rounded-full border border-cyan-200 bg-white/80 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700">
                Presentación de credencial
              </span>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                Verifier Web
              </h1>
              <div className="space-y-2">
                <p className="text-lg font-medium text-slate-900">
                  Presentación de credencial
                </p>
                <p className="max-w-3xl text-base leading-8 text-slate-600">
                  Escanea el código QR desde tu wallet para presentar tu
                  credencial verificable.
                </p>
              </div>
            </div>
          </div>
        </Card>

        <VerifierSessionPanel />

        <Card className="overflow-hidden">
          <div className="border-b border-slate-200/80 px-6 py-5 sm:px-8">
            <h2 className="text-xl font-semibold text-slate-950">
              Diagnóstico técnico
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-600">
              Herramienta de apoyo para consultar el estado de confianza del
              issuer.
            </p>
          </div>
          <div className="p-6 sm:p-8">
            <TrustRegistryChecker />
          </div>
        </Card>
      </section>
    </main>
  );
}
