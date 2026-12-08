"use client";

import React, { useState } from "react";
import { Calendar, Video, Plus, CheckCircle2, XCircle, Clock } from "lucide-react";
import { useFlipHire } from "@/lib/store";
import { Interview } from "@/types";

export default function InterviewsPage() {
  const {
    interviews,
    matches,
    jobs,
    companies,
    candidates,
    currentUser,
    myCandidateProfile,
    myCompanyProfile,
    scheduleInterview,
    updateInterviewStatus,
  } = useFlipHire();

  const [matchId, setMatchId] = useState(matches[0]?.id || "");
  const [roundTitle, setRoundTitle] = useState("Technical Architecture & System Design");
  const [scheduledAt, setScheduledAt] = useState("2026-12-12T15:00");
  const [meetingLink, setMeetingLink] = useState("https://meet.google.com/flp-tech-round");
  const [notes, setNotes] = useState("");

  const scopedInterviews = interviews.filter((int) => {
    if (currentUser.role === "candidate" && myCandidateProfile) {
      return int.candidateId === myCandidateProfile.id;
    }
    if (currentUser.role === "company" && myCompanyProfile) {
      return int.companyId === myCompanyProfile.id;
    }
    return true;
  });

  const availableMatches = matches.filter((m) =>
    currentUser.role === "company" && myCompanyProfile ? m.companyId === myCompanyProfile.id : true
  );

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchId) return;
    scheduleInterview({
      matchId,
      roundTitle,
      scheduledAt: new Date(scheduledAt).toISOString(),
      meetingLink,
      notes,
    });
    setNotes("");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
          <Calendar className="h-3.5 w-3.5" /> Interview Scheduling &amp; Rounds
        </span>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Interview Management</h1>
        <p className="mt-1 text-sm text-[#A0A0A0]">
          Coordinate technical screens, founder chats, and offer calls for mutually matched roles.
        </p>
      </div>

      {/* Schedule Form */}
      <form onSubmit={handleSchedule} className="fh-card p-6 grid gap-4 sm:grid-cols-2">
        <h2 className="sm:col-span-2 flex items-center gap-2 text-base font-semibold text-white">
          <Plus className="h-4 w-4 text-[#F5C431]" /> Schedule New Interview Round
        </h2>

        <div>
          <label className="text-xs text-[#A0A0A0]">Mutual Match</label>
          <select
            value={matchId}
            onChange={(e) => setMatchId(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
          >
            {availableMatches.map((m) => {
              const job = jobs.find((j) => j.id === m.jobId);
              const cand = candidates.find((c) => c.id === m.candidateId);
              const comp = companies.find((c) => c.id === m.companyId);
              return (
                <option key={m.id} value={m.id}>
                  {cand?.fullName} ↔ {comp?.companyName} ({job?.title})
                </option>
              );
            })}
          </select>
        </div>

        <div>
          <label className="text-xs text-[#A0A0A0]">Round Title</label>
          <input
            required
            value={roundTitle}
            onChange={(e) => setRoundTitle(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
          />
        </div>

        <div>
          <label className="text-xs text-[#A0A0A0]">Date &amp; Time (IST)</label>
          <input
            type="datetime-local"
            required
            value={scheduledAt}
            onChange={(e) => setScheduledAt(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
          />
        </div>

        <div>
          <label className="text-xs text-[#A0A0A0]">Video Meeting Link</label>
          <input
            required
            value={meetingLink}
            onChange={(e) => setMeetingLink(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="text-xs text-[#A0A0A0]">Preparation Notes (optional)</label>
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Agenda, interviewer panel names, or live coding focus..."
            className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2 flex justify-end">
          <button
            type="submit"
            disabled={availableMatches.length === 0}
            className="rounded-xl bg-[#F5C431] px-5 py-2.5 text-sm font-semibold text-[#080808] hover:bg-[#e5b525] disabled:opacity-50"
          >
            Confirm &amp; Notify Candidate
          </button>
        </div>
      </form>

      {/* Scheduled List */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white">Upcoming &amp; Past Interviews</h2>
        {scopedInterviews.map((int) => {
          const job = jobs.find((j) => j.id === int.jobId);
          const company = companies.find((c) => c.id === int.companyId);
          const candidate = candidates.find((c) => c.id === int.candidateId);

          return (
            <div key={int.id} className="fh-card p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-white">{int.roundTitle}</h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      int.status === "Scheduled"
                        ? "bg-[#F5C431]/15 text-[#F5C431]"
                        : int.status === "Completed"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-red-500/15 text-red-300"
                    }`}
                  >
                    {int.status}
                  </span>
                </div>
                <p className="text-xs text-[#A0A0A0]">
                  {candidate?.fullName} ↔ {company?.companyName} • {job?.title}
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#A0A0A0]">
                  <span className="inline-flex items-center gap-1 text-white">
                    <Clock className="h-3.5 w-3.5 text-[#F5C431]" />
                    {new Date(int.scheduledAt).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </span>
                  <a
                    href={int.meetingLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#F5C431] hover:underline"
                  >
                    <Video className="h-3.5 w-3.5" /> Join Video Link
                  </a>
                </div>
                {int.notes && <p className="text-xs text-[#777] pt-1">Notes: {int.notes}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(["Scheduled", "Completed", "Rescheduled", "Cancelled"] as Interview["status"][]).map(
                  (st) =>
                    int.status !== st && (
                      <button
                        key={st}
                        type="button"
                        onClick={() => updateInterviewStatus(int.id, st)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#262626] px-3 py-1.5 text-xs text-[#A0A0A0] hover:border-[#F5C431] hover:text-white"
                      >
                        {st === "Completed" && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                        {st === "Cancelled" && <XCircle className="h-3.5 w-3.5 text-red-400" />}
                        Mark {st}
                      </button>
                    )
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
