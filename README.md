# FLIPHIRE — Reverse Recruitment Platform (India)

**Stop Applying. Start Getting Discovered.**

FLIPHIRE is an India-first reverse recruitment marketplace built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase PostgreSQL + Row Level Security. Instead of candidates submitting hundreds of applications into black holes, **verified companies discover qualified talent**, inspect **deterministic compatibility scores**, and **send direct job invitations** with transparent **INR (₹ LPA)** packages.

---

## Core Architecture & Features

- **3 Role-Based Workspaces**:
  - **Candidates** (`/dashboard/candidate`, `/onboarding/candidate`, `/invitations`, `/matches`, `/messages`, `/interviews`, `/notifications`, `/settings`)
  - **Companies / Recruiters** (`/dashboard/company`, `/onboarding/company`, `/discover`, `/jobs`, `/invitations`, `/matches`, `/messages`, `/interviews`)
  - **Admin Console** (`/admin`) — verify/reject pending companies, moderate fraud reports, suspend accounts, close spam jobs, and monitor 8 live KPIs.
- **Deterministic Reverse Matching (`src/lib/matching.ts` & `/api/matching`)**:
  - Calculates transparent `0–100%` scores across required skills (40 pts), years of experience (20 pts), INR LPA budget fit (15 pts), preferred role alignment (10 pts), Indian city + Remote/Hybrid/On-site mode (10 pts), and education/profile signals (5 pts).
- **Privacy & Trust Boundaries**:
  - Unverified companies cannot send candidate invitations.
  - Duplicate invitations per `(job_id, candidate_id)` are blocked on both client store and `/api/invitations` as well as PostgreSQL `UNIQUE(job_id, candidate_id)`.
  - Candidate contact details and PDF resumes unlock only after mutual match acceptance.
  - Direct messaging is strictly restricted to mutually matched parties.

---

## Database & Environment Setup

1. Copy `.env.example` to `.env.local` and supply your Supabase credentials:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Optional: `EMAIL_PROVIDER_API_KEY` for outbound invitation/match emails.
2. Run [`supabase/migrations/001_initial_schema.sql`](./supabase/migrations/001_initial_schema.sql) in your Supabase SQL Editor to create all 14 tables, indexes, and RLS policies.
3. Without Supabase keys configured, FLIPHIRE automatically persists full working state across sessions via `localStorage` seeded with realistic Indian engineering profiles and companies.

---

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## End-to-End Verification Flow

1. **Candidate Onboarding**: Visit `/onboarding/candidate` and inspect live completion percentage (`calculateProfileCompletion`) alongside INR LPA salary range & work mode preferences.
2. **Company Discovery & Reverse Invite**: Switch role to **Company** (`FinPulse Labs`), visit `/discover`, filter by skills/LPA/location/min-match %, and send a reverse invitation to a candidate.
3. **Candidate Acceptance -> Mutual Match -> Messaging & Interviews**: Switch back to **Candidate**, open `/dashboard/candidate` or `/invitations`, click **Accept & Unlock Chat**, then open `/messages` and `/interviews` to chat and schedule rounds.
4. **Admin Moderation**: Switch to **Admin**, open `/admin`, approve `BharatStack AI` (pending company), and review fraud reports.

---

## Deployment (Vercel)

Connect the GitHub repository to Vercel, add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel Project Settings, and deploy.
