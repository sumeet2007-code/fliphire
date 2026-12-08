"use client";

import React from "react";
import {
  ShieldCheck,
  Users,
  Building2,
  Briefcase,
  Send,
  Handshake,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { useFlipHire } from "@/lib/store";

export default function AdminDashboardPage() {
  const {
    users,
    candidates,
    companies,
    jobs,
    invitations,
    matches,
    interviews,
    reports,
    verifyCompany,
    toggleUserActive,
    resolveReport,
    updateJobStatus,
  } = useFlipHire();

  const verifiedCompanies = companies.filter((c) => c.verificationStatus === "verified").length;
  const openReports = reports.filter((r) => r.status === "open").length;

  const kpis = [
    { label: "Total Users", value: users.length, icon: Users },
    { label: "Candidates", value: candidates.length, icon: Users },
    { label: "Companies", value: companies.length, icon: Building2 },
    { label: "Verified Cos.", value: verifiedCompanies, icon: ShieldCheck },
    { label: "Active Jobs", value: jobs.filter((j) => j.status === "active").length, icon: Briefcase },
    { label: "Invitations Sent", value: invitations.length, icon: Send },
    { label: "Mutual Matches", value: matches.length, icon: Handshake },
    { label: "Interviews / Reports", value: `${interviews.length} / ${openReports}`, icon: Calendar },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
          <ShieldCheck className="h-3.5 w-3.5" /> Platform Governance &amp; Moderation
        </span>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">FLIPHIRE Admin Console</h1>
        <p className="mt-1 text-sm text-[#A0A0A0]">
          Verify companies before outreach, monitor reverse hiring liquidity, and resolve fraud reports.
        </p>
      </div>

      {/* 8 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="fh-card p-5">
            <div className="flex items-center justify-between text-[#A0A0A0]">
              <span className="text-xs">{kpi.label}</span>
              <kpi.icon className="h-4 w-4 text-[#F5C431]" />
            </div>
            <div className="mt-2 text-2xl font-bold text-white">{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Company Verification Queue */}
      <div className="fh-card p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">Company Verification Queue</h2>
        <div className="space-y-3">
          {companies.map((comp) => (
            <div
              key={comp.id}
              className="flex flex-col gap-3 rounded-xl border border-[#262626] bg-[#080808] p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">{comp.companyName}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                      comp.verificationStatus === "verified"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : comp.verificationStatus === "pending"
                        ? "bg-amber-500/15 text-amber-300"
                        : "bg-red-500/15 text-red-300"
                    }`}
                  >
                    {comp.verificationStatus}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#A0A0A0]">
                  {comp.officialEmail} • {comp.industry} • {comp.location} • Doc:{" "}
                  {comp.verificationDocName || "Pending upload"}
                </p>
              </div>

              <div className="flex gap-2">
                {comp.verificationStatus !== "verified" && (
                  <button
                    type="button"
                    onClick={() => verifyCompany(comp.id, "verified")}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-[#080808] hover:bg-emerald-400"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                  </button>
                )}
                {comp.verificationStatus !== "rejected" && (
                  <button
                    type="button"
                    onClick={() => verifyCompany(comp.id, "rejected")}
                    className="inline-flex items-center gap-1 rounded-xl border border-red-500/40 px-3.5 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/10"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Reject
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Reports & Fraud Moderation */}
      <div className="fh-card p-6 space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
          <AlertTriangle className="h-5 w-5 text-[#F5C431]" /> Abuse &amp; Fraud Reports ({reports.length})
        </h2>
        <div className="space-y-3">
          {reports.map((rep) => (
            <div
              key={rep.id}
              className="flex flex-col gap-3 rounded-xl border border-[#262626] bg-[#080808] p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">{rep.targetLabel}</span>
                  <span className="rounded-full bg-[#151515] px-2.5 py-0.5 text-[10px] uppercase text-[#F5C431]">
                    {rep.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#A0A0A0]">{rep.reason}</p>
              </div>
              {rep.status === "open" && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => resolveReport(rep.id, "dismissed")}
                    className="rounded-xl border border-[#262626] px-3 py-1.5 text-xs text-[#A0A0A0] hover:text-white"
                  >
                    Dismiss
                  </button>
                  <button
                    type="button"
                    onClick={() => resolveReport(rep.id, "removed")}
                    className="rounded-xl bg-red-500 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-600"
                  >
                    Deactivate &amp; Remove Account
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* User Directory & Job Listings */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="fh-card p-6 space-y-4">
          <h2 className="text-base font-bold text-white">User Accounts ({users.length})</h2>
          <div className="space-y-2.5">
            {users.map((u) => (
              <div
                key={u.id}
                className="flex items-center justify-between rounded-xl border border-[#262626] bg-[#080808] px-4 py-3 text-xs"
              >
                <div>
                  <div className="font-semibold text-white">
                    {u.fullName}{" "}
                    <span className="ml-1 uppercase text-[#F5C431]">({u.role})</span>
                  </div>
                  <div className="text-[#A0A0A0]">{u.email}</div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleUserActive(u.id)}
                  className={`rounded-lg px-3 py-1 font-semibold ${
                    u.isActive
                      ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                      : "border border-red-500/30 bg-red-500/10 text-red-300"
                  }`}
                >
                  {u.isActive ? "Active" : "Suspended"}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="fh-card p-6 space-y-4">
          <h2 className="text-base font-bold text-white">Platform Job Listings ({jobs.length})</h2>
          <div className="space-y-2.5">
            {jobs.map((j) => (
              <div
                key={j.id}
                className="flex items-center justify-between rounded-xl border border-[#262626] bg-[#080808] px-4 py-3 text-xs"
              >
                <div>
                  <div className="font-semibold text-white">{j.title}</div>
                  <div className="text-[#A0A0A0]">
                    ₹{j.salaryMinLpa}–{j.salaryMaxLpa} LPA • {j.location} ({j.status})
                  </div>
                </div>
                {j.status !== "closed" && (
                  <button
                    type="button"
                    onClick={() => updateJobStatus(j.id, "closed")}
                    className="rounded-lg border border-red-500/30 px-3 py-1 text-red-300 hover:bg-red-500/10"
                  >
                    Close Job
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
