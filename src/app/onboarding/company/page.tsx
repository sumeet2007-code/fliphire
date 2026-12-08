"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Upload, CheckCircle2, ArrowRight, ShieldAlert } from "lucide-react";
import { useFlipHire } from "@/lib/store";

export default function CompanyOnboardingPage() {
  const router = useRouter();
  const { myCompanyProfile, currentUser, saveCompanyProfile, switchRole } = useFlipHire();

  const initial = myCompanyProfile || {
    companyName: currentUser.fullName,
    industry: "Fintech & SaaS",
    companySize: "51-200 employees",
    location: "Bengaluru",
    websiteUrl: "https://",
    officialEmail: currentUser.email,
    description: "",
    verificationDocName: "",
  };

  const [form, setForm] = useState(initial);

  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setForm((prev) => ({ ...prev, verificationDocName: file.name }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser.role !== "company") switchRole("company");
    saveCompanyProfile(form);
    router.push("/dashboard/company");
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
          <Building2 className="h-3.5 w-3.5" /> Company Onboarding &amp; KYC
        </span>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
          Complete Company Verification Profile
        </h1>
      </div>

      {myCompanyProfile && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#F5C431]/30 bg-[#F5C431]/10 p-4 text-sm text-[#F5C431]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            Current Verification Status:{" "}
            <span className="font-bold uppercase">{myCompanyProfile.verificationStatus}</span>.{" "}
            {myCompanyProfile.verificationStatus === "pending"
              ? "An Admin can approve your company immediately in /admin so you can invite candidates."
              : "Your workspace is verified to discover and invite candidates."}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 fh-card p-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs text-[#A0A0A0]">Company Legal / Brand Name</label>
            <input
              required
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-[#A0A0A0]">Industry</label>
            <input
              required
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
              placeholder="e.g. Fintech, AI/ML, Consumer Tech"
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-[#A0A0A0]">Company Size</label>
            <select
              value={form.companySize}
              onChange={(e) => setForm({ ...form, companySize: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            >
              <option value="1-10 employees">1-10 employees</option>
              <option value="11-50 employees">11-50 employees</option>
              <option value="51-200 employees">51-200 employees</option>
              <option value="201-500 employees">201-500 employees</option>
              <option value="500+ employees">500+ employees</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-[#A0A0A0]">Headquarters Location</label>
            <input
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Bengaluru / Mumbai / Delhi NCR"
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-[#A0A0A0]">Company Website URL</label>
            <input
              required
              value={form.websiteUrl}
              onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-[#A0A0A0]">Official HR Email</label>
            <input
              required
              type="email"
              value={form.officialEmail}
              onChange={(e) => setForm({ ...form, officialEmail: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs text-[#A0A0A0]">Company Description &amp; Engineering Culture</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe your product, engineering team, and why top talent loves working here..."
              className="mt-1 w-full rounded-xl border border-[#262626] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs text-[#A0A0A0]">GST / CIN / Incorporation Verification Document</label>
            <label className="mt-1 flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-[#363636] bg-[#080808] px-4 py-3 text-sm text-[#A0A0A0] hover:border-[#F5C431]">
              <span className="flex items-center gap-2">
                <Upload className="h-4 w-4 text-[#F5C431]" />
                {form.verificationDocName ? form.verificationDocName : "Upload Verification Document (PDF / Image)"}
              </span>
              {form.verificationDocName && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
              <input type="file" accept=".pdf,.png,.jpg,.jpeg" className="hidden" onChange={handleDocUpload} />
            </label>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#F5C431] px-6 py-3 text-sm font-semibold text-[#080808] transition hover:bg-[#e5b525]"
          >
            Submit Company Profile
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
