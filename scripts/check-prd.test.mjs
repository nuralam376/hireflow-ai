import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  REQUIRED_SECTIONS,
  checkPrd,
  normalizeHeading,
  parseRequirements,
} from './check-prd.mjs';

const allSections = REQUIRED_SECTIONS.map((s) => `## ${s}\n`).join('\n');

test('normalizeHeading strips numbering and case', () => {
  assert.equal(normalizeHeading('4.1 Functional requirements'), 'functional requirements');
  assert.equal(normalizeHeading('Goals'), 'goals');
});

test('parseRequirements reads id, text, persona and priority', () => {
  const rows = parseRequirements('| FR-001 | Recruiter can create a job | Recruiter | Must |');
  assert.deepEqual(rows, [
    { id: 'FR-001', line: 1, text: 'Recruiter can create a job', persona: 'Recruiter', priority: 'Must' },
  ]);
});

test('a complete PRD passes', () => {
  const md = `${allSections}\n| FR-001 | Recruiter can create a job | Recruiter | Must |`;
  assert.deepEqual(checkPrd(md).errors, []);
});

test('reports a missing section', () => {
  const md = allSections.replace('## Non-goals\n', '') + '\n| FR-001 | Recruiter can create a job | Recruiter | Must |';
  assert.deepEqual(checkPrd(md).errors, ['Missing section "## Non-goals"']);
});

test('reports duplicate ids and invalid priority', () => {
  const md = `${allSections}
| FR-001 | Recruiter can create a job | Recruiter | Must |
| FR-001 | Candidate can apply to a job | Candidate | Maybe |`;
  const { errors } = checkPrd(md);
  assert.equal(errors.length, 2);
  assert.match(errors[0], /Duplicate FR-001/);
  assert.match(errors[1], /priority "Maybe"/);
});

test('the real PRD in docs/product passes', async () => {
  const md = await readFile(new URL('../docs/product/prd.md', import.meta.url), 'utf8');
  const { errors, requirements } = checkPrd(md);
  assert.deepEqual(errors, []);
  assert.ok(requirements.length >= 20, 'expected at least 20 requirements');
});