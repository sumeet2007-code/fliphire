"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Settings, LogOut, ShieldCheck, Save } from "lucide-react";
import { useFlipHire } from "@/lib/store";

export default function SettingsPage() {
  const router = useRouter();
  const {
    currentUser,
    myCandidateProfile,
    myCompanyProfile,
    saveCandidateProfile,
    saveCompanyProfile,
    logout,
  } = useFlipHire();

  const [candSalaryMin, setCandSalaryMin] = useState(
    myCandidateProfile?.expectedSalaryMinLpa || 18
  );
  const [candSalaryMax, setCandSalaryMax] = useState(
    myCandidateProfile?.expectedSalaryMaxLpa || 22
  );
  const [candVisible, setCandVisible] = useState(
    myCandidateProfile?.profileVisible ?? true
  );
  const [candAvailable, setCandAvailable] = useState(
    myCandidateProfile?.isAvailable ?? true
  );

  const [companyDesc, setCompanyDesc] = useState(
    myCompanyProfile?.description || ""
  );

  const handleSaveCandidate = (e: React.FormEvent) => {
    e.preventDefault();
    saveCandidateProfile({
      expectedSalaryMinLpa: candSalaryMin,
      expectedSalaryMaxLpa: candSalaryMax,
      profileVisible: candVisible,
      isAvailable: candAvailable,
    });
  };

  const handleSaveCompany = (e: React.FormEvent) => {
    e.preventDefault();
    saveCompanyProfile({ description: companyDesc });
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
          <Settings className="h-3.5 w-3.5" /> Account &amp; Privacy Controls
        </span>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Settings</h1>
      </div>

      <div className="fh-card p-6 space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white">{currentUser.fullName}</h2>
            <p className="text-xs text-[#A0A0A0]">
              {currentUser.email} • Active Role:{" "}
              <span className="uppercase text-[#F5C431] font-semibold">{currentUser.role}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/20"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </div>

      {myCandidateProfile && currentUser.role === "candidate" && (
        <form onSubmit={handleSaveCandidate} className="fh-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">Candidate Availability &amp; Visibility</h2>
            <Link href="/onboarding/candidate" className="text-xs text-[#F5C431] hover:underline">
              Full Profile Editor →
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs text-[#A0A0A0]">Expected Min Salary (₹ LPA)</label>
              <input
                type="number"
                value={candSalaryMin}
                onChange={(e) => setCandSalaryMin(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-[#A0A0A0]">Expected Max Salary (₹ LPA)</label>
              <input
                type="number"
                value={candSalaryMax}
                onChange={(e) => setCandSalaryMax(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <label className="flex items-center gap-2 text-sm text-white cursor-pointer">
              <input
                type="checkbox"
                checked={candAvailable}
                onChange={(e) => setCandAvailable(e.target.checked)}
                className="accent-[#F5C431]"
              />
              Open to receiving reverse job invitations
            </label>
            <label className="flex items-center gap-2 text-sm text-white cursor-pointer">
              <input
                type="checkbox"
                checked={candVisible}
                onChange={(e) => setCandVisible(e.target.checked)}
                className="accent-[#F5C431]"
              />
              Show my profile in verified company discovery search
            </label>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5C431] px-5 py-2.5 text-xs font-semibold text-[#080808] hover:bg-[#e5b525]"
          >
            <Save className="h-3.5 w-3.5" /> Save Preferences
          </button>
        </form>
      )}

      {myCompanyProfile && currentUser.role === "company" && (
        <form onSubmit={handleSaveCompany} className="fh-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">Company Workspace Summary</h2>
            <Link href="/onboarding/company" className="text-xs text-[#F5C431] hover:underline">
              Full KYC Editor →
            </Link>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#080808] border border-[#262626] px-3 py-1 text-xs text-[#F5C431]">
            <ShieldCheck className="h-3.5 w-3.5" /> Verification Status: {myCompanyProfile.verificationStatus}
          </div>
          <div>
            <label className="text-xs text-[#A0A0A0]">Public Company Description</label>
            <textarea
              rows={3}
              value={companyDesc}
              onChange={(e) => setCompanyDesc(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5C431] px-5 py-2.5 text-xs font-semibold text-[#080808] hover:bg-[#e5b525]"
          >
            <Save className="h-3.5 w-3.5" /> Update Company Info
          </button>
        </form>
      )}
    </div>
  );
}
