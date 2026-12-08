import { NextRequest, NextResponse } from "next/server";
import { calculateCandidateJobMatch } from "@/lib/matching";

export async function POST(req: NextRequest) {
  try {
    const { candidate, job } = await req.json();
    if (!candidate || !job) {
      return NextResponse.json({ error: "Candidate and Job payloads required." }, { status: 400 });
    }
    const breakdown = calculateCandidateJobMatch(candidate, job);
    return NextResponse.json(breakdown);
  } catch {
    return NextResponse.json({ error: "Invalid matching payload." }, { status: 400 });
  }
}
