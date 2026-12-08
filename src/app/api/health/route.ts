import { NextResponse } from "next/server";
import { isSupabaseConfigured, isEmailAdapterConfigured } from "@/lib/supabase";

export async function GET() {
  return NextResponse.json({
    service: "FLIPHIRE Reverse Recruitment API",
    status: "ok",
    supabase: isSupabaseConfigured ? "configured" : "demo_persistence",
    emailNotifications: isEmailAdapterConfigured ? "active" : "inactive_unconfigured",
  });
}
