import { NextResponse } from "next/server";

import { getVerifierRuntimeEnv } from "@/lib/env";

export async function GET() {
  let backendUrl: string | null = null;

  try {
    backendUrl = getVerifierRuntimeEnv().VERIFIER_BACKEND_URL;
    const response = await fetch(`${backendUrl}/trust-registry/rpc-health`, {
      method: "GET",
      cache: "no-store",
    });
    const payload: unknown = await response.json().catch(() => null);

    return NextResponse.json(
      {
        backendUrl,
        available: response.ok,
        response: payload,
      },
      { status: response.ok ? 200 : 502 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        backendUrl,
        available: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 503 },
    );
  }
}
