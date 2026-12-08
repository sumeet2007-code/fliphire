import { CandidateProfile, JobOpening, MatchBreakdown } from "@/types";

/**
 * Deterministic Smart Candidate Matching Engine
 * Calculates compatibility (0–100) from actual candidate & job records.
 * Never uses random values.
 *
 * Weights:
 * - Technical skill similarity: 40 pts
 * - Years of experience fit: 20 pts
 * - Salary compatibility (INR LPA): 15 pts
 * - Job role relevance: 10 pts
 * - Location & Work mode compatibility: 10 pts
 * - Educational qualification: 5 pts
 */
export function calculateCandidateJobMatch(
  candidate: CandidateProfile,
  job: JobOpening
): MatchBreakdown {
  const reasons: string[] = [];

  // 1. Technical Skill Similarity (40 pts)
  const candSkillsLower = candidate.skills.map((s) => s.trim().toLowerCase());
  const reqSkills = job.requiredSkills.map((s) => s.trim()).filter(Boolean);
  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const req of reqSkills) {
    const reqLow = req.toLowerCase();
    const isHit = candSkillsLower.some(
      (cs) => cs === reqLow || cs.includes(reqLow) || reqLow.includes(cs)
    );
    if (isHit) matchedSkills.push(req);
    else missingSkills.push(req);
  }

  const skillRatio = reqSkills.length > 0 ? matchedSkills.length / reqSkills.length : 1;
  const skillScore = Math.round(skillRatio * 40);
  const skillMatchPercent = Math.round(skillRatio * 100);
  if (matchedSkills.length > 0) {
    reasons.push(`Matches ${matchedSkills.length}/${reqSkills.length} required skills (${matchedSkills.join(", ")})`);
  }

  // 2. Experience Fit (20 pts)
  let expScore = 0;
  const exp = candidate.yearsOfExperience;
  if (exp >= job.minExperienceYears && exp <= job.maxExperienceYears) {
    expScore = 20;
    reasons.push(`Experience (${exp} yrs) fits ${job.minExperienceYears}–${job.maxExperienceYears} yrs requirement`);
  } else if (exp > job.maxExperienceYears && exp <= job.maxExperienceYears + 2) {
    expScore = 16;
    reasons.push(`Senior experience (${exp} yrs) exceeds ${job.maxExperienceYears} yrs ceiling slightly`);
  } else if (exp >= job.minExperienceYears - 1 && exp < job.minExperienceYears) {
    expScore = 12;
    reasons.push(`Close to minimum experience (${exp} vs ${job.minExperienceYears} yrs)`);
  } else {
    expScore = 4;
  }

  // 3. Salary Compatibility in LPA (15 pts)
  let salaryScore = 0;
  const overlapsSalary =
    candidate.expectedSalaryMinLpa <= job.salaryMaxLpa &&
    candidate.expectedSalaryMaxLpa >= job.salaryMinLpa;

  if (overlapsSalary) {
    salaryScore = 15;
    reasons.push(
      `Expected ₹${candidate.expectedSalaryMinLpa}–${candidate.expectedSalaryMaxLpa} LPA aligns with budget (₹${job.salaryMinLpa}–${job.salaryMaxLpa} LPA)`
    );
  } else if (candidate.expectedSalaryMinLpa <= job.salaryMaxLpa * 1.15) {
    salaryScore = 8;
    reasons.push(`Salary expectation slightly above range (negotiable gap)`);
  }

  // 4. Job Role Relevance (10 pts)
  let roleScore = 0;
  const jobTitleLow = job.title.toLowerCase();
  const roleHit = candidate.preferredRoles.some((r) => {
    const rTokens = r.toLowerCase().split(/\s+/);
    return rTokens.some((tok) => tok.length > 2 && jobTitleLow.includes(tok));
  });
  if (roleHit) {
    roleScore = 10;
    reasons.push(`Target role matches "${job.title}"`);
  } else {
    roleScore = 4;
  }

  // 5. Location & Work Mode (10 pts)
  let locModeScore = 0;
  const jobLocLow = job.location.toLowerCase();
  const candPrefLocLow = candidate.preferredWorkLocation.toLowerCase();
  const candCurrLocLow = candidate.currentLocation.toLowerCase();

  if (
    job.workMode === "Remote" ||
    candPrefLocLow.includes("pan-india") ||
    candPrefLocLow.includes(jobLocLow) ||
    jobLocLow.includes(candPrefLocLow) ||
    candCurrLocLow.includes(jobLocLow)
  ) {
    locModeScore += 5;
    reasons.push(`Location compatible (${job.location})`);
  }

  if (
    candidate.workModePreference === "Flexible" ||
    candidate.workModePreference === job.workMode
  ) {
    locModeScore += 5;
    reasons.push(`Work mode compatible (${job.workMode})`);
  }

  // 6. Educational Qualification (5 pts)
  let eduScore = 5;
  const eduLow = job.educationRequirement.toLowerCase();
  const candEduLow = candidate.highestQualification.toLowerCase();
  if (
    eduLow.includes("any") ||
    candEduLow.includes("b.tech") ||
    candEduLow.includes("b.e") ||
    candEduLow.includes("m.tech") ||
    candEduLow.includes("mca") ||
    candEduLow.includes("mba") ||
    candEduLow.includes(eduLow)
  ) {
    eduScore = 5;
  } else {
    eduScore = 3;
  }

  const total = Math.min(
    100,
    Math.max(0, skillScore + expScore + salaryScore + roleScore + locModeScore + eduScore)
  );

  return {
    score: total,
    skillMatchPercent,
    matchedSkills,
    missingSkills,
    reasons,
  };
}

export function calculateProfileCompletion(c: Partial<CandidateProfile>): number {
  const checks = [
    Boolean(c.fullName?.trim()),
    Boolean(c.email?.trim()),
    Boolean(c.phoneNumber?.trim()),
    Boolean(c.currentLocation?.trim()),
    Boolean(c.highestQualification?.trim()),
    Boolean(c.collegeUniversity?.trim()),
    Boolean(c.graduationYear),
    Boolean(c.skills && c.skills.length > 0),
    c.yearsOfExperience !== undefined,
    Boolean(c.expectedSalaryMaxLpa),
    Boolean(c.preferredRoles && c.preferredRoles.length > 0),
    Boolean(c.shortIntro?.trim()),
    Boolean(c.resumeFileName?.trim()),
    Boolean(c.linkedinUrl?.trim() || c.portfolioUrl?.trim()),
  ];
  const passed = checks.filter(Boolean).length;
  return Math.round((passed / checks.length) * 100);
}
