"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Building2, MapPin, Globe, ShieldCheck, IndianRupee, Briefcase, ArrowLeft } from "lucide-react";
import { useFlipHire } from "@/lib/store";

function CompanyProfileDetail() {
  const params = useParams<{ id: string }>();
  const { companies, jobs } = useFlipHire();
  const company = companies.find((c) => c.id === params.id);

  if (!company) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-white">Company not found</h1>
        <Link href="/invitations" className="mt-4 inline-block text-sm text-[#F5C431] hover:underline">
          ← Back to Invitations
        </Link>
      </div>
    );
  }

  const companyJobs = jobs.filter((j) => j.companyId === company.id);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-6">
      <Link href="/invitations" className="inline-flex items-center gap-1.5 text-xs text-[#A0A0A0] hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Back to Invitations
      </Link>

      <div className="fh-card p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5C431]/15 text-[#F5C431]">
              <Building2 className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">{company.companyName}</h1>
              <p className="text-sm text-[#A0A0A0]">
                {company.industry} • {company.companySize}
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold uppercase ${
              company.verificationStatus === "verified"
                ? "bg-emerald-500/15 text-emerald-300"
                : "bg-amber-500/15 text-amber-300"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {company.verificationStatus}
          </span>
        </div>

        <div className="mt-5 flex flex-wrap gap-4 text-xs text-[#A0A0A0]">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-[#F5C431]" /> {company.location}
          </span>
          <a
            href={company.websiteUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[#F5C431] hover:underline"
          >
            <Globe className="h-3.5 w-3.5" /> {company.websiteUrl}
          </a>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-[#A0A0A0]">{company.description}</p>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white">Active Role Specifications ({companyJobs.length})</h2>
        {companyJobs.map((job) => (
          <div key={job.id} className="fh-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-white">{job.title}</h3>
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#F5C431]">
                <IndianRupee className="h-4 w-4" /> ₹{job.salaryMinLpa}–{job.salaryMaxLpa} LPA
              </span>
            </div>
            <p className="mt-2 text-sm text-[#A0A0A0]">{job.description}</p>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#A0A0A0]">
              <span className="inline-flex items-center gap-1">
                <Briefcase className="h-3.5 w-3.5 text-[#F5C431]" /> {job.minExperienceYears}–{job.maxExperienceYears} yrs
              </span>
              <span>
                {job.location} ({job.workMode})
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {job.requiredSkills.map((s) => (
                <span key={s} className="rounded-lg border border-[#262626] bg-[#080808] px-2.5 py-1 text-xs text-white">
                  {s}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CompanyProfilePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-[#A0A0A0]">Loading company profile...</div>}>
      <CompanyProfileDetail />
    </Suspense>
  );
}
