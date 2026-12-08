"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  Briefcase,
  IndianRupee,
  Send,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  X,
} from "lucide-react";
import { useFlipHire } from "@/lib/store";
import { calculateCandidateJobMatch } from "@/lib/matching";
import { CandidateProfile } from "@/types";

export default function DiscoverCandidatesPage() {
  const {
    candidates,
    jobs,
    companies,
    myCompanyProfile,
    invitations,
    sendInvitation,
    currentUser,
    switchRole,
  } = useFlipHire();

  const companyJobs = useMemo(() => {
    const mine = myCompanyProfile
      ? jobs.filter((j) => j.companyId === myCompanyProfile.id && j.status === "active")
      : jobs.filter((j) => j.status === "active");
    return mine.length > 0 ? mine : jobs;
  }, [jobs, myCompanyProfile]);

  const [selectedJobId, setSelectedJobId] = useState<string>(companyJobs[0]?.id || "");
  const [skillFilter, setSkillFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("All");
  const [workModeFilter, setWorkModeFilter] = useState("All");
  const [maxSalaryFilter, setMaxSalaryFilter] = useState(60);
  const [minMatchFilter, setMinMatchFilter] = useState(0);

  const [inviteTarget, setInviteTarget] = useState<{
    candidate: CandidateProfile;
    score: number;
  } | null>(null);
  const [pitchMessage, setPitchMessage] = useState("");
  const [offeredSalaryLpa, setOfferedSalaryLpa] = useState(20);
  const [sending, setSending] = useState(false);

  const activeJob = companyJobs.find((j) => j.id === selectedJobId) || companyJobs[0];
  const activeCompany =
    myCompanyProfile || companies.find((c) => c.id === activeJob?.companyId) || companies[0];

  const rankedCandidates = useMemo(() => {
    return candidates
      .filter((c) => c.profileVisible && c.isAvailable)
      .map((candidate) => {
        const match = activeJob
          ? calculateCandidateJobMatch(candidate, activeJob)
          : { score: 0, skillMatchPercent: 0, matchedSkills: [], missingSkills: [], reasons: [] };
        return { candidate, match };
      })
      .filter(({ candidate, match }) => {
        if (skillFilter.trim()) {
          const q = skillFilter.trim().toLowerCase();
          const hasSkill =
            candidate.skills.some((s) => s.toLowerCase().includes(q)) ||
            candidate.fullName.toLowerCase().includes(q) ||
            candidate.preferredRoles.some((r) => r.toLowerCase().includes(q));
          if (!hasSkill) return false;
        }
        if (
          locationFilter !== "All" &&
          !candidate.currentLocation.toLowerCase().includes(locationFilter.toLowerCase()) &&
          !candidate.preferredWorkLocation.toLowerCase().includes(locationFilter.toLowerCase())
        ) {
          return false;
        }
        if (
          workModeFilter !== "All" &&
          candidate.workModePreference !== workModeFilter &&
          candidate.workModePreference !== "Flexible"
        ) {
          return false;
        }
        if (candidate.expectedSalaryMinLpa > maxSalaryFilter) return false;
        if (match.score < minMatchFilter) return false;
        return true;
      })
      .sort((a, b) => b.match.score - a.match.score);
  }, [candidates, activeJob, skillFilter, locationFilter, workModeFilter, maxSalaryFilter, minMatchFilter]);

  const openInviteModal = (candidate: CandidateProfile, score: number) => {
    if (currentUser.role !== "company") {
      switchRole("company");
    }
    setInviteTarget({ candidate, score });
    setOfferedSalaryLpa(
      activeJob ? Math.round((activeJob.salaryMinLpa + activeJob.salaryMaxLpa) / 2) : candidate.expectedSalaryMinLpa
    );
    setPitchMessage(
      `Hi ${candidate.fullName.split(" ")[0]}, your experience with ${candidate.skills
        .slice(0, 3)
        .join(", ")} is a strong match for our ${activeJob?.title || "Engineering"} role at ${
        activeCompany?.companyName || "our team"
      }.`
    );
  };

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteTarget || !activeJob) return;
    setSending(true);
    const res = await sendInvitation(activeJob.id, inviteTarget.candidate.id, pitchMessage, offeredSalaryLpa);
    setSending(false);
    if (res.ok) {
      setInviteTarget(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
            <Sparkles className="h-3.5 w-3.5" /> Reverse Talent Discovery
          </span>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
            Discover Ranked Candidates &amp; Send Invitations
          </h1>
          <p className="mt-1 text-sm text-[#A0A0A0]">
            Compatibility scores are computed deterministically against your active job role, skills, INR LPA budget, and work mode.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-[#A0A0A0]">
              Benchmark Against Job
            </label>
            <select
              value={activeJob?.id || ""}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="mt-1 rounded-xl border border-[#262626] bg-[#151515] px-3.5 py-2 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            >
              {companyJobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title} (₹{j.salaryMinLpa}–{j.salaryMaxLpa} LPA)
                </option>
              ))}
            </select>
          </div>
          <Link
            href="/jobs"
            className="mt-4 rounded-xl border border-[#262626] bg-[#151515] px-4 py-2 text-sm font-medium text-white hover:border-[#F5C431]/60"
          >
            Manage Jobs
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 fh-card p-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2 relative">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#A0A0A0]" />
          <input
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            placeholder="Search skills, name, or preferred role..."
            className="w-full rounded-xl border border-[#262626] bg-[#080808] pl-10 pr-3.5 py-2.5 text-sm text-white placeholder-[#666] focus:border-[#F5C431] focus:outline-none"
          />
        </div>

        <select
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
        >
          <option value="All">All Cities</option>
          <option value="Bengaluru">Bengaluru</option>
          <option value="Mumbai">Mumbai</option>
          <option value="Hyderabad">Hyderabad</option>
          <option value="Pune">Pune</option>
          <option value="Gurugram">Gurugram</option>
          <option value="Remote">Remote</option>
        </select>

        <select
          value={workModeFilter}
          onChange={(e) => setWorkModeFilter(e.target.value)}
          className="rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
        >
          <option value="All">Any Work Mode</option>
          <option value="Remote">Remote</option>
          <option value="Hybrid">Hybrid</option>
          <option value="On-site">On-site</option>
        </select>

        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2">
          <div className="text-xs text-[#A0A0A0]">
            Min Match: <span className="font-semibold text-[#F5C431]">{minMatchFilter}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={90}
            step={10}
            value={minMatchFilter}
            onChange={(e) => setMinMatchFilter(Number(e.target.value))}
            className="w-24 accent-[#F5C431]"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#262626] pt-3 text-xs text-[#A0A0A0]">
          <span>
            Showing <strong className="text-white">{rankedCandidates.length}</strong> discoverable candidates
          </span>
          <div className="flex items-center gap-3">
            <span>Max Expected Salary: ₹{maxSalaryFilter} LPA</span>
            <input
              type="range"
              min={6}
              max={60}
              step={2}
              value={maxSalaryFilter}
              onChange={(e) => setMaxSalaryFilter(Number(e.target.value))}
              className="w-32 accent-[#F5C431]"
            />
          </div>
        </div>
      </div>

      {/* Candidate Cards */}
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {rankedCandidates.map(({ candidate, match }) => {
          const alreadyInvited = invitations.find(
            (inv) => inv.jobId === activeJob?.id && inv.candidateId === candidate.id
          );

          return (
            <div key={candidate.id} className="fh-card p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/candidates/${candidate.id}`}
                      className="text-lg font-bold text-white hover:text-[#F5C431] transition"
                    >
                      {candidate.fullName}
                    </Link>
                    <p className="text-xs text-[#A0A0A0] mt-0.5">
                      {candidate.preferredRoles[0]} • {candidate.employmentStatus}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#F5C431]/40 bg-[#F5C431]/10 px-3 py-1.5 text-right shrink-0">
                    <div className="text-base font-bold text-[#F5C431]">{match.score}%</div>
                    <div className="text-[10px] uppercase tracking-wider text-[#A0A0A0]">Match</div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-3 text-xs text-[#A0A0A0]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#F5C431]" />
                    {candidate.currentLocation} ({candidate.workModePreference})
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Briefcase className="h-3.5 w-3.5 text-[#F5C431]" />
                    {candidate.yearsOfExperience} yrs exp
                  </span>
                  <span className="inline-flex items-center gap-1 text-white font-medium">
                    <IndianRupee className="h-3.5 w-3.5 text-[#F5C431]" />
                    {candidate.expectedSalaryMinLpa}–{candidate.expectedSalaryMaxLpa} LPA
                  </span>
                </div>

                <p className="mt-3 text-sm text-[#A0A0A0] line-clamp-2">{candidate.shortIntro}</p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {candidate.skills.map((skill) => {
                    const matched = match.matchedSkills.some(
                      (ms) => ms.toLowerCase() === skill.toLowerCase()
                    );
                    return (
                      <span
                        key={skill}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                          matched
                            ? "border border-[#F5C431]/40 bg-[#F5C431]/10 text-[#F5C431]"
                            : "border border-[#262626] bg-[#080808] text-[#A0A0A0]"
                        }`}
                      >
                        {skill}
                      </span>
                    );
                  })}
                </div>

                {match.reasons.length > 0 && (
                  <div className="mt-3 rounded-xl border border-[#262626] bg-[#080808] px-3 py-2 text-xs text-[#A0A0A0]">
                    <span className="font-semibold text-white">Why it matches: </span>
                    {match.reasons.slice(0, 2).join(" • ")}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-[#262626] pt-4">
                <Link
                  href={`/candidates/${candidate.id}`}
                  className="text-xs font-medium text-[#A0A0A0] hover:text-white"
                >
                  View Full Profile →
                </Link>

                {alreadyInvited ? (
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Invited ({alreadyInvited.status})
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => openInviteModal(candidate, match.score)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5C431] px-4 py-2 text-xs font-semibold text-[#080808] transition hover:bg-[#e5b525]"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send Reverse Invitation
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Invite Modal */}
      {inviteTarget && activeJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="fh-card w-full max-w-lg p-6">
            <div className="flex items-start justify-between">
              <div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#F5C431]">
                  <ShieldCheck className="h-3.5 w-3.5" /> Reverse Invitation Pitch
                </span>
                <h2 className="mt-1 text-xl font-bold text-white">
                  Invite {inviteTarget.candidate.fullName}
                </h2>
                <p className="text-xs text-[#A0A0A0]">
                  Role: {activeJob.title} • Computed Match: {inviteTarget.score}%
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInviteTarget(null)}
                className="rounded-lg p-1 text-[#A0A0A0] hover:bg-[#262626] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSendInvite} className="mt-5 space-y-4">
              <div>
                <label className="text-xs text-[#A0A0A0]">Offered Compensation (₹ LPA)</label>
                <input
                  type="number"
                  min={1}
                  max={250}
                  required
                  value={offeredSalaryLpa}
                  onChange={(e) => setOfferedSalaryLpa(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-[#A0A0A0]">Personalized Pitch Message</label>
                <textarea
                  rows={4}
                  required
                  value={pitchMessage}
                  onChange={(e) => setPitchMessage(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setInviteTarget(null)}
                  className="rounded-xl border border-[#262626] px-4 py-2 text-sm text-[#A0A0A0] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#F5C431] px-5 py-2 text-sm font-semibold text-[#080808] hover:bg-[#e5b525] disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  {sending ? "Sending..." : "Send Invitation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
