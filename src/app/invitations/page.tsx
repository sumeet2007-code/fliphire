"use client";

import React, { useState } from "react";
import Link from "next/link";
import { IndianRupee, CheckCircle2, XCircle, ArrowRight } from "lucide-react";
import { useFlipHire } from "@/lib/store";
import { InvitationStatus } from "@/types";

const STATUS_FILTERS: Array<"All" | InvitationStatus> = [
  "All",
  "Pending",
  "Accepted",
  "Rejected",
  "Interview Scheduled",
  "Hired",
  "Closed",
];

export default function InvitationsPage() {
  const {
    invitations,
    candidates,
    companies,
    jobs,
    currentUser,
    myCandidateProfile,
    myCompanyProfile,
    respondToInvitation,
    updateHiringStatus,
  } = useFlipHire();

  const [statusFilter, setStatusFilter] = useState<"All" | InvitationStatus>("All");

  const scopedInvitations = invitations.filter((inv) => {
    if (currentUser.role === "candidate" && myCandidateProfile) {
      return inv.candidateId === myCandidateProfile.id;
    }
    if (currentUser.role === "company" && myCompanyProfile) {
      return inv.companyId === myCompanyProfile.id;
    }
    return true;
  });

  const filtered = scopedInvitations.filter(
    (inv) => statusFilter === "All" || inv.status === statusFilter
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
            Reverse Recruitment Pipeline
          </span>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Job Invitations</h1>
          <p className="mt-1 text-sm text-[#A0A0A0]">
            Track every direct role pitch, offered INR LPA package, and hiring outcome.
          </p>
        </div>
        {currentUser.role === "company" && (
          <Link
            href="/discover"
            className="rounded-xl bg-[#F5C431] px-4 py-2 text-xs font-semibold text-[#080808] hover:bg-[#e5b525]"
          >
            + Send New Invitation
          </Link>
        )}
      </div>

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              statusFilter === status
                ? "bg-[#F5C431] text-[#080808] font-semibold"
                : "border border-[#262626] bg-[#151515] text-[#A0A0A0] hover:text-white"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="fh-card p-10 text-center text-sm text-[#A0A0A0]">
            No invitations match the selected filter.
          </div>
        ) : (
          filtered.map((inv) => {
            const candidate = candidates.find((c) => c.id === inv.candidateId);
            const company = companies.find((c) => c.id === inv.companyId);
            const job = jobs.find((j) => j.id === inv.jobId);

            return (
              <div key={inv.id} className="fh-card p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-white">{job?.title}</h2>
                      <span className="rounded-full bg-[#F5C431]/15 px-2.5 py-0.5 text-xs font-semibold text-[#F5C431]">
                        {inv.matchScore}% Match
                      </span>
                      <span className="rounded-full border border-[#262626] bg-[#080808] px-2.5 py-0.5 text-xs text-white">
                        {inv.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#A0A0A0]">
                      Company:{" "}
                      <Link href={`/companies/${inv.companyId}`} className="text-white hover:text-[#F5C431]">
                        {company?.companyName}
                      </Link>{" "}
                      • Candidate:{" "}
                      <Link href={`/candidates/${inv.candidateId}`} className="text-white hover:text-[#F5C431]">
                        {candidate?.fullName}
                      </Link>
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-1 rounded-xl border border-[#F5C431]/30 bg-[#F5C431]/10 px-3.5 py-2 text-sm font-bold text-[#F5C431]">
                    <IndianRupee className="h-4 w-4" /> ₹{inv.offeredSalaryLpa} LPA
                  </div>
                </div>

                <p className="text-sm text-[#A0A0A0]">{inv.pitchMessage}</p>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#262626] pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {inv.matchReasons.map((reason) => (
                      <span
                        key={reason}
                        className="rounded-md border border-[#262626] bg-[#080808] px-2.5 py-1 text-[11px] text-[#A0A0A0]"
                      >
                        {reason}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {currentUser.role === "candidate" && inv.status === "Pending" && (
                      <>
                        <button
                          type="button"
                          onClick={() => respondToInvitation(inv.id, "Rejected")}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#262626] px-3.5 py-2 text-xs text-red-300 hover:border-red-400"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </button>
                        <button
                          type="button"
                          onClick={() => respondToInvitation(inv.id, "Accepted")}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#F5C431] px-4 py-2 text-xs font-semibold text-[#080808] hover:bg-[#e5b525]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Accept &amp; Match
                        </button>
                      </>
                    )}

                    {currentUser.role === "company" && inv.status !== "Pending" && inv.status !== "Rejected" && (
                      <select
                        value={inv.status}
                        onChange={(e) => updateHiringStatus(inv.id, e.target.value as InvitationStatus)}
                        className="rounded-xl border border-[#262626] bg-[#080808] px-3 py-1.5 text-xs text-white focus:border-[#F5C431] focus:outline-none"
                      >
                        <option value="Accepted">Accepted</option>
                        <option value="Interview Scheduled">Interview Scheduled</option>
                        <option value="Hired">Hired</option>
                        <option value="Closed">Closed</option>
                      </select>
                    )}

                    {["Accepted", "Interview Scheduled", "Hired"].includes(inv.status) && (
                      <Link
                        href="/messages"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#F5C431] hover:underline"
                      >
                        Open Direct Chat <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
