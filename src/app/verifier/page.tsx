import { TrustRegistryChecker } from "@/components/verifier/trust-registry-checker";
import { Card } from "@/components/ui/card";

export default function VerifierPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-16 sm:px-10 lg:px-12">
      <section className="grid gap-6">
        <Card className="overflow-hidden">
          <div className="grid gap-6 bg-[linear-gradient(135deg,rgba(8,145,178,0.10),rgba(15,23,42,0.02))] p-8 sm:p-10">
            <div className="space-y-3">
              <span className="inline-flex rounded-full border border-cyan-200 bg-white/80 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700">
                Trust Registry
              </span>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                Verifier Web mínimo
              </h1>
              <p className="max-w-3xl text-base leading-8 text-slate-600">
                Este verifier permite consultar si un issuer está registrado en
                el Trust Registry. El flujo OID4VP completo queda fuera del
                alcance inicial.
              </p>
            </div>
          </div>
        </Card>

        <TrustRegistryChecker />
      </section>
    </main>
  );
}
