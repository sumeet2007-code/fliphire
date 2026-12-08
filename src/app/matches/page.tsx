"use client";

import React from "react";
import Link from "next/link";
import { Handshake, MessageSquare, Calendar, Building2, UserCheck, IndianRupee } from "lucide-react";
import { useFlipHire } from "@/lib/store";

export default function MatchesPage() {
  const {
    matches,
    invitations,
    jobs,
    companies,
    candidates,
    currentUser,
    myCandidateProfile,
    myCompanyProfile,
  } = useFlipHire();

  const scopedMatches = matches.filter((m) => {
    if (currentUser.role === "candidate" && myCandidateProfile) {
      return m.candidateId === myCandidateProfile.id;
    }
    if (currentUser.role === "company" && myCompanyProfile) {
      return m.companyId === myCompanyProfile.id;
    }
    return true;
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
          <Handshake className="h-3.5 w-3.5" /> Mutual Matches
        </span>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Accepted Hiring Matches</h1>
        <p className="mt-1 text-sm text-[#A0A0A0]">
          Once a candidate accepts a reverse invitation, private resumes, direct messaging, and interview scheduling unlock.
        </p>
      </div>

      {scopedMatches.length === 0 ? (
        <div className="fh-card p-10 text-center text-sm text-[#A0A0A0]">
          No mutual matches yet. Check your <Link href="/invitations" className="text-[#F5C431] hover:underline">Invitations</Link>.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {scopedMatches.map((match) => {
            const inv = invitations.find((i) => i.id === match.invitationId);
            const job = jobs.find((j) => j.id === match.jobId);
            const company = companies.find((c) => c.id === match.companyId);
            const candidate = candidates.find((c) => c.id === match.candidateId);

            return (
              <div key={match.id} className="fh-card p-6 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-emerald-300">
                        {match.hiringStage}
                      </span>
                      <h2 className="mt-2 text-lg font-bold text-white">{job?.title}</h2>
                    </div>
                    {inv && (
                      <span className="inline-flex items-center gap-1 rounded-xl border border-[#F5C431]/30 bg-[#F5C431]/10 px-3 py-1 text-xs font-bold text-[#F5C431]">
                        <IndianRupee className="h-3.5 w-3.5" /> ₹{inv.offeredSalaryLpa} LPA
                      </span>
                    )}
                  </div>

                  <div className="mt-4 space-y-2 text-xs text-[#A0A0A0]">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-3.5 w-3.5 text-[#F5C431]" />
                      <Link href={`/companies/${match.companyId}`} className="text-white hover:text-[#F5C431]">
                        {company?.companyName}
                      </Link>
                      <span>• {company?.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <UserCheck className="h-3.5 w-3.5 text-[#F5C431]" />
                      <Link href={`/candidates/${match.candidateId}`} className="text-white hover:text-[#F5C431]">
                        {candidate?.fullName}
                      </Link>
                      <span>• {candidate?.yearsOfExperience} yrs exp</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5 border-t border-[#262626] pt-4">
                  <Link
                    href="/messages"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#F5C431] px-4 py-2 text-xs font-semibold text-[#080808] hover:bg-[#e5b525]"
                  >
                    <MessageSquare className="h-3.5 w-3.5" /> Direct Message
                  </Link>
                  <Link
                    href="/interviews"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#262626] bg-[#080808] px-4 py-2 text-xs font-semibold text-white hover:border-[#F5C431]"
                  >
                    <Calendar className="h-3.5 w-3.5 text-[#F5C431]" /> Schedule Interview
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
