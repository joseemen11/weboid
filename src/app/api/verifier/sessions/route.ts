import { NextResponse } from "next/server";

import { EnvironmentError } from "@/lib/env";
import { createVerifierSession } from "@/lib/verifier/session-store";
import type { VerifierSessionResponse } from "@/types/verifier-session";

export async function POST() {
  try {
    const session = createVerifierSession();
    const response: VerifierSessionResponse = { session };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    if (error instanceof EnvironmentError) {
      console.error("Failed to create verifier session", error);

      return NextResponse.json(
        { error: "Verifier session environment is not configured correctly." },
        { status: 500 },
      );
    }

    console.error("Unexpected verifier session creation error", error);

    return NextResponse.json(
      { error: "Unexpected error while creating verifier session." },
      { status: 500 },
    );
  }
}
