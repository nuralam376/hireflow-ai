# 2. AI assists, humans decide

- Status: Accepted
- Date: 2026-12-01
- Requirements: FR-008, FR-010, FR-011, FR-012, FR-018

## Context
Hiring is a high-risk use of AI. Models can encode bias, and laws in some
markets (for example the EU AI Act's high-risk category and New York City's
bias-audit rules for automated hiring tools) put obligations on such systems.
Recruiters also need to trust and explain results to candidates.

## Decision
- AI may parse, summarise, score and suggest. It may never change an
  application's stage or send a rejection by itself.
- Every stage change records `actorType` = `user` and the user's id.
- AI outputs always show reasons, and the model and prompt version used.
- Protected attributes are masked before any AI call.
- Candidates see an AI-use notice before applying.

## Consequences
+ Lower legal and ethical risk; easier to explain to tenants and candidates.
+ Clear audit trail of human decisions.
- Recruiters still click to act, so we lose some "full automation" speed.
- We must build reason/explanation UI, not just a score.