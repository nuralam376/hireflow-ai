// Docs-as-code guard: fails CI if the PRD loses a required section
// or a requirement row is malformed. Zero dependencies (Node >= 20).
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export const REQUIRED_SECTIONS = [
  'Problem',
  'Goals',
  'Non-goals',
  'Personas',
  'MVP scope',
  'Functional requirements',
  'Success metrics',
  'Risks',
  'Open questions',
];

export const PRIORITIES = ['Must', 'Should', 'Could', "Won't"];

const REQ_ROW = /^\|\s*(FR-\d{3})\s*\|(.*)\|\s*$/;

/** Returns "## 4. Goals" -> "goals" (numbering and case ignored). */
export function normalizeHeading(text) {
  return text
    .replace(/^\d+(\.\d+)*\.?\s+/, '')
    .trim()
    .toLowerCase();
}

export function findHeadings(markdown) {
  return [...markdown.matchAll(/^#{2,3}\s+(.+?)\s*$/gm)].map((m) =>
    normalizeHeading(m[1]),
  );
}

/** Parses rows like: | FR-001 | Requirement | Persona | Must | */
export function parseRequirements(markdown) {
  const rows = [];
  for (const [index, line] of markdown.split('\n').entries()) {
    const match = REQ_ROW.exec(line.trim());
    if (!match) continue;
    const cells = match[2].split('|').map((c) => c.trim());
    rows.push({
      id: match[1],
      line: index + 1,
      text: cells[0] ?? '',
      persona: cells[1] ?? '',
      priority: cells[2] ?? '',
    });
  }
  return rows;
}

export function checkPrd(markdown) {
  const errors = [];

  const headings = new Set(findHeadings(markdown));
  for (const section of REQUIRED_SECTIONS) {
    if (!headings.has(section.toLowerCase())) {
      errors.push(`Missing section "## ${section}"`);
    }
  }

  const requirements = parseRequirements(markdown);
  if (requirements.length === 0) {
    errors.push('No requirement rows found (expected "| FR-001 | ... |")');
  }

  const seen = new Map();
  for (const req of requirements) {
    if (seen.has(req.id)) {
      errors.push(
        `Duplicate ${req.id} on lines ${seen.get(req.id)} and ${req.line}`,
      );
    }
    seen.set(req.id, req.line);

    if (!PRIORITIES.includes(req.priority)) {
      errors.push(
        `${req.id} (line ${req.line}) has priority "${req.priority}"; use one of ${PRIORITIES.join(', ')}`,
      );
    }
    if (req.text.length < 10) {
      errors.push(`${req.id} (line ${req.line}) description is too short`);
    }
  }

  return { errors, requirements };
}

const isMain = process.argv[1] === fileURLToPath(import.meta.url);

if (isMain) {
  const path = process.argv[2] ?? 'docs/product/prd.md';
  const markdown = await readFile(path, 'utf8');
  const { errors, requirements } = checkPrd(markdown);

  if (errors.length > 0) {
    console.error(`✖ ${path} has ${errors.length} problem(s):`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }

  const byPriority = Object.fromEntries(
    PRIORITIES.map((p) => [p, requirements.filter((r) => r.priority === p).length]),
  );
  console.log(
    `✔ ${path}: ${requirements.length} requirements ${JSON.stringify(byPriority)}`,
  );
}