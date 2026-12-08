import { NextRequest, NextResponse } from "next/server";

/**
 * Server-side Reverse Invitation Guard
 * - Only verified Companies can invite candidates.
 * - Prevents duplicate invitations for the same (jobId, candidateId) pair.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { jobId, candidateId, actorRole, companyVerified, existingPairs } = body || {};

    if (!jobId || !candidateId || !actorRole) {
      return NextResponse.json({ error: "Missing jobId, candidateId, or actorRole." }, { status: 400 });
    }
    if (actorRole !== "company" && actorRole !== "admin") {
      return NextResponse.json({ error: "Forbidden: only Companies can send job invitations." }, { status: 403 });
    }
    if (!companyVerified) {
      return NextResponse.json({ error: "Company verification required before inviting candidates." }, { status: 403 });
    }
    if (Array.isArray(existingPairs) && existingPairs.includes(`${jobId}:${candidateId}`)) {
      return NextResponse.json({ error: "Duplicate invitation for this job and candidate." }, { status: 409 });
    }

    return NextResponse.json({ ok: true, validatedAt: new Date().toISOString() });
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
}
