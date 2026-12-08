"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Building2, ShieldCheck } from "lucide-react";
import { useFlipHire } from "@/lib/store";

export default function RegisterCompanyPage() {
  const router = useRouter();
  const { registerCompany } = useFlipHire();
  const [companyName, setCompanyName] = useState("");
  const [officialEmail, setOfficialEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !officialEmail.trim() || password.length < 6) {
      setError("Please fill all fields (password must be at least 6 characters).");
      return;
    }
    const res = await registerCompany({
      companyName: companyName.trim(),
      officialEmail: officialEmail.trim(),
      password,
    });
    if (!res.ok) {
      setError(res.error || "Company registration failed.");
      return;
    }
    router.push("/onboarding/company");
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="grid gap-8 md:grid-cols-12">
        <div className="md:col-span-7 fh-card p-6 sm:p-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#F5C431]/30 bg-[#F5C431]/10 px-3 py-1 text-xs font-medium text-[#F5C431]">
            <Building2 className="h-3.5 w-3.5" /> Company / Recruiter Account
          </span>
          <h1 className="mt-4 text-2xl font-bold text-white sm:text-3xl">
            Pitch directly to pre-qualified Indian talent.
          </h1>
          <p className="mt-2 text-sm text-[#A0A0A0]">
            Skip sorting 500 irrelevant resumes. Filter candidates by exact stack, LPA budget, and work mode, and send curated role invitations.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#A0A0A0]">
                Company Name
              </label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. RazorpayX Labs"
                className="mt-1.5 w-full rounded-xl border border-[#262626] bg-[#080808] px-4 py-3 text-sm text-white placeholder-[#666] focus:border-[#F5C431] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#A0A0A0]">
                Official Work Email
              </label>
              <input
                type="email"
                required
                value={officialEmail}
                onChange={(e) => setOfficialEmail(e.target.value)}
                placeholder="talent@company.in"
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
              Continue to Company Verification
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-5 text-xs text-[#A0A0A0]">
            Looking for a role?{" "}
            <Link href="/register/candidate" className="text-[#F5C431] hover:underline">
              Join as Candidate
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
            <h2 className="text-base font-semibold text-white">Company Verification Policy</h2>
            <p className="mt-2 text-xs leading-relaxed text-[#A0A0A0]">
              To protect candidates from fake agencies and lowball outreach, new companies start in{" "}
              <span className="text-[#F5C431] font-medium">Pending Verification</span>.
            </p>
            <div className="mt-4 space-y-3 text-xs text-[#A0A0A0]">
              <div className="rounded-xl border border-[#262626] bg-[#080808] p-3">
                <span className="font-semibold text-white">1. Complete company details</span>
                <p className="mt-1">Add GSTIN/CIN or incorporation certificate details and HR contact.</p>
              </div>
              <div className="rounded-xl border border-[#262626] bg-[#080808] p-3">
                <span className="font-semibold text-white">2. Admin approval</span>
                <p className="mt-1">Platform Admins verify your workspace from the Admin Console before invitations go live.</p>
              </div>
            </div>
          </div>
          <div className="mt-6 flex items-center gap-2 text-xs text-[#F5C431]">
            <ShieldCheck className="h-4 w-4" /> Trust-first reverse hiring across India
          </div>
        </div>
      </div>
    </div>
  );
}
