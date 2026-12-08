"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, Briefcase, MapPin, IndianRupee, PauseCircle, PlayCircle, XCircle } from "lucide-react";
import { useFlipHire } from "@/lib/store";
import { WorkMode } from "@/types";

export default function JobsManagementPage() {
  const { jobs, myCompanyProfile, companies, createJob, updateJobStatus, currentUser, switchRole } = useFlipHire();
  const [showCreate, setShowCreate] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [skillsInput, setSkillsInput] = useState("React, TypeScript, Node.js, SQL");
  const [minExp, setMinExp] = useState(2);
  const [maxExp, setMaxExp] = useState(5);
  const [educationRequirement, setEducationRequirement] = useState("B.Tech / B.E. or equivalent");
  const [salaryMinLpa, setSalaryMinLpa] = useState(16);
  const [salaryMaxLpa, setSalaryMaxLpa] = useState(24);
  const [location, setLocation] = useState("Bengaluru");
  const [workMode, setWorkMode] = useState<WorkMode>("Hybrid");

  const visibleJobs = myCompanyProfile
    ? jobs.filter((j) => j.companyId === myCompanyProfile.id)
    : jobs;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser.role !== "company") switchRole("company");
    createJob({
      title,
      description,
      requiredSkills: skillsInput.split(",").map((s) => s.trim()).filter(Boolean),
      minExperienceYears: minExp,
      maxExperienceYears: maxExp,
      educationRequirement,
      salaryMinLpa,
      salaryMaxLpa,
      location,
      workMode,
    });
    setTitle("");
    setDescription("");
    setShowCreate(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
            Job Openings &amp; Role Specs
          </span>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Manage Active Roles</h1>
          <p className="mt-1 text-sm text-[#A0A0A0]">
            Every job powers deterministic candidate scoring in Reverse Discovery.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate(!showCreate)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#F5C431] px-4 py-2.5 text-sm font-semibold text-[#080808] hover:bg-[#e5b525]"
        >
          <Plus className="h-4 w-4" />
          {showCreate ? "Close Form" : "Post New Role"}
        </button>
      </div>

      {showCreate && (
        <form onSubmit={handleCreate} className="mt-6 fh-card p-6 grid gap-4 sm:grid-cols-2">
          <h2 className="sm:col-span-2 text-base font-semibold text-white">Create New Role Specification</h2>
          <div>
            <label className="text-xs text-[#A0A0A0]">Role Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Senior Backend Engineer (Go / Postgres)"
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-[#A0A0A0]">Required Skills (comma-separated)</label>
            <input
              required
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-[#A0A0A0]">Min Salary (₹ LPA)</label>
            <input
              type="number"
              min={1}
              value={salaryMinLpa}
              onChange={(e) => setSalaryMinLpa(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-[#A0A0A0]">Max Salary (₹ LPA)</label>
            <input
              type="number"
              min={1}
              value={salaryMaxLpa}
              onChange={(e) => setSalaryMaxLpa(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[#A0A0A0]">Min YOE</label>
              <input
                type="number"
                min={0}
                value={minExp}
                onChange={(e) => setMinExp(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-[#A0A0A0]">Max YOE</label>
              <input
                type="number"
                min={0}
                value={maxExp}
                onChange={(e) => setMaxExp(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[#A0A0A0]">City</label>
              <input
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-[#A0A0A0]">Work Mode</label>
              <select
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value as WorkMode)}
                className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              >
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs text-[#A0A0A0]">Education Requirement</label>
            <input
              value={educationRequirement}
              onChange={(e) => setEducationRequirement(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs text-[#A0A0A0]">Role Description</label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              className="rounded-xl bg-[#F5C431] px-6 py-2.5 text-sm font-semibold text-[#080808] hover:bg-[#e5b525]"
            >
              Publish Role &amp; Start Matching
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 space-y-4">
        {visibleJobs.map((job) => {
          const company = companies.find((c) => c.id === job.companyId);
          return (
            <div key={job.id} className="fh-card p-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-lg font-bold text-white">{job.title}</h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                      job.status === "active"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : job.status === "paused"
                        ? "bg-amber-500/15 text-amber-300"
                        : "bg-red-500/15 text-red-300"
                    }`}
                  >
                    {job.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#A0A0A0]">
                  {company?.companyName} • {job.educationRequirement}
                </p>
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#A0A0A0]">
                  <span className="inline-flex items-center gap-1 text-white">
                    <IndianRupee className="h-3.5 w-3.5 text-[#F5C431]" />₹{job.salaryMinLpa}–{job.salaryMaxLpa} LPA
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Briefcase className="h-3.5 w-3.5 text-[#F5C431]" />
                    {job.minExperienceYears}–{job.maxExperienceYears} yrs
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#F5C431]" />
                    {job.location} ({job.workMode})
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {job.requiredSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-[#262626] bg-[#080808] px-2.5 py-1 text-xs text-[#A0A0A0]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  href="/discover"
                  className="rounded-xl bg-[#F5C431] px-3.5 py-2 text-xs font-semibold text-[#080808] hover:bg-[#e5b525]"
                >
                  Find Matches
                </Link>
                {job.status !== "active" && (
                  <button
                    type="button"
                    onClick={() => updateJobStatus(job.id, "active")}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#262626] px-3 py-2 text-xs text-emerald-300 hover:border-emerald-400"
                  >
                    <PlayCircle className="h-3.5 w-3.5" /> Activate
                  </button>
                )}
                {job.status === "active" && (
                  <button
                    type="button"
                    onClick={() => updateJobStatus(job.id, "paused")}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#262626] px-3 py-2 text-xs text-amber-300 hover:border-amber-400"
                  >
                    <PauseCircle className="h-3.5 w-3.5" /> Pause
                  </button>
                )}
                {job.status !== "closed" && (
                  <button
                    type="button"
                    onClick={() => updateJobStatus(job.id, "closed")}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#262626] px-3 py-2 text-xs text-red-300 hover:border-red-400"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Close
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
