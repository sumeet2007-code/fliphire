"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Upload, CheckCircle2, Sparkles, ArrowRight } from "lucide-react";
import { useFlipHire } from "@/lib/store";
import { calculateProfileCompletion } from "@/lib/matching";
import { CandidateWorkPref, EmploymentStatus } from "@/types";

export default function CandidateOnboardingPage() {
  const router = useRouter();
  const { myCandidateProfile, currentUser, saveCandidateProfile, switchRole } = useFlipHire();

  const initial = myCandidateProfile || {
    fullName: currentUser.fullName,
    email: currentUser.email,
    phoneNumber: "+91 98200 11223",
    avatarUrl: "",
    currentLocation: "Bengaluru",
    highestQualification: "B.Tech in Computer Science",
    collegeUniversity: "NIT Surathkal",
    graduationYear: 2021,
    skills: ["React", "TypeScript", "Node.js", "SQL"],
    yearsOfExperience: 3,
    employmentStatus: "Serving Notice" as EmploymentStatus,
    expectedSalaryMinLpa: 18,
    expectedSalaryMaxLpa: 22,
    preferredRoles: ["Full-Stack Engineer", "Frontend Engineer"],
    preferredWorkLocation: "Bengaluru / Remote",
    workModePreference: "Hybrid" as CandidateWorkPref,
    resumeFileName: "",
    portfolioUrl: "",
    linkedinUrl: "",
    shortIntro: "",
    isAvailable: true as boolean,
    profileVisible: true as boolean,
  };

  const [form, setForm] = useState(initial);
  const [skillInput, setSkillInput] = useState(initial.skills.join(", "));
  const [roleInput, setRoleInput] = useState(initial.preferredRoles.join(", "));

  const parsedCandidate = useMemo(
    () => ({
      ...form,
      skills: skillInput.split(",").map((s) => s.trim()).filter(Boolean),
      preferredRoles: roleInput.split(",").map((s) => s.trim()).filter(Boolean),
    }),
    [form, skillInput, roleInput]
  );

  const completion = calculateProfileCompletion(parsedCandidate);

  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setForm((prev) => ({ ...prev, resumeFileName: file.name }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser.role !== "candidate") switchRole("candidate");
    saveCandidateProfile(parsedCandidate);
    router.push("/dashboard/candidate");
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
            <Sparkles className="h-3.5 w-3.5" /> Candidate Onboarding
          </span>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
            Build Your Discoverable Talent Profile
          </h1>
        </div>
        <div className="fh-card px-4 py-3 min-w-[200px]">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#A0A0A0]">Profile Completion</span>
            <span className="font-bold text-[#F5C431]">{completion}%</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#262626]">
            <div
              className="h-full rounded-full bg-[#F5C431] transition-all duration-300"
              style={{ width: `${completion}%` }}
            />
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <div className="fh-card p-6 grid gap-4 sm:grid-cols-2">
          <h2 className="sm:col-span-2 text-base font-semibold text-white">1. Personal &amp; Academic Background</h2>

          <div>
            <label className="text-xs text-[#A0A0A0]">Full Name</label>
            <input
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-[#A0A0A0]">Email Address</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-[#A0A0A0]">Phone Number (India)</label>
            <input
              required
              value={form.phoneNumber}
              onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-[#A0A0A0]">Current Location</label>
            <input
              required
              value={form.currentLocation}
              onChange={(e) => setForm({ ...form, currentLocation: e.target.value })}
              placeholder="e.g. Bengaluru"
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-[#A0A0A0]">Highest Qualification</label>
            <input
              required
              value={form.highestQualification}
              onChange={(e) => setForm({ ...form, highestQualification: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-[#A0A0A0]">College / University</label>
            <input
              required
              value={form.collegeUniversity}
              onChange={(e) => setForm({ ...form, collegeUniversity: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-[#A0A0A0]">Graduation Year</label>
            <input
              type="number"
              min={1995}
              max={2030}
              value={form.graduationYear}
              onChange={(e) => setForm({ ...form, graduationYear: Number(e.target.value) })}
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-[#A0A0A0]">Profile Photo URL (optional)</label>
            <input
              value={form.avatarUrl}
              onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })}
              placeholder="https://..."
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
        </div>

        <div className="fh-card p-6 grid gap-4 sm:grid-cols-2">
          <h2 className="sm:col-span-2 text-base font-semibold text-white">2. Skills, Experience &amp; Compensation (INR)</h2>

          <div className="sm:col-span-2">
            <label className="text-xs text-[#A0A0A0]">Skills &amp; Technologies (comma-separated)</label>
            <input
              required
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              placeholder="React, Node.js, TypeScript, SQL, AWS"
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs text-[#A0A0A0]">Years of Experience</label>
            <input
              type="number"
              min={0}
              max={40}
              value={form.yearsOfExperience}
              onChange={(e) => setForm({ ...form, yearsOfExperience: Number(e.target.value) })}
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[#A0A0A0]">Expected Min (₹ LPA)</label>
              <input
                type="number"
                min={1}
                max={200}
                value={form.expectedSalaryMinLpa}
                onChange={(e) => setForm({ ...form, expectedSalaryMinLpa: Number(e.target.value) })}
                className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-[#A0A0A0]">Expected Max (₹ LPA)</label>
              <input
                type="number"
                min={1}
                max={250}
                value={form.expectedSalaryMaxLpa}
                onChange={(e) => setForm({ ...form, expectedSalaryMaxLpa: Number(e.target.value) })}
                className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-[#A0A0A0]">Current Employment Status</label>
            <select
              value={form.employmentStatus}
              onChange={(e) => setForm({ ...form, employmentStatus: e.target.value as EmploymentStatus })}
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            >
              <option value="Actively Looking">Actively Looking</option>
              <option value="Open to Offers">Open to Offers</option>
              <option value="Serving Notice">Serving Notice</option>
              <option value="Employed - Passive">Employed - Passive</option>
              <option value="Immediate Joiner">Immediate Joiner</option>
            </select>
          </div>

          <div>
            <label className="text-xs text-[#A0A0A0]">Preferred Work Mode</label>
            <select
              value={form.workModePreference}
              onChange={(e) => setForm({ ...form, workModePreference: e.target.value as CandidateWorkPref })}
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            >
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
              <option value="Flexible">Flexible</option>
            </select>
          </div>

          <div>
            <label className="text-xs text-[#A0A0A0]">Preferred Job Roles (comma-separated)</label>
            <input
              value={roleInput}
              onChange={(e) => setRoleInput(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs text-[#A0A0A0]">Preferred Work Locations</label>
            <input
              value={form.preferredWorkLocation}
              onChange={(e) => setForm({ ...form, preferredWorkLocation: e.target.value })}
              placeholder="Bengaluru / Remote"
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
        </div>

        <div className="fh-card p-6 grid gap-4 sm:grid-cols-2">
          <h2 className="sm:col-span-2 text-base font-semibold text-white">3. Links, Resume &amp; Introduction</h2>

          <div>
            <label className="text-xs text-[#A0A0A0]">Portfolio / GitHub URL</label>
            <input
              value={form.portfolioUrl || ""}
              onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
              placeholder="https://github.com/username"
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs text-[#A0A0A0]">LinkedIn URL</label>
            <input
              value={form.linkedinUrl || ""}
              onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
              placeholder="https://linkedin.com/in/username"
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs text-[#A0A0A0]">Resume / CV (PDF)</label>
            <label className="mt-1 flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-[#363636] bg-[#080808] px-4 py-3 text-sm text-[#A0A0A0] hover:border-[#F5C431]">
              <span className="flex items-center gap-2">
                <Upload className="h-4 w-4 text-[#F5C431]" />
                {form.resumeFileName ? form.resumeFileName : "Upload PDF Resume (kept private until mutual match)"}
              </span>
              {form.resumeFileName && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
              <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleResumeUpload} />
            </label>
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs text-[#A0A0A0]">Short Professional Introduction</label>
            <textarea
              rows={3}
              value={form.shortIntro}
              onChange={(e) => setForm({ ...form, shortIntro: e.target.value })}
              placeholder="Highlight impactful systems you built, scale handled, and what roles excite you..."
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2 flex flex-wrap gap-6 pt-2">
            <label className="flex items-center gap-2 text-sm text-white cursor-pointer">
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                className="accent-[#F5C431]"
              />
              Open to receiving company invitations
            </label>
            <label className="flex items-center gap-2 text-sm text-white cursor-pointer">
              <input
                type="checkbox"
                checked={form.profileVisible}
                onChange={(e) => setForm({ ...form, profileVisible: e.target.checked })}
                className="accent-[#F5C431]"
              />
              Visible in Company Discovery search
            </label>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#F5C431] px-6 py-3 text-sm font-semibold text-[#080808] transition hover:bg-[#e5b525]"
          >
            Save Profile &amp; Open Candidate Dashboard
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
