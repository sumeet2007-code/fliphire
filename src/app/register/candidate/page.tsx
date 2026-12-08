"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles, CheckCircle2 } from "lucide-react";
import { useFlipHire } from "@/lib/store";

export default function RegisterCandidatePage() {
  const router = useRouter();
  const { registerCandidate } = useFlipHire();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || password.length < 6) {
      setError("Please fill all fields (password must be at least 6 characters).");
      return;
    }
    const res = await registerCandidate({ fullName: fullName.trim(), email: email.trim(), password });
    if (!res.ok) {
      setError(res.error || "Registration failed.");
      return;
    }
    router.push("/onboarding/candidate");
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="grid gap-8 md:grid-cols-12">
        <div className="md:col-span-7 fh-card p-6 sm:p-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#F5C431]/30 bg-[#F5C431]/10 px-3 py-1 text-xs font-medium text-[#F5C431]">
            <Sparkles className="h-3.5 w-3.5" /> Candidate Account
          </span>
          <h1 className="mt-4 text-2xl font-bold text-white sm:text-3xl">
            Stop applying into black holes.
          </h1>
          <p className="mt-2 text-sm text-[#A0A0A0]">
            Create one structured profile with your INR LPA expectations and let verified Indian engineering &amp; product teams pitch roles to you.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#A0A0A0]">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ananya Deshmukh"
                className="mt-1.5 w-full rounded-xl border border-[#262626] bg-[#080808] px-4 py-3 text-sm text-white placeholder-[#666] focus:border-[#F5C431] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#A0A0A0]">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ananya@example.in"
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
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="mt-1.5 w-full rounded-xl border border-[#262626] bg-[#080808] px-4 py-3 text-sm text-white placeholder-[#666] focus:border-[#F5C431] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5C431] px-5 py-3 text-sm font-semibold text-[#080808] transition hover:bg-[#e5b525]"
            >
              Continue to Candidate Onboarding
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-5 text-xs text-[#A0A0A0]">
            Hiring for your team?{" "}
            <Link href="/register/company" className="text-[#F5C431] hover:underline">
              Create a Company account
            </Link>{" "}
            or{" "}
            <Link href="/login" className="text-white hover:underline">
              Sign in
            </Link>
            .
          </p>
        </div>

        <div className="md:col-span-5 fh-card p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-white">Why Top Talent Joins FLIPHIRE</h2>
            <ul className="mt-4 space-y-3 text-sm text-[#A0A0A0]">
              {[
                "Upfront INR LPA offer ranges in every invitation",
                "Zero spam: companies must pass admin verification before inviting",
                "Privacy-first resume sharing — unlocked only after you accept a match",
                "Clear 0–100% compatibility scores with matched skill tags",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F5C431]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-6 rounded-xl border border-[#262626] bg-[#080808] p-4 text-xs text-[#A0A0A0]">
            Your profile starts in onboarding so you can preview your live completion score right away.
          </div>
        </div>
      </div>
    </div>
  );
}
