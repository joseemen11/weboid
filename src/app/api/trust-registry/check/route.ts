import { NextResponse } from "next/server";

import { EnvironmentError } from "@/lib/env";
import {
  checkTrustedIssuer,
  InvalidIssuerAddressError,
  TrustRegistryUnavailableError,
} from "@/lib/trust-registry/check-trusted-issuer";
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
    console.error("Invalid issuer status request payload", error);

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
      console.error("Issuer status check failed", error);

      return NextResponse.json(
        { error: error.message },
        { status: error instanceof TrustRegistryUnavailableError ? error.status : 503 },
      );
    }

    console.error("Unexpected issuer status check error", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const address = searchParams.get("address") ?? searchParams.get("issuerAddress");

  if (!address) {
    return NextResponse.json(
      { error: "issuerAddress is required" },
      { status: 400 },
    );
  }

  try {
    const result = await checkTrustedIssuer(address);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof InvalidIssuerAddressError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (
      error instanceof EnvironmentError ||
      error instanceof TrustRegistryUnavailableError
    ) {
      console.error("Issuer status check failed", error);

      return NextResponse.json(
        { error: error.message },
        { status: error instanceof TrustRegistryUnavailableError ? error.status : 503 },
      );
    }

    console.error("Unexpected issuer status check error", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
