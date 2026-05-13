import { NextResponse } from "next/server";

import { getVerifierSession } from "@/lib/verifier/session-store";
import type { VerifierSessionResponse } from "@/types/verifier-session";

interface SessionRouteContext {
  params: Promise<{
    sessionId: string;
  }>;
}

export async function GET(
  _request: Request,
  { params }: SessionRouteContext,
) {
  const { sessionId } = await params;
  const session = getVerifierSession(sessionId);

  if (!session) {
    return NextResponse.json(
      { error: "Verification session was not found." },
      { status: 404 },
    );
  }

  const response: VerifierSessionResponse = { session };

  return NextResponse.json(response, { status: 200 });
}
