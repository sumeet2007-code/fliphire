"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useFlipHire } from "@/lib/store";
import { UserRole } from "@/types";
import {
  Zap,
  Bell,
  MessageSquare,
  Menu,
  X,
  CheckCircle2,
  Settings,
  LogIn,
} from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const { currentUser, switchRole, myNotifications, myConversations } = useFlipHire();
  const [roleOpen, setRoleOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const unreadNotifs = myNotifications.filter((n) => !n.isRead).length;
  const unreadMsgs = myConversations.reduce(
    (sum, c) =>
      sum + c.messages.filter((m) => !m.isRead && m.senderUserId !== currentUser.id).length,
    0
  );

  const navLinks =
    currentUser.role === "admin"
      ? [
          { href: "/admin", label: "Admin Console" },
          { href: "/discover", label: "Discover Candidates" },
          { href: "/jobs", label: "Jobs" },
        ]
      : currentUser.role === "company"
      ? [
          { href: "/dashboard/company", label: "Company Hub" },
          { href: "/discover", label: "Discover Candidates" },
          { href: "/jobs", label: "Jobs" },
          { href: "/invitations", label: "Invitations" },
          { href: "/matches", label: "Matches" },
          { href: "/interviews", label: "Interviews" },
        ]
      : [
          { href: "/dashboard/candidate", label: "Dashboard" },
          { href: "/invitations", label: "Invitations" },
          { href: "/matches", label: "Matches" },
          { href: "/interviews", label: "Interviews" },
          { href: "/onboarding/candidate", label: "My Profile" },
        ];

  const roles: { key: UserRole; label: string; desc: string }[] = [
    { key: "candidate", label: "Candidate", desc: "Receive invitations, accept matches & interviews" },
    { key: "company", label: "Company / Recruiter", desc: "Discover talent, match % & send invitations" },
    { key: "admin", label: "Administrator", desc: "Verify companies, moderate reports & jobs" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#262626] bg-[#080808]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-7">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5C431] text-[#080808] font-black transition-transform group-hover:scale-105">
              <Zap className="h-4 w-4 fill-[#080808]" />
            </div>
            <span className="text-lg font-black tracking-tight text-white">FLIPHIRE</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  pathname === n.href
                    ? "bg-[#151515] text-[#F5C431]"
                    : "text-[#A0A0A0] hover:bg-[#151515] hover:text-white"
                }`}
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/messages"
            className="relative rounded-lg border border-[#262626] bg-[#151515] p-2 text-white hover:border-[#F5C431]"
            title="Messages"
          >
            <MessageSquare className="h-4 w-4" />
            {unreadMsgs > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#F5C431] text-[10px] font-black text-[#080808]">
                {unreadMsgs}
              </span>
            )}
          </Link>

          <Link
            href="/notifications"
            className="relative rounded-lg border border-[#262626] bg-[#151515] p-2 text-white hover:border-[#F5C431]"
            title="Notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadNotifs > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#F5C431] text-[10px] font-black text-[#080808]">
                {unreadNotifs}
              </span>
            )}
          </Link>

          <Link
            href="/settings"
            className="hidden sm:inline-flex rounded-lg border border-[#262626] bg-[#151515] p-2 text-[#A0A0A0] hover:text-white hover:border-[#F5C431]"
            title="Account Settings"
          >
            <Settings className="h-4 w-4" />
          </Link>

          {/* Role Switcher */}
          <div className="relative">
            <button
              onClick={() => setRoleOpen(!roleOpen)}
              className="flex items-center gap-1.5 rounded-lg bg-[#F5C431] px-3 py-1.5 text-xs font-extrabold text-[#080808] hover:bg-[#E2B320]"
            >
              <span className="h-2 w-2 rounded-full bg-[#080808]" />
              <span className="capitalize">{currentUser.role}</span>
            </button>

            {roleOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-xl border border-[#262626] bg-[#151515] p-2 shadow-2xl z-50">
                <div className="border-b border-[#262626] px-2 pb-2 pt-1">
                  <p className="text-xs font-bold text-white">Active Role Account</p>
                  <p className="text-[11px] text-[#A0A0A0]">{currentUser.email}</p>
                </div>
                <div className="mt-1 space-y-1">
                  {roles.map((r) => (
                    <button
                      key={r.key}
                      onClick={() => {
                        switchRole(r.key);
                        setRoleOpen(false);
                      }}
                      className={`flex w-full items-start gap-2 rounded-lg p-2 text-left text-xs ${
                        currentUser.role === r.key ? "bg-[#262626]" : "hover:bg-[#1C1C1C]"
                      }`}
                    >
                      <CheckCircle2
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          currentUser.role === r.key ? "text-[#F5C431]" : "text-[#404040]"
                        }`}
                      />
                      <div>
                        <p className="font-bold text-white">{r.label}</p>
                        <p className="text-[11px] text-[#A0A0A0]">{r.desc}</p>
                      </div>
                    </button>
                  ))}
                  <div className="border-t border-[#262626] pt-1 mt-1">
                    <Link
                      href="/login"
                      onClick={() => setRoleOpen(false)}
                      className="flex items-center gap-2 rounded-lg p-2 text-xs font-bold text-[#F5C431] hover:bg-[#1C1C1C]"
                    >
                      <LogIn className="h-3.5 w-3.5" />
                      <span>Login / Register Accounts</span>
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg p-1.5 text-white hover:bg-[#151515] lg:hidden"
            aria-label="Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#262626] bg-[#080808] px-4 py-4 lg:hidden space-y-2">
          {navLinks.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-lg px-3 py-2 text-xs font-bold text-white hover:bg-[#151515]"
            >
              {n.label}
            </Link>
          ))}
          <Link
            href="/settings"
            onClick={() => setMobileOpen(false)}
            className="block rounded-lg px-3 py-2 text-xs font-bold text-[#A0A0A0] hover:bg-[#151515]"
          >
            Account Settings
          </Link>
        </div>
      )}
    </header>
  );
}
