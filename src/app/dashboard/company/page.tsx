"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Briefcase,
  Send,
  Handshake,
  Users,
  ShieldCheck,
  ArrowRight,
  Plus,
  Calendar,
} from "lucide-react";
import { useFlipHire } from "@/lib/store";
import { calculateCandidateJobMatch } from "@/lib/matching";

export default function CompanyDashboardPage() {
  const {
    myCompanyProfile,
    companies,
    jobs,
    candidates,
    invitations,
    matches,
    interviews,
  } = useFlipHire();

  const company = myCompanyProfile || companies[0];
  const myJobs = jobs.filter((j) => j.companyId === company.id);
  const activeJobs = myJobs.filter((j) => j.status === "active");
  const myInvites = invitations.filter((i) => i.companyId === company.id);
  const myMatches = matches.filter((m) => m.companyId === company.id);
  const myInterviews = interviews.filter((i) => i.companyId === company.id);

  const topMatchedCandidates = useMemo(() => {
    const benchmarkJob = activeJobs[0] || myJobs[0] || jobs[0];
    if (!benchmarkJob) return [];
    return candidates
      .filter((c) => c.profileVisible && c.isAvailable)
      .map((c) => ({ candidate: c, match: calculateCandidateJobMatch(c, benchmarkJob), job: benchmarkJob }))
      .sort((a, b) => b.match.score - a.match.score)
      .slice(0, 4);
  }, [activeJobs, myJobs, jobs, candidates]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
              Company Hiring Console
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                company.verificationStatus === "verified"
                  ? "bg-emerald-500/15 text-emerald-300"
                  : "bg-amber-500/15 text-amber-300"
              }`}
            >
              <ShieldCheck className="h-3 w-3" /> {company.verificationStatus}
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">{company.companyName}</h1>
          <p className="mt-1 text-sm text-[#A0A0A0]">
            {company.industry} • {company.location} • {company.companySize}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/discover"
            className="inline-flex items-center gap-2 rounded-xl bg-[#F5C431] px-4 py-2.5 text-xs font-semibold text-[#080808] hover:bg-[#e5b525]"
          >
            <Users className="h-4 w-4" /> Discover Candidates
          </Link>
          <Link
            href="/jobs"
            className="inline-flex items-center gap-2 rounded-xl border border-[#262626] bg-[#151515] px-4 py-2.5 text-xs font-semibold text-white hover:border-[#F5C431]/60"
          >
            <Plus className="h-4 w-4" /> Post / Manage Jobs
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Active Open Roles", value: activeJobs.length, icon: Briefcase },
          { label: "Reverse Invitations Sent", value: myInvites.length, icon: Send },
          { label: "Accepted Mutual Matches", value: myMatches.length, icon: Handshake },
          { label: "Scheduled Interviews", value: myInterviews.length, icon: Calendar },
        ].map((kpi) => (
          <div key={kpi.label} className="fh-card p-5">
            <div className="flex items-center justify-between text-[#A0A0A0]">
              <span className="text-xs">{kpi.label}</span>
              <kpi.icon className="h-4 w-4 text-[#F5C431]" />
            </div>
            <div className="mt-2 text-2xl font-bold text-white">{kpi.value}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Top Ranked Candidates */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Top Matched Talent Ready to Invite</h2>
            <Link href="/discover" className="text-xs text-[#F5C431] hover:underline">
              Open Full Search →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {topMatchedCandidates.map(({ candidate, match, job }) => (
              <div key={candidate.id} className="fh-card p-5 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <Link
                        href={`/candidates/${candidate.id}`}
                        className="text-base font-bold text-white hover:text-[#F5C431]"
                      >
                        {candidate.fullName}
                      </Link>
                      <p className="text-xs text-[#A0A0A0]">{candidate.preferredRoles[0]}</p>
                    </div>
                    <span className="rounded-lg bg-[#F5C431]/15 px-2.5 py-1 text-xs font-bold text-[#F5C431]">
                      {match.score}% Match
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#A0A0A0]">
                    For: <span className="text-white">{job.title}</span> • ₹{candidate.expectedSalaryMinLpa}–
                    {candidate.expectedSalaryMaxLpa} LPA
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {candidate.skills.slice(0, 4).map((s) => (
                      <span
                        key={s}
                        className="rounded-md border border-[#262626] bg-[#080808] px-2 py-0.5 text-[11px] text-[#A0A0A0]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <Link
                  href={`/candidates/${candidate.id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#F5C431] hover:underline"
                >
                  Inspect Match &amp; Invite <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Pipeline Activity */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Active Pipeline</h2>
            <Link href="/matches" className="text-xs text-[#F5C431] hover:underline">
              Matches →
            </Link>
          </div>
          {myInvites.slice(0, 5).map((inv) => {
            const candidate = candidates.find((c) => c.id === inv.candidateId);
            const job = jobs.find((j) => j.id === inv.jobId);
            return (
              <div key={inv.id} className="fh-card p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">{candidate?.fullName}</span>
                  <span className="text-[11px] font-semibold text-[#F5C431]">{inv.status}</span>
                </div>
                <p className="mt-1 text-xs text-[#A0A0A0]">
                  {job?.title} • ₹{inv.offeredSalaryLpa} LPA
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
