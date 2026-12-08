export type UserRole = "candidate" | "company" | "admin";

export type WorkMode = "Remote" | "Hybrid" | "On-site";
export type CandidateWorkPref = "Remote" | "Hybrid" | "On-site" | "Flexible";

export type EmploymentStatus =
  | "Actively Looking"
  | "Open to Offers"
  | "Serving Notice"
  | "Employed - Passive"
  | "Immediate Joiner";

export type InvitationStatus =
  | "Pending"
  | "Accepted"
  | "Rejected"
  | "Interview Scheduled"
  | "Hired"
  | "Closed";

export interface UserAccount {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface CandidateProfile {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  avatarUrl: string;
  currentLocation: string;
  highestQualification: string;
  collegeUniversity: string;
  graduationYear: number;
  skills: string[];
  yearsOfExperience: number;
  employmentStatus: EmploymentStatus;
  expectedSalaryMinLpa: number;
  expectedSalaryMaxLpa: number;
  preferredRoles: string[];
  preferredWorkLocation: string;
  workModePreference: CandidateWorkPref;
  resumeFileName?: string;
  resumeSummaryText?: string;
  portfolioUrl?: string;
  linkedinUrl?: string;
  shortIntro: string;
  isAvailable: boolean;
  profileVisible: boolean;
  profileViews: number;
  createdAt: string;
}

export interface CompanyProfile {
  id: string;
  userId: string;
  companyName: string;
  logoUrl: string;
  officialEmail: string;
  industry: string;
  websiteUrl: string;
  location: string;
  description: string;
  companySize: string;
  verificationStatus: "pending" | "verified" | "rejected";
  verificationDocName?: string;
  createdAt: string;
}

export interface JobOpening {
  id: string;
  companyId: string;
  title: string;
  description: string;
  requiredSkills: string[];
  minExperienceYears: number;
  maxExperienceYears: number;
  educationRequirement: string;
  salaryMinLpa: number;
  salaryMaxLpa: number;
  location: string;
  workMode: WorkMode;
  status: "active" | "paused" | "closed";
  createdAt: string;
}

export interface MatchBreakdown {
  score: number;
  skillMatchPercent: number;
  matchedSkills: string[];
  missingSkills: string[];
  reasons: string[];
}

export interface Invitation {
  id: string;
  jobId: string;
  companyId: string;
  candidateId: string;
  pitchMessage: string;
  offeredSalaryLpa: number;
  matchScore: number;
  matchReasons: string[];
  status: InvitationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface MatchRecord {
  id: string;
  invitationId: string;
  jobId: string;
  companyId: string;
  candidateId: string;
  hiringStage: "Matched" | "Interview Scheduled" | "Offer Extended" | "Hired" | "Closed";
  createdAt: string;
}

export interface MessageItem {
  id: string;
  conversationId: string;
  senderUserId: string;
  senderName: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}

export interface Conversation {
  id: string;
  matchId: string;
  jobTitle: string;
  companyUserId: string;
  companyName: string;
  candidateUserId: string;
  candidateName: string;
  messages: MessageItem[];
  lastMessageAt: string;
}

export interface Interview {
  id: string;
  matchId: string;
  jobId: string;
  companyId: string;
  candidateId: string;
  roundTitle: string;
  scheduledAt: string;
  meetingLink: string;
  status: "Scheduled" | "Completed" | "Rescheduled" | "Cancelled";
  notes?: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  eventType: "invitation" | "match" | "interview" | "profile_update" | "verification" | "message";
  isRead: boolean;
  emailDispatchedNote?: string;
  createdAt: string;
}

export interface ReportAccount {
  id: string;
  reporterUserId: string;
  targetUserId: string;
  targetLabel: string;
  reason: string;
  status: "open" | "reviewed" | "removed" | "dismissed";
  createdAt: string;
}
