"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  MapPin,
  Briefcase,
  IndianRupee,
  GraduationCap,
  Lock,
  FileText,
  ExternalLink,
  Flag,
  Send,
  ArrowLeft,
} from "lucide-react";
import { useFlipHire } from "@/lib/store";
import { calculateCandidateJobMatch, calculateProfileCompletion } from "@/lib/matching";

function CandidateProfileDetail() {
  const params = useParams<{ id: string }>();
  const {
    candidates,
    jobs,
    matches,
    myCompanyProfile,
    currentUser,
    recordProfileView,
    sendInvitation,
    submitReport,
  } = useFlipHire();

  const candidate = candidates.find((c) => c.id === params.id);
  const [selectedJobId, setSelectedJobId] = useState(jobs[0]?.id || "");
  const [pitch, setPitch] = useState("");
  const [offerLpa, setOfferLpa] = useState(candidate?.expectedSalaryMinLpa || 18);
  const [reportReason, setReportReason] = useState("");
  const [showReport, setShowReport] = useState(false);

  useEffect(() => {
    if (candidate && currentUser.role === "company") {
      recordProfileView(candidate.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [candidate?.id, currentUser.role]);

  if (!candidate) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-white">Candidate not found</h1>
        <Link href="/discover" className="mt-4 inline-block text-sm text-[#F5C431] hover:underline">
          ← Back to Discovery
        </Link>
      </div>
    );
  }

  const activeJob = jobs.find((j) => j.id === selectedJobId) || jobs[0];
  const matchBreakdown = activeJob ? calculateCandidateJobMatch(candidate, activeJob) : null;
  const completion = calculateProfileCompletion(candidate);

  const isMutuallyMatchedWithMe =
    currentUser.role === "admin" ||
    candidate.userId === currentUser.id ||
    (myCompanyProfile &&
      matches.some((m) => m.candidateId === candidate.id && m.companyId === myCompanyProfile.id));

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeJob) return;
    await sendInvitation(
      activeJob.id,
      candidate.id,
      pitch || `Hi ${candidate.fullName.split(" ")[0]}, we would love to invite you for ${activeJob.title}.`,
      offerLpa
    );
    setPitch("");
  };

  const handleReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportReason.trim()) return;
    submitReport(candidate.userId, candidate.fullName, reportReason.trim());
    setReportReason("");
    setShowReport(false);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/discover" className="inline-flex items-center gap-1.5 text-xs text-[#A0A0A0] hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to Candidate Discovery
        </Link>
        <button
          type="button"
          onClick={() => setShowReport(!showReport)}
          className="inline-flex items-center gap-1.5 text-xs text-[#A0A0A0] hover:text-red-400"
        >
          <Flag className="h-3.5 w-3.5" /> Report Profile
        </button>
      </div>

      {showReport && (
        <form onSubmit={handleReport} className="fh-card p-4 flex flex-col gap-3 sm:flex-row">
          <input
            required
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            placeholder="Describe inaccurate claims or policy concern..."
            className="flex-1 rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2 text-sm text-white focus:border-[#F5C431] focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-xl bg-red-500 px-4 py-2 text-xs font-semibold text-white hover:bg-red-600"
          >
            Submit Report to Admin
          </button>
        </form>
      )}

      <div className="fh-card p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">{candidate.fullName}</h1>
            <p className="mt-1 text-sm text-[#F5C431]">
              {candidate.preferredRoles.join(" • ")}
            </p>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#A0A0A0]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#F5C431]" /> {candidate.currentLocation} ({candidate.workModePreference})
              </span>
              <span className="inline-flex items-center gap-1">
                <Briefcase className="h-3.5 w-3.5 text-[#F5C431]" /> {candidate.yearsOfExperience} yrs • {candidate.employmentStatus}
              </span>
              <span className="inline-flex items-center gap-1 text-white font-semibold">
                <IndianRupee className="h-3.5 w-3.5 text-[#F5C431]" /> ₹{candidate.expectedSalaryMinLpa}–{candidate.expectedSalaryMaxLpa} LPA
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-[#262626] bg-[#080808] px-4 py-3 text-center">
            <div className="text-xl font-bold text-[#F5C431]">{completion}%</div>
            <div className="text-[11px] text-[#A0A0A0]">Profile Complete</div>
          </div>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-[#A0A0A0]">{candidate.shortIntro}</p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#262626] bg-[#080808] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
              <GraduationCap className="h-4 w-4" /> Education
            </div>
            <p className="mt-2 text-sm font-medium text-white">{candidate.highestQualification}</p>
            <p className="text-xs text-[#A0A0A0]">
              {candidate.collegeUniversity} • Class of {candidate.graduationYear}
            </p>
          </div>

          <div className="rounded-xl border border-[#262626] bg-[#080808] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
              <FileText className="h-4 w-4" /> Resume &amp; Contact Privacy
            </div>
            {isMutuallyMatchedWithMe ? (
              <div className="mt-2 space-y-1 text-xs">
                <p className="text-emerald-300 font-medium">
                  Unlocked via mutual match: {candidate.resumeFileName || "Resume_Verified.pdf"}
                </p>
                <p className="text-[#A0A0A0]">
                  {candidate.email} • {candidate.phoneNumber}
                </p>
              </div>
            ) : (
              <div className="mt-2 flex items-start gap-2 text-xs text-[#A0A0A0]">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F5C431]" />
                <span>
                  Direct contact info &amp; full PDF resume unlock automatically once {candidate.fullName.split(" ")[0]} accepts your reverse invitation.
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#A0A0A0]">Verified Skills</h2>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {candidate.skills.map((s) => (
              <span
                key={s}
                className="rounded-lg border border-[#262626] bg-[#080808] px-3 py-1 text-xs font-medium text-white"
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-4 text-xs">
          {candidate.portfolioUrl && (
            <a
              href={candidate.portfolioUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[#F5C431] hover:underline"
            >
              Portfolio / GitHub <ExternalLink className="h-3 w-3" />
            </a>
          )}
          {candidate.linkedinUrl && (
            <a
              href={candidate.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[#F5C431] hover:underline"
            >
              LinkedIn Profile <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>

      {/* Deterministic Compatibility & Quick Invite */}
      {activeJob && matchBreakdown && (
        <div className="fh-card p-6 grid gap-6 md:grid-cols-2">
          <div>
            <h2 className="text-base font-semibold text-white">Deterministic Job Match Breakdown</h2>
            <select
              value={activeJob.id}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="mt-2 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            >
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title} (₹{j.salaryMinLpa}–{j.salaryMaxLpa} LPA)
                </option>
              ))}
            </select>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-4xl font-bold text-[#F5C431]">{matchBreakdown.score}%</span>
              <span className="text-xs text-[#A0A0A0]">
                Skill overlap: {matchBreakdown.skillMatchPercent}%
              </span>
            </div>

            <ul className="mt-3 space-y-1.5 text-xs text-[#A0A0A0]">
              {matchBreakdown.reasons.map((r) => (
                <li key={r}>• {r}</li>
              ))}
            </ul>
          </div>

          <form onSubmit={handleInvite} className="space-y-3 border-t border-[#262626] pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
            <h3 className="text-sm font-semibold text-white">Send Direct Invitation</h3>
            <div>
              <label className="text-xs text-[#A0A0A0]">Offer Package (₹ LPA)</label>
              <input
                type="number"
                value={offerLpa}
                onChange={(e) => setOfferLpa(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-[#A0A0A0]">Pitch Note</label>
              <textarea
                rows={3}
                value={pitch}
                onChange={(e) => setPitch(e.target.value)}
                placeholder={`Why ${candidate.fullName.split(" ")[0]} should join your team...`}
                className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5C431] px-4 py-2.5 text-sm font-semibold text-[#080808] hover:bg-[#e5b525]"
            >
              <Send className="h-4 w-4" /> Send Reverse Invitation
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default function CandidateProfilePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-[#A0A0A0]">Loading candidate profile...</div>}>
      <CandidateProfileDetail />
    </Suspense>
  );
}
