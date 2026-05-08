import { NextResponse } from "next/server";

import { EnvironmentError } from "@/lib/env";
import {
  checkTrustedIssuer,
  InvalidIssuerAddressError,
} from "@/lib/trust-registry/check-trusted-issuer";
import { TrustRegistryUnavailableError } from "@/lib/trust-registry/client";
import type { TrustedIssuerCheckRequest } from "@/types/trust-registry";

function isTrustedIssuerCheckRequest(
  payload: unknown,
): payload is TrustedIssuerCheckRequest {
  if (typeof payload !== "object" || payload === null) {
    return false;
  }

  const record = payload as Record<string, unknown>;

  return typeof record.issuerAddress === "string";
}

export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch (error) {
    console.error("Invalid JSON payload for trust-registry/check", error);

    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!isTrustedIssuerCheckRequest(payload)) {
    return NextResponse.json(
      { error: "issuerAddress is required" },
      { status: 400 },
    );
  }

  try {
    const result = await checkTrustedIssuer(payload.issuerAddress);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof InvalidIssuerAddressError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (
      error instanceof EnvironmentError ||
      error instanceof TrustRegistryUnavailableError
    ) {
      console.error("Trust Registry unavailable", error);

      return NextResponse.json(
        { error: "Trust Registry unavailable" },
        { status: 503 },
      );
    }

    console.error("Unexpected error in trust-registry/check", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
