import Link from "next/link";

import { Card } from "@/components/ui/card";

const highlights = [
  "Sesiones efímeras con callback HTTP/JSON",
  "Generación de QR para iniciar presentación desde wallet",
  "Delegación de validación completa al backend NestJS verifier",
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 py-16 sm:px-10 lg:px-12">
      <section className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
        <div className="space-y-6">
          <span className="inline-flex rounded-full border border-cyan-200 bg-cyan-50 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700">
            verifier-web
          </span>
          <div className="space-y-4">
            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
              Punto de inicio web para presentar una VC desde wallet mediante
              QR y sesión efímera.
            </h1>
            <p className="max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
              Esta versión reenfoca el verifier web hacia un flujo temporal
              equivalente a OID4VP: crea una sesión, expone un QR, recibe la
              presentación y delega la validación completa al backend.
            </p>
          </div>
          <div className="flex flex-col gap-4 sm:flex-row">
            <Link
              href="/verifier"
              className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-slate-950 px-5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Ir al verifier
            </Link>
            <Link
              href="/api/health"
              className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:border-slate-950 hover:text-slate-950"
            >
              Ver health endpoint
            </Link>
          </div>
        </div>

        <Card className="overflow-hidden p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-950">
                Alcance actual
              </h2>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">
                PoC
              </span>
            </div>
            <ul className="grid gap-3 text-sm text-slate-600">
              {highlights.map((item) => (
                <li
                  key={item}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </section>
    </main>
  );
}
