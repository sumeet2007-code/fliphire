"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import {
  UserAccount,
  UserRole,
  CandidateProfile,
  CompanyProfile,
  JobOpening,
  Invitation,
  InvitationStatus,
  MatchRecord,
  Conversation,
  Interview,
  NotificationItem,
  ReportAccount,
} from "@/types";
import {
  SEED_USERS,
  SEED_CANDIDATES,
  SEED_COMPANIES,
  SEED_JOBS,
  SEED_INVITATIONS,
  SEED_MATCHES,
  SEED_CONVERSATIONS,
  SEED_INTERVIEWS,
  SEED_NOTIFICATIONS,
  SEED_REPORTS,
} from "@/data/seedData";
import { calculateCandidateJobMatch } from "@/lib/matching";
import { isSupabaseConfigured, isEmailAdapterConfigured, supabase } from "@/lib/supabase";

interface FlipHireContextType {
  users: UserAccount[];
  currentUser: UserAccount;
  isAuthenticated: boolean;
  switchRole: (role: UserRole) => void;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  registerCandidate: (input: { fullName: string; email: string; password: string }) => Promise<{ ok: boolean; error?: string }>;
  registerCompany: (input: { companyName: string; officialEmail: string; password: string }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;

  // Candidate & Company Profiles
  candidates: CandidateProfile[];
  myCandidateProfile: CandidateProfile | undefined;
  saveCandidateProfile: (updates: Partial<CandidateProfile>) => void;
  recordProfileView: (candidateId: string) => void;

  companies: CompanyProfile[];
  myCompanyProfile: CompanyProfile | undefined;
  saveCompanyProfile: (updates: Partial<CompanyProfile>) => void;

  // Jobs
  jobs: JobOpening[];
  createJob: (job: Omit<JobOpening, "id" | "companyId" | "createdAt" | "status">) => JobOpening | null;
  updateJobStatus: (jobId: string, status: JobOpening["status"]) => void;

  // Reverse Invitations & Mutual Matches
  invitations: Invitation[];
  sendInvitation: (jobId: string, candidateId: string, pitchMessage: string, offeredSalaryLpa: number) => Promise<{ ok: boolean; error?: string }>;
  respondToInvitation: (invitationId: string, decision: "Accepted" | "Rejected") => void;
  updateHiringStatus: (invitationId: string, status: InvitationStatus) => void;
  matches: MatchRecord[];

  // Messaging (Authorized Matched Parties Only)
  conversations: Conversation[];
  myConversations: Conversation[];
  sendMessage: (conversationId: string, body: string) => void;
  markConversationRead: (conversationId: string) => void;

  // Interviews
  interviews: Interview[];
  scheduleInterview: (input: { matchId: string; roundTitle: string; scheduledAt: string; meetingLink: string; notes?: string }) => void;
  updateInterviewStatus: (interviewId: string, status: Interview["status"]) => void;

  // Notifications & Admin
  notifications: NotificationItem[];
  myNotifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  reports: ReportAccount[];
  submitReport: (targetUserId: string, targetLabel: string, reason: string) => void;
  verifyCompany: (companyId: string, status: "verified" | "rejected") => void;
  toggleUserActive: (userId: string) => void;
  resolveReport: (reportId: string, status: ReportAccount["status"]) => void;

  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const FlipHireContext = createContext<FlipHireContextType | undefined>(undefined);

export function FlipHireProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<UserAccount[]>(SEED_USERS);
  const [currentUser, setCurrentUser] = useState<UserAccount>(SEED_USERS[0]);
  const [isAuthenticated, setIsAuthenticated] = useState(true);

  const [candidates, setCandidates] = useState<CandidateProfile[]>(SEED_CANDIDATES);
  const [companies, setCompanies] = useState<CompanyProfile[]>(SEED_COMPANIES);
  const [jobs, setJobs] = useState<JobOpening[]>(SEED_JOBS);
  const [invitations, setInvitations] = useState<Invitation[]>(SEED_INVITATIONS);
  const [matches, setMatches] = useState<MatchRecord[]>(SEED_MATCHES);
  const [conversations, setConversations] = useState<Conversation[]>(SEED_CONVERSATIONS);
  const [interviews, setInterviews] = useState<Interview[]>(SEED_INTERVIEWS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(SEED_NOTIFICATIONS);
  const [reports, setReports] = useState<ReportAccount[]>(SEED_REPORTS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const sUsers = localStorage.getItem("fh_users_v1");
        if (sUsers) setUsers(JSON.parse(sUsers));
        const sCurr = localStorage.getItem("fh_current_user_v1");
        if (sCurr) setCurrentUser(JSON.parse(sCurr));
        const sCand = localStorage.getItem("fh_candidates_v1");
        if (sCand) setCandidates(JSON.parse(sCand));
        const sComp = localStorage.getItem("fh_companies_v1");
        if (sComp) setCompanies(JSON.parse(sComp));
        const sJobs = localStorage.getItem("fh_jobs_v1");
        if (sJobs) setJobs(JSON.parse(sJobs));
        const sInv = localStorage.getItem("fh_invitations_v1");
        if (sInv) setInvitations(JSON.parse(sInv));
        const sMatches = localStorage.getItem("fh_matches_v1");
        if (sMatches) setMatches(JSON.parse(sMatches));
        const sConvos = localStorage.getItem("fh_convos_v1");
        if (sConvos) setConversations(JSON.parse(sConvos));
        const sInt = localStorage.getItem("fh_interviews_v1");
        if (sInt) setInterviews(JSON.parse(sInt));
        const sNotif = localStorage.getItem("fh_notifications_v1");
        if (sNotif) setNotifications(JSON.parse(sNotif));
        const sRep = localStorage.getItem("fh_reports_v1");
        if (sRep) setReports(JSON.parse(sRep));
      } catch {}
    });
  }, []);

  const persist = (key: string, val: unknown) => {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {}
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const pushNotif = (
    userId: string,
    title: string,
    message: string,
    eventType: NotificationItem["eventType"]
  ) => {
    setNotifications((prev) => {
      const next = [
        {
          id: `ntf-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          userId,
          title,
          message,
          eventType,
          isRead: false,
          emailDispatchedNote: isEmailAdapterConfigured
            ? "Email sent"
            : "Email queued (set EMAIL_PROVIDER_API_KEY to activate)",
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ];
      persist("fh_notifications_v1", next);
      return next;
    });
  };

  const switchRole = (role: UserRole) => {
    const found = users.find((u) => u.role === role) || SEED_USERS[0];
    setCurrentUser(found);
    persist("fh_current_user_v1", found);
    setIsAuthenticated(true);
    showToast(`Switched active view to ${role.toUpperCase()} (${found.fullName})`);
  };

  const login = async (email: string, password: string) => {
    if (!email.trim() || !password.trim()) return { ok: false, error: "Email and password required." };
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { ok: false, error: error.message };
    }
    const existing = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (existing) {
      if (!existing.isActive) return { ok: false, error: "Account removed or suspended by Admin." };
      setCurrentUser(existing);
      persist("fh_current_user_v1", existing);
      setIsAuthenticated(true);
      showToast(`Signed in as ${existing.fullName}`);
      return { ok: true };
    }
    return { ok: false, error: "Account not found. Please register as a Candidate or Company." };
  };

  const registerCandidate = async (input: { fullName: string; email: string; password: string }) => {
    if (!input.fullName.trim() || !input.email.trim() || input.password.length < 6) {
      return { ok: false, error: "Provide full name, valid email, and 6+ char password." };
    }
    if (users.some((u) => u.email.toLowerCase() === input.email.trim().toLowerCase())) {
      return { ok: false, error: "An account with this email already exists." };
    }
    const userId = `usr-cand-${Date.now()}`;
    const newUser: UserAccount = {
      id: userId,
      email: input.email.trim(),
      fullName: input.fullName.trim(),
      role: "candidate",
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    const newProfile: CandidateProfile = {
      id: `cand-${Date.now()}`,
      userId,
      fullName: input.fullName.trim(),
      email: input.email.trim(),
      phoneNumber: "+91 ",
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
      currentLocation: "Bengaluru",
      highestQualification: "B.Tech",
      collegeUniversity: "",
      graduationYear: 2024,
      skills: [],
      yearsOfExperience: 2,
      employmentStatus: "Actively Looking",
      expectedSalaryMinLpa: 10,
      expectedSalaryMaxLpa: 15,
      preferredRoles: ["Software Engineer"],
      preferredWorkLocation: "Bengaluru",
      workModePreference: "Hybrid",
      shortIntro: "",
      isAvailable: true,
      profileVisible: true,
      profileViews: 0,
      createdAt: new Date().toISOString(),
    };
    const nextUsers = [newUser, ...users];
    setUsers(nextUsers);
    persist("fh_users_v1", nextUsers);
    const nextCands = [newProfile, ...candidates];
    setCandidates(nextCands);
    persist("fh_candidates_v1", nextCands);
    setCurrentUser(newUser);
    persist("fh_current_user_v1", newUser);
    setIsAuthenticated(true);
    showToast("Candidate account created! Complete your onboarding profile.");
    return { ok: true };
  };

  const registerCompany = async (input: { companyName: string; officialEmail: string; password: string }) => {
    if (!input.companyName.trim() || !input.officialEmail.trim() || input.password.length < 6) {
      return { ok: false, error: "Provide company name, official email, and 6+ char password." };
    }
    if (users.some((u) => u.email.toLowerCase() === input.officialEmail.trim().toLowerCase())) {
      return { ok: false, error: "Email already registered." };
    }
    const userId = `usr-comp-${Date.now()}`;
    const newUser: UserAccount = {
      id: userId,
      email: input.officialEmail.trim(),
      fullName: `${input.companyName.trim()} Hiring`,
      role: "company",
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    const newComp: CompanyProfile = {
      id: `comp-${Date.now()}`,
      userId,
      companyName: input.companyName.trim(),
      logoUrl: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=200&q=80",
      officialEmail: input.officialEmail.trim(),
      industry: "Technology",
      websiteUrl: "https://",
      location: "Bengaluru",
      description: "",
      companySize: "50–150 employees",
      verificationStatus: "pending",
      createdAt: new Date().toISOString(),
    };
    const nextUsers = [newUser, ...users];
    setUsers(nextUsers);
    persist("fh_users_v1", nextUsers);
    const nextComps = [newComp, ...companies];
    setCompanies(nextComps);
    persist("fh_companies_v1", nextComps);
    setCurrentUser(newUser);
    persist("fh_current_user_v1", newUser);
    setIsAuthenticated(true);
    showToast("Company registered! Complete onboarding & submit verification document.");
    return { ok: true };
  };

  const logout = () => {
    setIsAuthenticated(false);
    showToast("Signed out safely.");
  };

  const myCandidateProfile = candidates.find((c) => c.userId === currentUser.id);
  const myCompanyProfile = companies.find((c) => c.userId === currentUser.id);

  const saveCandidateProfile = (updates: Partial<CandidateProfile>) => {
    if (!myCandidateProfile) return;
    const next = candidates.map((c) =>
      c.id === myCandidateProfile.id ? { ...c, ...updates } : c
    );
    setCandidates(next);
    persist("fh_candidates_v1", next);
    pushNotif(currentUser.id, "Profile Updated", "Your candidate profile and match eligibility were updated.", "profile_update");
    showToast("Candidate profile saved!");
  };

  const recordProfileView = (candidateId: string) => {
    if (currentUser.role !== "company") return;
    setCandidates((prev) =>
      prev.map((c) => (c.id === candidateId ? { ...c, profileViews: c.profileViews + 1 } : c))
    );
  };

  const saveCompanyProfile = (updates: Partial<CompanyProfile>) => {
    if (!myCompanyProfile) return;
    const next = companies.map((c) =>
      c.id === myCompanyProfile.id ? { ...c, ...updates } : c
    );
    setCompanies(next);
    persist("fh_companies_v1", next);
    showToast("Company profile & verification details saved!");
  };

  const createJob = (jobData: Omit<JobOpening, "id" | "companyId" | "createdAt" | "status">) => {
    if (!myCompanyProfile) {
      showToast("Company profile required to publish jobs.");
      return null;
    }
    const created: JobOpening = {
      ...jobData,
      id: `job-${Date.now()}`,
      companyId: myCompanyProfile.id,
      status: "active",
      createdAt: new Date().toISOString(),
    };
    const next = [created, ...jobs];
    setJobs(next);
    persist("fh_jobs_v1", next);
    showToast(`Published job opening: ${created.title}`);
    return created;
  };

  const updateJobStatus = (jobId: string, status: JobOpening["status"]) => {
    const next = jobs.map((j) => (j.id === jobId ? { ...j, status } : j));
    setJobs(next);
    persist("fh_jobs_v1", next);
    showToast(`Job status updated to ${status}`);
  };

  // Reverse Invitation System with Duplicate Check & Match Scoring
  const sendInvitation = async (
    jobId: string,
    candidateId: string,
    pitchMessage: string,
    offeredSalaryLpa: number
  ): Promise<{ ok: boolean; error?: string }> => {
    const job = jobs.find((j) => j.id === jobId);
    const candidate = candidates.find((c) => c.id === candidateId);
    const company = companies.find((c) => c.id === job?.companyId);

    if (!job || !candidate || !company) return { ok: false, error: "Invalid job or candidate." };
    if (company.verificationStatus !== "verified") {
      showToast("Pending verification: Admins must verify your company before sending invitations.");
      return { ok: false, error: "Company verification required." };
    }
    if (invitations.some((i) => i.jobId === jobId && i.candidateId === candidateId)) {
      showToast("Duplicate invitation blocked: you already invited this candidate for this job.");
      return { ok: false, error: "Duplicate invitation." };
    }

    // Call API validation endpoint
    try {
      const resp = await fetch("/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId,
          candidateId,
          actorRole: currentUser.role,
          companyVerified: company.verificationStatus === "verified",
          existingPairs: invitations.map((i) => `${i.jobId}:${i.candidateId}`),
        }),
      });
      if (!resp.ok) {
        const data = await resp.json();
        return { ok: false, error: data.error || "Invitation rejected by server guard." };
      }
    } catch {}

    const breakdown = calculateCandidateJobMatch(candidate, job);
    const newInv: Invitation = {
      id: `inv-${Date.now()}`,
      jobId,
      companyId: company.id,
      candidateId,
      pitchMessage: pitchMessage.trim(),
      offeredSalaryLpa,
      matchScore: breakdown.score,
      matchReasons: breakdown.reasons,
      status: "Pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const nextInv = [newInv, ...invitations];
    setInvitations(nextInv);
    persist("fh_invitations_v1", nextInv);

    pushNotif(
      candidate.userId,
      `New Reverse Invitation from ${company.companyName}!`,
      `${company.companyName} invited you for "${job.title}" (${breakdown.score}% match • ₹${offeredSalaryLpa} LPA).`,
      "invitation"
    );
    showToast(`Reverse invitation sent to ${candidate.fullName}!`);
    return { ok: true };
  };

  const respondToInvitation = (invitationId: string, decision: "Accepted" | "Rejected") => {
    const inv = invitations.find((i) => i.id === invitationId);
    if (!inv) return;

    const nextInv = invitations.map((i) =>
      i.id === invitationId ? { ...i, status: decision, updatedAt: new Date().toISOString() } : i
    );
    setInvitations(nextInv);
    persist("fh_invitations_v1", nextInv);

    const company = companies.find((c) => c.id === inv.companyId);
    const candidate = candidates.find((c) => c.id === inv.candidateId);
    const job = jobs.find((j) => j.id === inv.jobId);

    if (decision === "Accepted" && company && candidate && job) {
      const newMatch: MatchRecord = {
        id: `mat-${Date.now()}`,
        invitationId: inv.id,
        jobId: inv.jobId,
        companyId: inv.companyId,
        candidateId: inv.candidateId,
        hiringStage: "Matched",
        createdAt: new Date().toISOString(),
      };
      const nextMatches = [newMatch, ...matches];
      setMatches(nextMatches);
      persist("fh_matches_v1", nextMatches);

      const newConvo: Conversation = {
        id: `conv-${Date.now()}`,
        matchId: newMatch.id,
        jobTitle: job.title,
        companyUserId: company.userId,
        companyName: company.companyName,
        candidateUserId: candidate.userId,
        candidateName: candidate.fullName,
        lastMessageAt: new Date().toISOString(),
        messages: [],
      };
      const nextConvos = [newConvo, ...conversations];
      setConversations(nextConvos);
      persist("fh_convos_v1", nextConvos);

      pushNotif(
        company.userId,
        `Mutual Match! ${candidate.fullName} Accepted`,
        `${candidate.fullName} accepted your invitation for ${job.title}. Messaging is now unlocked!`,
        "match"
      );
      showToast(`Accepted! Mutual match created with ${company.companyName}.`);
    } else {
      showToast("Invitation declined.");
    }
  };

  const updateHiringStatus = (invitationId: string, status: InvitationStatus) => {
    const nextInv = invitations.map((i) =>
      i.id === invitationId ? { ...i, status, updatedAt: new Date().toISOString() } : i
    );
    setInvitations(nextInv);
    persist("fh_invitations_v1", nextInv);
    setMatches((prev) =>
      prev.map((m) =>
        m.invitationId === invitationId
          ? {
              ...m,
              hiringStage:
                status === "Hired"
                  ? "Hired"
                  : status === "Closed"
                  ? "Closed"
                  : status === "Interview Scheduled"
                  ? "Interview Scheduled"
                  : m.hiringStage,
            }
          : m
      )
    );
    showToast(`Hiring status updated to ${status}`);
  };

  const myConversations = conversations.filter(
    (c) => c.companyUserId === currentUser.id || c.candidateUserId === currentUser.id
  );

  const sendMessage = (conversationId: string, body: string) => {
    if (!body.trim()) return;
    const convo = conversations.find((c) => c.id === conversationId);
    if (!convo) return;
    if (convo.companyUserId !== currentUser.id && convo.candidateUserId !== currentUser.id) {
      showToast("Unauthorized: you are not a participant in this match conversation.");
      return;
    }

    const msg = {
      id: `m-${Date.now()}`,
      conversationId,
      senderUserId: currentUser.id,
      senderName: currentUser.fullName,
      body: body.trim(),
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    const next = conversations.map((c) =>
      c.id === conversationId
        ? { ...c, messages: [...c.messages, msg], lastMessageAt: msg.createdAt }
        : c
    );
    setConversations(next);
    persist("fh_convos_v1", next);

    const recipientId =
      convo.companyUserId === currentUser.id ? convo.candidateUserId : convo.companyUserId;
    pushNotif(recipientId, `New Message from ${currentUser.fullName}`, body.trim().slice(0, 70), "message");
    showToast("Message sent.");
  };

  const markConversationRead = (conversationId: string) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              messages: c.messages.map((m) =>
                m.senderUserId !== currentUser.id ? { ...m, isRead: true } : m
              ),
            }
          : c
      )
    );
  };

  const scheduleInterview = (input: {
    matchId: string;
    roundTitle: string;
    scheduledAt: string;
    meetingLink: string;
    notes?: string;
  }) => {
    const m = matches.find((mat) => mat.id === input.matchId);
    if (!m) return;
    const newInt: Interview = {
      id: `int-${Date.now()}`,
      matchId: m.id,
      jobId: m.jobId,
      companyId: m.companyId,
      candidateId: m.candidateId,
      roundTitle: input.roundTitle,
      scheduledAt: input.scheduledAt,
      meetingLink: input.meetingLink,
      status: "Scheduled",
      notes: input.notes,
    };
    const nextInterviews = [newInt, ...interviews];
    setInterviews(nextInterviews);
    persist("fh_interviews_v1", nextInterviews);
    updateHiringStatus(m.invitationId, "Interview Scheduled");

    const cand = candidates.find((c) => c.id === m.candidateId);
    if (cand) {
      pushNotif(
        cand.userId,
        `Interview Scheduled: ${input.roundTitle}`,
        `Scheduled for ${input.scheduledAt}. Meeting link added in Interviews tab.`,
        "interview"
      );
    }
    showToast("Interview scheduled & candidate notified!");
  };

  const updateInterviewStatus = (interviewId: string, status: Interview["status"]) => {
    setInterviews((prev) =>
      prev.map((i) => (i.id === interviewId ? { ...i, status } : i))
    );
    showToast(`Interview marked ${status}`);
  };

  const myNotifications = notifications.filter(
    (n) => n.userId === currentUser.id || currentUser.role === "admin"
  );

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const submitReport = (targetUserId: string, targetLabel: string, reason: string) => {
    const next = [
      {
        id: `rep-${Date.now()}`,
        reporterUserId: currentUser.id,
        targetUserId,
        targetLabel,
        reason,
        status: "open" as const,
        createdAt: new Date().toISOString(),
      },
      ...reports,
    ];
    setReports(next);
    persist("fh_reports_v1", next);
    showToast("Account reported to Platform Admin.");
  };

  const verifyCompany = (companyId: string, status: "verified" | "rejected") => {
    if (currentUser.role !== "admin") return;
    const next = companies.map((c) =>
      c.id === companyId ? { ...c, verificationStatus: status } : c
    );
    setCompanies(next);
    persist("fh_companies_v1", next);
    const comp = companies.find((c) => c.id === companyId);
    if (comp) {
      pushNotif(
        comp.userId,
        `Company Verification: ${status.toUpperCase()}`,
        status === "verified"
          ? "Your company is verified! You can now send reverse invitations to candidates."
          : "Your verification request needs updated documentation.",
        "verification"
      );
    }
    showToast(`Company marked ${status}.`);
  };

  const toggleUserActive = (userId: string) => {
    if (currentUser.role !== "admin") return;
    const next = users.map((u) => (u.id === userId ? { ...u, isActive: !u.isActive } : u));
    setUsers(next);
    persist("fh_users_v1", next);
    showToast("User account status updated.");
  };

  const resolveReport = (reportId: string, status: ReportAccount["status"]) => {
    if (currentUser.role !== "admin") return;
    const targetReport = reports.find((r) => r.id === reportId);
    const nextReports = reports.map((r) => (r.id === reportId ? { ...r, status } : r));
    setReports(nextReports);
    persist("fh_reports_v1", nextReports);

    if (status === "removed" && targetReport) {
      const nextUsers = users.map((u) =>
        u.id === targetReport.targetUserId ? { ...u, isActive: false } : u
      );
      setUsers(nextUsers);
      persist("fh_users_v1", nextUsers);

      const nextCands = candidates.map((c) =>
        c.userId === targetReport.targetUserId
          ? { ...c, profileVisible: false, isAvailable: false }
          : c
      );
      setCandidates(nextCands);
      persist("fh_candidates_v1", nextCands);

      const nextComps = companies.map((c) =>
        c.userId === targetReport.targetUserId
          ? { ...c, verificationStatus: "rejected" as const }
          : c
      );
      setCompanies(nextComps);
      persist("fh_companies_v1", nextComps);
      showToast("Fraudulent account deactivated & hidden from discovery.");
      return;
    }
    showToast(`Report marked ${status}.`);
  };

  return (
    <FlipHireContext.Provider
      value={{
        users,
        currentUser,
        isAuthenticated,
        switchRole,
        login,
        registerCandidate,
        registerCompany,
        logout,
        candidates,
        myCandidateProfile,
        saveCandidateProfile,
        recordProfileView,
        companies,
        myCompanyProfile,
        saveCompanyProfile,
        jobs,
        createJob,
        updateJobStatus,
        invitations,
        sendInvitation,
        respondToInvitation,
        updateHiringStatus,
        matches,
        conversations,
        myConversations,
        sendMessage,
        markConversationRead,
        interviews,
        scheduleInterview,
        updateInterviewStatus,
        notifications,
        myNotifications,
        markNotificationRead,
        reports,
        submitReport,
        verifyCompany,
        toggleUserActive,
        resolveReport,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </FlipHireContext.Provider>
  );
}

export function useFlipHire() {
  const ctx = useContext(FlipHireContext);
  if (!ctx) throw new Error("useFlipHire must be used within FlipHireProvider");
  return ctx;
}
