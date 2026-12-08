import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import path from "node:path";

const PORT = 3099;
const BASE = `http://127.0.0.1:${PORT}`;

const PAGES = [
  "/",
  "/login",
  "/register/candidate",
  "/register/company",
  "/onboarding/candidate",
  "/onboarding/company",
  "/dashboard/candidate",
  "/dashboard/company",
  "/discover",
  "/jobs",
  "/candidates/cand-1",
  "/companies/comp-1",
  "/invitations",
  "/matches",
  "/messages",
  "/interviews",
  "/notifications",
  "/settings",
  "/admin",
];

async function waitForServer(timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE}/api/health`);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Server did not become ready on ${BASE} within ${timeoutMs}ms`);
}

async function run() {
  const nextBin = path.resolve("node_modules/next/dist/bin/next");
  const server = spawn(process.execPath, [nextBin, "start", "-p", String(PORT), "-H", "127.0.0.1"], {
    stdio: ["ignore", "pipe", "pipe"],
  });

  try {
    await waitForServer();

    console.log(`Verifying all 19 FLIPHIRE pages on ${BASE}...`);
    for (const route of PAGES) {
      const res = await fetch(`${BASE}${route}`);
      assert.equal(res.status, 200, `Expected 200 on ${route}, got ${res.status}`);
    }
    console.log("✓ All 19 pages returned HTTP 200");

    const health = await fetch(`${BASE}/api/health`);
    assert.equal(health.status, 200);
    console.log("✓ /api/health returned HTTP 200");

    const idealCandidate = {
      id: "cand-test-1",
      userId: "u1",
      fullName: "Rohan Test",
      email: "rohan@test.in",
      phoneNumber: "+91 98000 00001",
      avatarUrl: "",
      currentLocation: "Bengaluru",
      highestQualification: "B.Tech CS",
      collegeUniversity: "NIT",
      graduationYear: 2021,
      skills: ["React", "Node.js", "SQL"],
      yearsOfExperience: 4,
      employmentStatus: "Open to Offers",
      expectedSalaryMinLpa: 18,
      expectedSalaryMaxLpa: 22,
      preferredRoles: ["Full-Stack Engineer"],
      preferredWorkLocation: "Bengaluru",
      workModePreference: "Hybrid",
      shortIntro: "Test",
      isAvailable: true,
      profileVisible: true,
      profileViews: 0,
      createdAt: new Date().toISOString(),
    };

    const job = {
      id: "job-test-1",
      companyId: "comp-1",
      title: "Full-Stack Engineer",
      description: "React Node SQL role",
      requiredSkills: ["React", "Node.js", "SQL"],
      minExperienceYears: 3,
      maxExperienceYears: 5,
      educationRequirement: "B.Tech",
      salaryMinLpa: 18,
      salaryMaxLpa: 24,
      location: "Bengaluru",
      workMode: "Hybrid",
      status: "active",
      createdAt: new Date().toISOString(),
    };

    const highMatchRes = await fetch(`${BASE}/api/matching`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ candidate: idealCandidate, job }),
    });
    assert.equal(highMatchRes.status, 200);
    const highMatch = await highMatchRes.json();
    assert.equal(highMatch.score, 100, `Expected 100% match, got ${highMatch.score}`);
    assert.equal(highMatch.skillMatchPercent, 100);
    console.log(`✓ Ideal candidate/job compatibility score = ${highMatch.score}%`);

    const lowCandidate = {
      ...idealCandidate,
      skills: ["COBOL"],
      yearsOfExperience: 0,
      expectedSalaryMinLpa: 45,
      expectedSalaryMaxLpa: 55,
      preferredRoles: ["Hardware Technician"],
      currentLocation: "Jaipur",
      preferredWorkLocation: "Jaipur",
      workModePreference: "On-site",
    };
    const lowMatchRes = await fetch(`${BASE}/api/matching`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ candidate: lowCandidate, job }),
    });
    const lowMatch = await lowMatchRes.json();
    assert.ok(lowMatch.score < 30, `Expected low match < 30%, got ${lowMatch.score}`);
    console.log(`✓ Low-fit candidate compatibility score = ${lowMatch.score}%`);

    const rCand = await fetch(`${BASE}/api/invitations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jobId: "job-1",
        candidateId: "cand-2",
        actorRole: "candidate",
        companyVerified: true,
        existingPairs: [],
      }),
    });
    assert.equal(rCand.status, 403);

    const rUnver = await fetch(`${BASE}/api/invitations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jobId: "job-1",
        candidateId: "cand-2",
        actorRole: "company",
        companyVerified: false,
        existingPairs: [],
      }),
    });
    assert.equal(rUnver.status, 403);

    const rDup = await fetch(`${BASE}/api/invitations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jobId: "job-1",
        candidateId: "cand-1",
        actorRole: "company",
        companyVerified: true,
        existingPairs: ["job-1:cand-1"],
      }),
    });
    assert.equal(rDup.status, 409);

    const rOk = await fetch(`${BASE}/api/invitations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jobId: "job-1",
        candidateId: "cand-3",
        actorRole: "company",
        companyVerified: true,
        existingPairs: ["job-1:cand-1"],
      }),
    });
    assert.equal(rOk.status, 200);
    console.log("✓ Server invitation guards passed (403 candidate, 403 unverified, 409 duplicate, 200 valid)");
  } finally {
    server.kill();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
