-- ============================================================================
-- FLIPHIRE — REVERSE RECRUITMENT PLATFORM (INDIA)
-- MIGRATION 001: POSTGRESQL SCHEMA, CONSTRAINTS, INDEXES & ROW LEVEL SECURITY
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USERS
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('candidate', 'company', 'admin')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. CANDIDATE PROFILES
CREATE TABLE IF NOT EXISTS public.candidate_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    avatar_url TEXT,
    current_location TEXT NOT NULL,
    highest_qualification TEXT NOT NULL,
    college_university TEXT NOT NULL,
    graduation_year INTEGER NOT NULL,
    years_of_experience NUMERIC(4,1) NOT NULL DEFAULT 0,
    employment_status TEXT NOT NULL CHECK (employment_status IN ('Actively Looking', 'Open to Offers', 'Serving Notice', 'Employed - Passive', 'Immediate Joiner')),
    expected_salary_min_lpa NUMERIC(6,2) NOT NULL CHECK (expected_salary_min_lpa >= 0),
    expected_salary_max_lpa NUMERIC(6,2) NOT NULL CHECK (expected_salary_max_lpa >= expected_salary_min_lpa),
    preferred_roles JSONB NOT NULL DEFAULT '[]'::jsonb,
    preferred_work_location TEXT NOT NULL,
    work_mode_preference TEXT NOT NULL CHECK (work_mode_preference IN ('Remote', 'Hybrid', 'On-site', 'Flexible')),
    resume_storage_path TEXT,
    portfolio_url TEXT,
    linkedin_url TEXT,
    short_intro TEXT NOT NULL,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    profile_visible BOOLEAN NOT NULL DEFAULT TRUE,
    profile_views INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. CANDIDATE SKILLS
CREATE TABLE IF NOT EXISTS public.candidate_skills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    candidate_id UUID NOT NULL REFERENCES public.candidate_profiles(id) ON DELETE CASCADE,
    skill_name TEXT NOT NULL,
    proficiency TEXT DEFAULT 'Proficient',
    UNIQUE(candidate_id, skill_name)
);

-- 4. COMPANY PROFILES
CREATE TABLE IF NOT EXISTS public.company_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    company_name TEXT NOT NULL,
    logo_url TEXT,
    official_email TEXT NOT NULL,
    industry TEXT NOT NULL,
    website_url TEXT,
    location TEXT NOT NULL,
    description TEXT NOT NULL,
    company_size TEXT NOT NULL,
    verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. VERIFICATION REQUESTS
CREATE TABLE IF NOT EXISTS public.verification_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES public.company_profiles(id) ON DELETE CASCADE,
    document_type TEXT NOT NULL,
    document_path TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected')),
    reviewed_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 6. JOBS
CREATE TABLE IF NOT EXISTS public.jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES public.company_profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    min_experience_years NUMERIC(4,1) NOT NULL DEFAULT 0,
    max_experience_years NUMERIC(4,1) NOT NULL DEFAULT 10,
    education_requirement TEXT NOT NULL,
    salary_min_lpa NUMERIC(6,2) NOT NULL CHECK (salary_min_lpa >= 0),
    salary_max_lpa NUMERIC(6,2) NOT NULL CHECK (salary_max_lpa >= salary_min_lpa),
    location TEXT NOT NULL,
    work_mode TEXT NOT NULL CHECK (work_mode IN ('Remote', 'Hybrid', 'On-site')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'closed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 7. JOB REQUIREMENTS
CREATE TABLE IF NOT EXISTS public.job_requirements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
    skill_name TEXT NOT NULL,
    is_mandatory BOOLEAN NOT NULL DEFAULT TRUE,
    UNIQUE(job_id, skill_name)
);

-- 8. INVITATIONS (UNIQUE CONSTRAINT PREVENTS DUPLICATE INVITATIONS PER JOB+CANDIDATE)
CREATE TABLE IF NOT EXISTS public.invitations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
    company_id UUID NOT NULL REFERENCES public.company_profiles(id) ON DELETE CASCADE,
    candidate_id UUID NOT NULL REFERENCES public.candidate_profiles(id) ON DELETE CASCADE,
    pitch_message TEXT NOT NULL,
    offered_salary_lpa NUMERIC(6,2) NOT NULL,
    match_score INTEGER NOT NULL CHECK (match_score BETWEEN 0 AND 100),
    match_reasons JSONB NOT NULL DEFAULT '[]'::jsonb,
    status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN (
        'Pending', 'Accepted', 'Rejected', 'Interview Scheduled', 'Hired', 'Closed'
    )),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE(job_id, candidate_id)
);

-- 9. MATCHES
CREATE TABLE IF NOT EXISTS public.matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invitation_id UUID UNIQUE NOT NULL REFERENCES public.invitations(id) ON DELETE CASCADE,
    job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
    company_id UUID NOT NULL REFERENCES public.company_profiles(id) ON DELETE CASCADE,
    candidate_id UUID NOT NULL REFERENCES public.candidate_profiles(id) ON DELETE CASCADE,
    hiring_stage TEXT NOT NULL DEFAULT 'Matched' CHECK (hiring_stage IN ('Matched', 'Interview Scheduled', 'Offer Extended', 'Hired', 'Closed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 10. CONVERSATIONS (MUTUALLY MATCHED PARTIES ONLY)
CREATE TABLE IF NOT EXISTS public.conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    match_id UUID UNIQUE NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
    company_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    candidate_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    last_message_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 11. MESSAGES
CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
    sender_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    body TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 12. INTERVIEWS
CREATE TABLE IF NOT EXISTS public.interviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    match_id UUID NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
    company_id UUID NOT NULL REFERENCES public.company_profiles(id) ON DELETE CASCADE,
    candidate_id UUID NOT NULL REFERENCES public.candidate_profiles(id) ON DELETE CASCADE,
    round_title TEXT NOT NULL,
    scheduled_at TIMESTAMPTZ NOT NULL,
    meeting_link TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Scheduled' CHECK (status IN ('Scheduled', 'Completed', 'Rescheduled', 'Cancelled')),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 13. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    event_type TEXT NOT NULL CHECK (event_type IN ('invitation', 'match', 'interview', 'profile_update', 'verification', 'message')),
    email_adapter_status TEXT NOT NULL DEFAULT 'queued_inactive',
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 14. ACCOUNT REPORTS (MODERATION)
CREATE TABLE IF NOT EXISTS public.reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reporter_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    target_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewed', 'removed', 'dismissed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ============================================================================
-- INDEXES
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_cand_visible ON public.candidate_profiles(profile_visible, is_available);
CREATE INDEX IF NOT EXISTS idx_cand_skills_name ON public.candidate_skills(skill_name);
CREATE INDEX IF NOT EXISTS idx_jobs_company ON public.jobs(company_id, status);
CREATE INDEX IF NOT EXISTS idx_invitations_cand ON public.invitations(candidate_id, status);
CREATE INDEX IF NOT EXISTS idx_invitations_comp ON public.invitations(company_id, status);
CREATE INDEX IF NOT EXISTS idx_messages_convo ON public.messages(conversation_id, created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, is_read);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
ALTER TABLE public.candidate_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Candidates manage own profile; only verified companies see visible candidate profiles
CREATE POLICY "Candidates manage own profile" ON public.candidate_profiles
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Verified companies discover visible candidates" ON public.candidate_profiles
    FOR SELECT USING (
        profile_visible = true AND EXISTS (
            SELECT 1 FROM public.company_profiles cp
            WHERE cp.user_id = auth.uid() AND cp.verification_status = 'verified'
        )
    );

-- Companies manage own profile & jobs
CREATE POLICY "Companies manage own profile" ON public.company_profiles
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Public read active jobs from verified companies" ON public.jobs
    FOR SELECT USING (
        status = 'active' AND EXISTS (
            SELECT 1 FROM public.company_profiles cp WHERE cp.id = company_id AND cp.verification_status = 'verified'
        )
    );

-- Invitations restricted to involved company & candidate
CREATE POLICY "Participants view own invitations" ON public.invitations
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM public.candidate_profiles cand WHERE cand.id = candidate_id AND cand.user_id = auth.uid())
        OR EXISTS (SELECT 1 FROM public.company_profiles comp WHERE comp.id = company_id AND comp.user_id = auth.uid())
    );

-- Conversations & Messages strictly restricted to matched participants
CREATE POLICY "Matched participants view conversations" ON public.conversations
    FOR SELECT USING (auth.uid() = company_user_id OR auth.uid() = candidate_user_id);

CREATE POLICY "Matched participants access messages" ON public.messages
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.conversations c
            WHERE c.id = conversation_id AND (c.company_user_id = auth.uid() OR c.candidate_user_id = auth.uid())
        )
    );

CREATE POLICY "Users manage own notifications" ON public.notifications
    FOR ALL USING (auth.uid() = user_id);
