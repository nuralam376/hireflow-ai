# User journeys

| ID | Journey                                  | Persona          | Requirements                 |
| -- | ---------------------------------------- | ---------------- | ---------------------------- |
| J1 | Set up a company workspace               | Org admin        | FR-001, FR-002, FR-003       |
| J2 | Apply to a job                           | Candidate        | FR-006, FR-007, FR-008, FR-016 |
| J3 | Post a job and screen applicants         | Recruiter        | FR-005, FR-009–FR-012, FR-020 |
| J4 | Interview and decide                     | Hiring manager   | FR-013, FR-014, FR-015       |
| J5 | Request my data or its deletion          | Candidate        | FR-019                       |

## J2 — Candidate applies to a job

```mermaid
journey
  title J2 — Candidate applies to a job
  section Discover
    Finds job on career page: 4: Candidate
    Reads job details: 4: Candidate
  section Apply
    Fills contact details: 3: Candidate
    Uploads resume: 3: Candidate
    Reads AI-use notice: 3: Candidate
    Submits application: 5: Candidate
  section After
    Gets confirmation email: 5: Candidate, System
    Checks status page: 4: Candidate
```

Moments that matter: resume upload on mobile (score 3) and silence after
applying. Both are design priorities.

## J3 — Recruiter screens applicants

1. Recruiter opens the job's pipeline and sees new applications with AI match score and reasons.
2. Opens one: parsed profile, masked AI summary, original resume side by side.
3. Clicks "Move to screening" or "Reject" — the AI never does this alone.
4. Candidate gets an email; the action is written to the audit log.

## Application stages

```mermaid
stateDiagram-v2
  [*] --> applied
  applied --> screening
  screening --> interview
  interview --> offer
  offer --> hired
  applied --> rejected
  screening --> rejected
  interview --> rejected
  offer --> rejected
  hired --> [*]
  rejected --> [*]
```