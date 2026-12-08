"use client";

import React from "react";
import Link from "next/link";
import {
  Eye,
  Building2,
  Mail,
  CheckCircle2,
  XCircle,
  Calendar,
  Edit3,
  ToggleLeft,
  ToggleRight,
  ArrowRight,
  IndianRupee,
} from "lucide-react";
import { useFlipHire } from "@/lib/store";
import { calculateProfileCompletion } from "@/lib/matching";

export default function CandidateDashboardPage() {
  const {
    myCandidateProfile,
    candidates,
    companies,
    jobs,
    invitations,
    interviews,
    saveCandidateProfile,
    respondToInvitation,
    currentUser,
    switchRole,
  } = useFlipHire();

  const profile = myCandidateProfile || candidates[0];
  const myInvites = invitations.filter((inv) => inv.candidateId === profile.id);
  const receivedCount = myInvites.length;
  const acceptedCount = myInvites.filter((i) =>
    ["Accepted", "Interview Scheduled", "Hired"].includes(i.status)
  ).length;
  const rejectedCount = myInvites.filter((i) => i.status === "Rejected").length;
  const interestedCompanyIds = new Set(myInvites.map((i) => i.companyId));
  const myInterviews = interviews.filter(
    (int) => int.candidateId === profile.id && int.status === "Scheduled"
  );

  const completion = calculateProfileCompletion(profile);

  const ensureCandidate = () => {
    if (currentUser.role !== "candidate") switchRole("candidate");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
            Candidate Command Center
          </span>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
            Welcome back, {profile.fullName}
          </h1>
          <p className="mt-1 text-sm text-[#A0A0A0]">
            {profile.preferredRoles.join(" • ")} • Expected ₹{profile.expectedSalaryMinLpa}–
            {profile.expectedSalaryMaxLpa} LPA ({profile.workModePreference})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              ensureCandidate();
              saveCandidateProfile({ isAvailable: !profile.isAvailable });
            }}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition ${
              profile.isAvailable
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                : "border-[#262626] bg-[#151515] text-[#A0A0A0]"
            }`}
          >
            {profile.isAvailable ? (
              <ToggleRight className="h-4 w-4" />
            ) : (
              <ToggleLeft className="h-4 w-4" />
            )}
            {profile.isAvailable ? "Open to Invitations" : "Paused Invitations"}
          </button>

          <button
            type="button"
            onClick={() => {
              ensureCandidate();
              saveCandidateProfile({ profileVisible: !profile.profileVisible });
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-[#262626] bg-[#151515] px-4 py-2 text-xs font-semibold text-white hover:border-[#F5C431]/60"
          >
            {profile.profileVisible ? "Discovery: Public" : "Discovery: Hidden"}
          </button>

          <Link
            href="/onboarding/candidate"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5C431] px-4 py-2 text-xs font-semibold text-[#080808] hover:bg-[#e5b525]"
          >
            <Edit3 className="h-3.5 w-3.5" /> Edit Profile ({completion}%)
          </Link>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {[
          { label: "Profile Views", value: profile.profileViews, icon: Eye },
          { label: "Companies Interested", value: interestedCompanyIds.size, icon: Building2 },
          { label: "Received Invites", value: receivedCount, icon: Mail },
          { label: "Accepted Invites", value: acceptedCount, icon: CheckCircle2 },
          { label: "Declined Invites", value: rejectedCount, icon: XCircle },
          { label: "Active Interviews", value: myInterviews.length, icon: Calendar },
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

      {/* Received Invitations */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Company Invitations Sent to You</h2>
            <Link href="/invitations" className="text-xs text-[#F5C431] hover:underline">
              View All Invitations →
            </Link>
          </div>

          {myInvites.length === 0 ? (
            <div className="fh-card p-8 text-center text-sm text-[#A0A0A0]">
              No invitations received yet. Keep your profile visible with strong skill tags!
            </div>
          ) : (
            myInvites.map((inv) => {
              const company = companies.find((c) => c.id === inv.companyId);
              const job = jobs.find((j) => j.id === inv.jobId);
              return (
                <div key={inv.id} className="fh-card p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/companies/${inv.companyId}`}
                          className="text-base font-bold text-white hover:text-[#F5C431]"
                        >
                          {company?.companyName}
                        </Link>
                        <span className="rounded-full bg-[#F5C431]/15 px-2.5 py-0.5 text-xs font-semibold text-[#F5C431]">
                          {inv.matchScore}% Match
                        </span>
                      </div>
                      <p className="text-sm font-medium text-[#A0A0A0] mt-0.5">
                        Role: <span className="text-white">{job?.title}</span> • {job?.location} ({job?.workMode})
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-xl border border-[#262626] bg-[#080808] px-3 py-1.5 text-xs font-semibold text-[#F5C431]">
                      <IndianRupee className="h-3.5 w-3.5" /> Offered: ₹{inv.offeredSalaryLpa} LPA
                    </span>
                  </div>

                  <p className="text-sm text-[#A0A0A0]">{inv.pitchMessage}</p>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#262626] pt-3">
                    <span className="text-xs text-[#A0A0A0]">
                      Status: <strong className="text-white">{inv.status}</strong>
                    </span>

                    {inv.status === "Pending" ? (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            ensureCandidate();
                            respondToInvitation(inv.id, "Rejected");
                          }}
                          className="rounded-xl border border-[#262626] px-3.5 py-1.5 text-xs font-medium text-[#A0A0A0] hover:border-red-500/50 hover:text-red-300"
                        >
                          Decline
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            ensureCandidate();
                            respondToInvitation(inv.id, "Accepted");
                          }}
                          className="rounded-xl bg-[#F5C431] px-4 py-1.5 text-xs font-semibold text-[#080808] hover:bg-[#e5b525]"
                        >
                          Accept &amp; Unlock Chat
                        </button>
                      </div>
                    ) : (
                      <Link
                        href="/matches"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#F5C431] hover:underline"
                      >
                        Go to Matches &amp; Chat <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Upcoming Interviews */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Active Interviews</h2>
            <Link href="/interviews" className="text-xs text-[#F5C431] hover:underline">
              Schedule →
            </Link>
          </div>
          {myInterviews.length === 0 ? (
            <div className="fh-card p-6 text-xs text-[#A0A0A0]">
              No active interview rounds scheduled yet. Accept a match to begin scheduling.
            </div>
          ) : (
            myInterviews.map((int) => {
              const company = companies.find((c) => c.id === int.companyId);
              return (
                <div key={int.id} className="fh-card p-5 space-y-2">
                  <div className="text-sm font-bold text-white">{int.roundTitle}</div>
                  <div className="text-xs text-[#F5C431]">{company?.companyName}</div>
                  <div className="text-xs text-[#A0A0A0]">
                    {new Date(int.scheduledAt).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </div>
                  <a
                    href={int.meetingLink}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-block rounded-lg border border-[#262626] bg-[#080808] px-3 py-1.5 text-xs font-medium text-white hover:border-[#F5C431]"
                  >
                    Join Video Room →
                  </a>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
