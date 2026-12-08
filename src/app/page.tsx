"use client";

import React from "react";
import Link from "next/link";
import { useFlipHire } from "@/lib/store";
import { calculateCandidateJobMatch } from "@/lib/matching";
import {
  ArrowRight,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Send,
  Zap,
  Users,
  Building2,
} from "lucide-react";

export default function LandingPage() {
  const { candidates, jobs, companies } = useFlipHire();

  const sampleCand = candidates[0];
  const sampleJob = jobs[0];
  const sampleCompany = companies.find((c) => c.id === sampleJob?.companyId);
  const sampleMatch = sampleCand && sampleJob ? calculateCandidateJobMatch(sampleCand, sampleJob) : null;

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. HERO SECTION */}
      <section className="relative border-b border-[#262626] pt-18 pb-24 md:pt-28 md:pb-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#F5C431]/30 bg-[#F5C431]/10 px-3.5 py-1.5 text-xs font-bold text-[#F5C431]">
              <Zap className="h-3.5 w-3.5 fill-[#F5C431]" />
              <span>Reverse Recruitment Marketplace • India (INR LPA)</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.06]">
              Stop Applying.{" "}
              <span className="text-[#F5C431]">Start Getting Discovered.</span>
            </h1>

            <p className="text-base sm:text-lg text-[#A0A0A0] leading-relaxed max-w-2xl">
              The recruitment platform where companies find you, evaluate your skills, and apply to you.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
              <Link
                href="/register/candidate"
                className="w-full sm:w-auto rounded-xl bg-[#F5C431] px-7 py-3.5 text-xs font-extrabold text-[#080808] hover:bg-[#E2B320] transition-colors flex items-center justify-center gap-2"
              >
                <Users className="h-4 w-4" />
                <span>Join as Candidate</span>
              </Link>
              <Link
                href="/register/company"
                className="w-full sm:w-auto rounded-xl border border-[#262626] bg-[#151515] px-7 py-3.5 text-xs font-bold text-white hover:border-[#F5C431] transition-colors flex items-center justify-center gap-2"
              >
                <Building2 className="h-4 w-4 text-[#F5C431]" />
                <span>Join as Company</span>
              </Link>
            </div>
          </div>

          {/* Live Deterministic Match Preview Card */}
          <div className="lg:col-span-5">
            {sampleCand && sampleJob && sampleMatch && (
              <div className="fh-card p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#262626] pb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#F5C431]">
                      Live Smart Match Preview
                    </span>
                    <h3 className="text-sm font-black text-white mt-0.5">{sampleCompany?.companyName}</h3>
                  </div>
                  <div className="rounded-xl bg-[#F5C431] px-3 py-1.5 text-center">
                    <span className="text-lg font-black text-[#080808]">{sampleMatch.score}%</span>
                    <span className="block text-[9px] font-extrabold uppercase text-[#080808] -mt-1">Match</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-[#080808] border border-[#262626] p-3">
                    <span className="text-[10px] text-[#A0A0A0] block">Candidate</span>
                    <strong className="text-white">{sampleCand.fullName}</strong>
                    <p className="text-[11px] text-[#A0A0A0] mt-1">
                      {sampleCand.skills.slice(0, 3).join(", ")} • {sampleCand.yearsOfExperience} yrs • ₹{sampleCand.expectedSalaryMinLpa}–{sampleCand.expectedSalaryMaxLpa} LPA
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#080808] border border-[#262626] p-3">
                    <span className="text-[10px] text-[#A0A0A0] block">Company Role</span>
                    <strong className="text-white line-clamp-1">{sampleJob.title}</strong>
                    <p className="text-[11px] text-[#A0A0A0] mt-1">
                      {sampleJob.requiredSkills.join(", ")} • {sampleJob.minExperienceYears}–{sampleJob.maxExperienceYears} yrs • ₹{sampleJob.salaryMinLpa}–{sampleJob.salaryMaxLpa} LPA
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 text-[11px] text-[#A0A0A0]">
                  {sampleMatch.reasons.slice(0, 3).map((r, i) => (
                    <p key={i} className="flex items-center gap-1.5 text-white">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#F5C431] shrink-0" />
                      <span>{r}</span>
                    </p>
                  ))}
                </div>

                <Link
                  href="/discover"
                  className="block w-full rounded-xl bg-[#080808] border border-[#262626] py-2.5 text-center text-xs font-bold text-[#F5C431] hover:border-[#F5C431]"
                >
                  Open Candidate Discovery Engine →
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. HOW REVERSE RECRUITMENT WORKS */}
      <section className="py-18 border-b border-[#262626] bg-[#0D0D0D]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#F5C431]">
              How Reverse Recruitment Works
            </span>
            <h2 className="text-3xl font-black text-white mt-1">
              Companies Pitch Their Role To You
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            {[
              { step: "01", title: "Build Your Signal Profile", desc: "Add verified skills, LPA expectations, location, and resume once. Stay visible or incognito." },
              { step: "02", title: "Smart Match Scoring", desc: "Our deterministic engine scores candidate-job fit (0–100%) on skills, experience, and INR budget." },
              { step: "03", title: "Companies Apply To You", desc: "Verified companies send direct role pitches with upfront salary and requirements." },
              { step: "04", title: "Accept, Match & Interview", desc: "Accept an invitation to unlock private chat and schedule technical interviews." },
            ].map((s) => (
              <div key={s.step} className="fh-card p-6 space-y-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5C431] text-xs font-black text-[#080808]">
                  {s.step}
                </span>
                <h3 className="text-sm font-black text-white">{s.title}</h3>
                <p className="text-xs text-[#A0A0A0] leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. BENEFITS FOR CANDIDATES & COMPANIES */}
      <section className="py-18 border-b border-[#262626]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="fh-card p-8 space-y-4">
            <span className="rounded bg-[#F5C431] px-2.5 py-0.5 text-[10px] font-black uppercase text-[#080808]">
              For Candidates
            </span>
            <h3 className="text-2xl font-black text-white">Zero Resume Black Holes</h3>
            <ul className="space-y-2.5 text-xs text-[#A0A0A0]">
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-[#F5C431] shrink-0" /> Receive direct invitations with transparent LPA compensation upfront.</li>
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-[#F5C431] shrink-0" /> Full control over availability and profile visibility.</li>
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-[#F5C431] shrink-0" /> Chat only with verified companies you choose to match with.</li>
            </ul>
            <Link href="/dashboard/candidate" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F5C431] pt-2">
              Open Candidate Dashboard <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="fh-card p-8 space-y-4">
            <span className="rounded border border-[#F5C431] px-2.5 py-0.5 text-[10px] font-black uppercase text-[#F5C431]">
              For Companies
            </span>
            <h3 className="text-2xl font-black text-white">Pre-Scored Ready Talent</h3>
            <ul className="space-y-2.5 text-xs text-[#A0A0A0]">
              <li className="flex items-start gap-2"><Sparkles className="h-4 w-4 text-[#F5C431] shrink-0" /> Filter engineers & designers by exact skill match %, experience, and LPA band.</li>
              <li className="flex items-start gap-2"><Send className="h-4 w-4 text-[#F5C431] shrink-0" /> Higher response rates from active & open-to-offers candidates.</li>
              <li className="flex items-start gap-2"><ShieldCheck className="h-4 w-4 text-[#F5C431] shrink-0" /> Integrated interview scheduling & hiring pipeline tracking.</li>
            </ul>
            <Link href="/dashboard/company" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F5C431] pt-2">
              Open Company Hub <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
