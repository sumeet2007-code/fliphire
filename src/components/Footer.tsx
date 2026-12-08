import React from "react";
import Link from "next/link";
import { Zap } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-[#262626] bg-[#080808] text-[#A0A0A0] pt-14 pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5C431] text-[#080808]">
                <Zap className="h-4 w-4 fill-[#080808]" />
              </div>
              <span className="text-lg font-black text-white">FLIPHIRE</span>
            </div>
            <p className="text-xs leading-relaxed max-w-sm">
              India&apos;s reverse recruitment marketplace. Companies discover verified talent, evaluate real skill compatibility, and send direct invitations in INR (LPA).
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">For Candidates</h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li><Link href="/register/candidate" className="hover:text-[#F5C431]">Join as Candidate</Link></li>
              <li><Link href="/dashboard/candidate" className="hover:text-[#F5C431]">Candidate Dashboard</Link></li>
              <li><Link href="/invitations" className="hover:text-[#F5C431]">Invitations</Link></li>
              <li><Link href="/matches" className="hover:text-[#F5C431]">Mutual Matches</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">For Companies & Admin</h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li><Link href="/register/company" className="hover:text-[#F5C431]">Join as Company</Link></li>
              <li><Link href="/discover" className="hover:text-[#F5C431]">Smart Candidate Discovery</Link></li>
              <li><Link href="/jobs" className="hover:text-[#F5C431]">Job Openings</Link></li>
              <li><Link href="/admin" className="hover:text-[#F5C431]">Admin Panel</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-[#262626] pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-[11px]">
          <p>© 2026 FLIPHIRE Reverse Recruitment India. Built with Next.js & Supabase RLS.</p>
          <p>Deterministic Skill-Salary Matching • Private Profile Controls</p>
        </div>
      </div>
    </footer>
  );
}
