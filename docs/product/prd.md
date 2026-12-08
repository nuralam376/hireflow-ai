# HireFlow AI — Product Requirements Document (MVP)

| Field   | Value                                   |
| ------- | --------------------------------------- |
| Status  | Draft v0.1                              |
| Owner   | Nur (Tech Lead)                         |
| Updated | 2026-12-01                              |
| Related | personas.md, user-journeys.md, docs/adr |

## Problem

Small and mid-size companies (50–2,000 employees) still hire with job boards,
email threads and spreadsheets. Recruiters spend most of their day reading
resumes by hand, hiring managers lose track of feedback, and candidates often
hear nothing back. Existing ATS tools are either too expensive or too simple,
and their "AI" is a black box that nobody can explain to a candidate or a
regulator.

## Goals

- G1: A recruiter can go from "new job" to "live career page" in under 10 minutes.
- G2: Median time from application to first human review is under 48 hours.
- G3: AI summaries and match reasons cut recruiter screening time per application by 50%.
- G4: Every AI suggestion is explainable, and every hiring decision is made by a human.
- G5: Zero cross-tenant data leaks.

## Non-goals

- Payroll, HRIS or employee onboarding after "hired".
- Posting jobs to external job boards (LinkedIn, Indeed) in the MVP.
- Hosting video interviews (we link to Meet/Zoom instead).
- Automatic rejection or ranking-based auto-decisions by AI.
- Native mobile apps (the web app must be responsive).

## Personas

Short version below; full profiles live in `personas.md`.

- Org admin — sets up the company workspace, users, roles and billing.
- Recruiter — posts jobs, screens candidates, runs the pipeline.
- Hiring manager — reviews shortlisted candidates, interviews, gives feedback.
- Candidate — finds a job, applies, tracks status, controls their data.

## MVP scope

The MVP is the smallest product that a real 300-person company could use to
hire for 10 open roles, end to end, without spreadsheets:
post job → career page → apply → AI parse and match → pipeline → interview →
feedback → decision → notifications → audit.

### Functional requirements

| ID     | Requirement                                                                 | Persona        | Priority |
| ------ | --------------------------------------------------------------------------- | -------------- | -------- |
| FR-001 | Create an organization (tenant) with a unique slug                          | Org admin      | Must     |
| FR-002 | Invite users by email and assign a role                                     | Org admin      | Must     |
| FR-003 | Sign in with email and password; sessions expire and can be revoked         | Org admin      | Must     |
| FR-004 | Sign in with Google                                                          | Recruiter      | Should   |
| FR-005 | Create, edit, publish and close a job (title, location, type, description)  | Recruiter      | Must     |
| FR-006 | Public career page per tenant listing open jobs                             | Candidate      | Must     |
| FR-007 | Apply to a job with contact details and a PDF/DOCX resume up to 10 MB       | Candidate      | Must     |
| FR-008 | Show a clear AI-use notice before the candidate submits                     | Candidate      | Must     |
| FR-009 | Parse resumes into a structured profile (skills, experience, education)     | Recruiter      | Must     |
| FR-010 | AI match score per application with plain-language reasons                  | Recruiter      | Must     |
| FR-011 | Hide name, photo, age and gender from AI inputs (bias masking)              | Recruiter      | Must     |
| FR-012 | Move an application through stages: applied, screening, interview, offer, hired, rejected | Recruiter | Must |
| FR-013 | Add private notes and @mention teammates on an application                  | Hiring manager | Must     |
| FR-014 | Schedule an interview with time, interviewers and meeting link              | Recruiter      | Must     |
| FR-015 | Submit a structured interview scorecard                                     | Hiring manager | Must     |
| FR-016 | Email notifications for new application, stage change and interview invite | Candidate      | Must     |
| FR-017 | Candidate status page showing current stage of each application             | Candidate      | Should   |
| FR-018 | Immutable audit log of who did what and when, per tenant                    | Org admin      | Must     |
| FR-019 | Candidate can request a copy or deletion of their data                      | Candidate      | Must     |
| FR-020 | Search candidates by keyword and filters (stage, job, skills)               | Recruiter      | Must     |
| FR-021 | Semantic search: "backend engineers with payments experience"              | Recruiter      | Should   |
| FR-022 | AI job-description writer with streaming output                             | Recruiter      | Should   |
| FR-023 | Recruiter copilot that can search, draft outreach and propose interviews    | Recruiter      | Could    |
| FR-024 | Plans and usage-based AI credits with Stripe                                | Org admin      | Should   |
| FR-025 | Bangla language UI                                                          | Candidate      | Could    |
| FR-026 | Post jobs to LinkedIn and Indeed automatically                              | Recruiter      | Won't    |
| FR-027 | Two-way calendar sync with Google and Outlook                               | Recruiter      | Won't    |

### Non-functional requirements (summary)

Detailed in Lesson 2. Targets: 2,000 tenants, 100k open jobs, 5M candidate
profiles, 50k applications/day, p95 API latency < 300 ms, 99.9% availability.

## Success metrics

| Metric                                          | Target (90 days after launch) |
| ----------------------------------------------- | ----------------------------- |
| Time from job created to published (median)     | < 10 minutes                  |
| Application to first human review (median)     | < 48 hours                    |
| Apply form completion rate                      | > 70%                         |
| Recruiter acceptance of AI resume parse fields  | > 90% unchanged               |
| Weekly active recruiters per paying tenant      | ≥ 2                           |

Guardrail metrics (must not get worse): candidate complaints about AI,
selection-rate gap between groups in bias audits, AI cost per application.

## Risks

| Risk                                        | Impact | Mitigation                                                         |
| ------------------------------------------- | ------ | ------------------------------------------------------------------ |
| AI is biased against a group of candidates  | High   | Mask protected attributes, human decides, regular bias audits      |
| One tenant sees another tenant's data       | High   | tenant_id on every row and query, tests that try to cross tenants  |
| Resume files carry malware                  | Medium | Type and size checks, malware-scan hook, never execute uploads     |
| LLM costs grow faster than revenue          | Medium | Per-tenant token tracking, caching, cheaper models for easy tasks |
| Spam or bot applications                    | Medium | Rate limits, captcha on public apply form                          |
| Hiring AI rules change (EU AI Act etc.)     | Medium | Explainability, audit log and human-in-the-loop from day one       |

## Open questions

- OQ-1: Do tenants need custom domains for career pages (jobs.acme.com) in the MVP?
- OQ-2: Do any tenants require data to stay in a specific region?
- OQ-3: Price per seat, per open job, or per AI credit? (decide in billing lesson)
- OQ-4: How long do we keep rejected candidates' data by default?