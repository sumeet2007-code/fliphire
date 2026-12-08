"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ShieldCheck, UserCheck, Building2, Lock } from "lucide-react";
import { useFlipHire } from "@/lib/store";
import { UserRole } from "@/types";

function LoginForm() {
  const router = useRouter();
  const { login, switchRole, users } = useFlipHire();
  const [email, setEmail] = useState("rohan.kulkarni@example.in");
  const [password, setPassword] = useState("demo123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || "Sign in failed");
      return;
    }
    const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (found?.role === "company") router.push("/dashboard/company");
    else if (found?.role === "admin") router.push("/admin");
    else router.push("/dashboard/candidate");
  };

  const quickLogin = (role: UserRole, path: string) => {
    switchRole(role);
    router.push(path);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="grid gap-8 md:grid-cols-12">
        <div className="md:col-span-7 fh-card p-6 sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#F5C431]/30 bg-[#F5C431]/10 px-3 py-1 text-xs font-medium text-[#F5C431]">
            <Lock className="h-3.5 w-3.5" /> Secure Workspace Access
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Sign in to FLIPHIRE
          </h1>
          <p className="mt-2 text-sm text-[#A0A0A0]">
            Access your candidate portfolio, verified company pipeline, or platform administration console.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#A0A0A0]">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.in"
                className="mt-1.5 w-full rounded-xl border border-[#262626] bg-[#080808] px-4 py-3 text-sm text-white placeholder-[#666] focus:border-[#F5C431] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#A0A0A0]">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-xl border border-[#262626] bg-[#080808] px-4 py-3 text-sm text-white placeholder-[#666] focus:border-[#F5C431] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5C431] px-5 py-3 text-sm font-semibold text-[#080808] transition hover:bg-[#e5b525] disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#262626] pt-5 text-xs text-[#A0A0A0]">
            <span>New to reverse recruitment?</span>
            <div className="flex gap-3">
              <Link href="/register/candidate" className="font-medium text-[#F5C431] hover:underline">
                Join as Candidate
              </Link>
              <Link href="/register/company" className="font-medium text-white hover:text-[#F5C431]">
                Join as Company
              </Link>
            </div>
          </div>
        </div>

        <div className="md:col-span-5 flex flex-col gap-4">
          <div className="fh-card p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#F5C431]">
              One-Click Demo Accounts
            </h2>
            <p className="mt-1.5 text-xs text-[#A0A0A0]">
              Explore every role with live seeded Indian market data, deterministic matches, and persistent state.
            </p>

            <div className="mt-5 space-y-3">
              <button
                type="button"
                onClick={() => quickLogin("candidate", "/dashboard/candidate")}
                className="w-full rounded-xl border border-[#262626] bg-[#080808] p-3.5 text-left transition hover:border-[#F5C431]/60"
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-semibold text-white">
                    <UserCheck className="h-4 w-4 text-[#F5C431]" />
                    Rohan Kulkarni (Candidate)
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#A0A0A0]" />
                </div>
                <p className="mt-1 text-xs text-[#A0A0A0]">
                  Full-Stack Engineer • Bengaluru • ₹18–22 LPA
                </p>
              </button>

              <button
                type="button"
                onClick={() => quickLogin("company", "/dashboard/company")}
                className="w-full rounded-xl border border-[#262626] bg-[#080808] p-3.5 text-left transition hover:border-[#F5C431]/60"
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Building2 className="h-4 w-4 text-[#F5C431]" />
                    FinPulse Labs (Verified Company)
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#A0A0A0]" />
                </div>
                <p className="mt-1 text-xs text-[#A0A0A0]">
                  Fintech Series B • Bengaluru • Active Jobs
                </p>
              </button>

              <button
                type="button"
                onClick={() => quickLogin("admin", "/admin")}
                className="w-full rounded-xl border border-[#262626] bg-[#080808] p-3.5 text-left transition hover:border-[#F5C431]/60"
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-semibold text-white">
                    <ShieldCheck className="h-4 w-4 text-[#F5C431]" />
                    Platform Admin
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#A0A0A0]" />
                </div>
                <p className="mt-1 text-xs text-[#A0A0A0]">
                  Verify companies, moderate reports, view KPIs
                </p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-[#A0A0A0]">Loading sign-in...</div>}>
      <LoginForm />
    </Suspense>
  );
}
