import type { Dossier, UpscPaper } from '../types/dossier';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  suggestedFilename: string;
  parsedDossier?: Dossier;
}

const VALID_PAPERS: UpscPaper[] = ['Essay', 'GS-1', 'GS-2', 'GS-3', 'GS-4'];

export function createSafeDossierSlug(
  paper: UpscPaper,
  year: number,
  title: string
): string {
  const cleanPaper = paper.toLowerCase().replace(/[^a-z0-9]+/g, '');
  const stopWords = new Set([
    'the',
    'and',
    'for',
    'with',
    'that',
    'this',
    'what',
    'discuss',
    'examine',
    'comment',
    'explain',
    'analyze',
    'whether',
    'role',
    'of',
    'in',
    'on',
    'to',
    'is',
    'are',
    'a',
    'an',
  ]);
  const tokens = title
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 0 && !stopWords.has(w))
    .slice(0, 6);

  // Deterministic 4-char FNV-1a hash prevents collisions on long official questions
  let hash = 0x811c9dc5;
  for (let i = 0; i < title.length; i += 1) {
    hash ^= title.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  const shortHash = (hash >>> 0).toString(36).slice(0, 4);

  const body = tokens.length > 0 ? tokens.join('-') : 'pyq';
  return `${cleanPaper}-${year}-${body}-${shortHash}`;
}

export function validateMermaidFlowchart(code: string): string[] {
  const errors: string[] = [];
  const lines = code
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0 || !lines[0].startsWith('flowchart ')) {
    errors.push('Mermaid code must start with "flowchart TD" or "flowchart LR".');
    return errors;
  }

  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (
      line.startsWith('%%') ||
      line.startsWith('subgraph') ||
      line === 'end'
    ) {
      continue;
    }

    const parts = line.includes('-->')
      ? line.split('-->').map((p) => p.trim())
      : [line];

    if (line.includes('-->') && (parts.length !== 2 || !parts[0] || !parts[1])) {
      errors.push(`Line ${i + 1}: Invalid arrow syntax "${line}".`);
      continue;
    }

    for (const part of parts) {
      if (part.includes('[')) {
        const match = part.match(/^([A-Za-z0-9_]+)\[([^\[\]]+)\]$/);
        if (!match) {
          errors.push(
            `Line ${i + 1}: Node "${part}" must use alphanumeric ID and single [...] brackets.`
          );
        } else if (/[()"']/.test(match[2])) {
          errors.push(
            `Line ${i + 1}: Remove quotes or parentheses inside node label "${part}" to prevent Mermaid parser errors.`
          );
        }
      } else if (!/^[A-Za-z0-9_]+$/.test(part)) {
        errors.push(`Line ${i + 1}: Bare node ID "${part}" must be alphanumeric.`);
      }
    }
  }

  return errors;
}

export function validateDossierJson(
  rawInput: string,
  existingDossiers: Dossier[]
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  let data: unknown;
  try {
    const cleaned = rawInput
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '');
    data = JSON.parse(cleaned);
  } catch (err) {
    return {
      valid: false,
      errors: [
        `Invalid JSON syntax: ${err instanceof Error ? err.message : 'Unable to parse'}`,
      ],
      warnings: [],
      suggestedFilename: 'dossier.json',
    };
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return {
      valid: false,
      errors: ['Root JSON value must be an object.'],
      warnings: [],
      suggestedFilename: 'dossier.json',
    };
  }

  const d = data as Partial<Dossier>;

  const requiredStringFields: Array<keyof Dossier> = [
    'id',
    'slug',
    'title',
    'theme',
    'themeSlug',
    'seoDescription',
    'publishedAt',
  ];
  for (const field of requiredStringFields) {
    if (typeof d[field] !== 'string' || !(d[field] as string).trim()) {
      errors.push(`Missing or empty string field "${field}".`);
    }
  }

  if (typeof d.year !== 'number' || d.year < 2013 || d.year > 2030) {
    errors.push('Field "year" must be a valid UPSC Mains year (2013–2030).');
  }

  if (!d.paper || !VALID_PAPERS.includes(d.paper)) {
    errors.push(`Field "paper" must be one of: ${VALID_PAPERS.join(', ')}.`);
  }

  if (!Array.isArray(d.theHook) || d.theHook.length === 0) {
    errors.push('Field "theHook" must contain at least 1 verified hook item.');
  }

  if (
    !Array.isArray(d.multiDimensionalAnalysis) ||
    d.multiDimensionalAnalysis.length < 3
  ) {
    errors.push(
      'Field "multiDimensionalAnalysis" must contain at least 3 paper-relevant analytical dimensions.'
    );
  }

  if (
    !Array.isArray(d.counterArgumentsAndNuance) ||
    d.counterArgumentsAndNuance.length < 1
  ) {
    errors.push(
      'Field "counterArgumentsAndNuance" must contain at least 1 balanced counter-argument.'
    );
  }

  if (
    !d.wayForward ||
    typeof d.wayForward.synthesisStatement !== 'string' ||
    !Array.isArray(d.wayForward.pillars) ||
    d.wayForward.pillars.length < 2
  ) {
    errors.push(
      'Field "wayForward" requires a synthesisStatement and at least 2 actionable pillars.'
    );
  }

  if (
    !Array.isArray(d.toppersUnderlineBox) ||
    d.toppersUnderlineBox.length < 4
  ) {
    errors.push(
      'Field "toppersUnderlineBox" must contain at least 4 high-yield recall items.'
    );
  }

  if (!d.visualMindMap || typeof d.visualMindMap.mermaidCode !== 'string') {
    errors.push('Field "visualMindMap.mermaidCode" is required.');
  } else {
    errors.push(...validateMermaidFlowchart(d.visualMindMap.mermaidCode));
  }

  // Duplicate & collision detection against existing corpus
  const normalizedTitle = (d.title ?? '').trim().toLowerCase();
  const duplicateSlug = existingDossiers.find((ex) => ex.slug === d.slug);
  const duplicateId = existingDossiers.find((ex) => ex.id === d.id);
  const duplicateTitle = existingDossiers.find(
    (ex) => ex.title.trim().toLowerCase() === normalizedTitle && normalizedTitle.length > 0
  );

  if (duplicateSlug) {
    errors.push(`Duplicate slug "${d.slug}" already exists in the repository.`);
  }
  if (duplicateId) {
    errors.push(`Duplicate ID "${d.id}" already exists in the repository.`);
  }
  if (duplicateTitle) {
    warnings.push(
      `A dossier with this exact question title already exists (${duplicateTitle.id}).`
    );
  }

  if (!d.sources || d.sources.length === 0) {
    warnings.push(
      'Consider adding a "sources" array listing verified official URLs/reports.'
    );
  }

  const suggestedSlug =
    typeof d.slug === 'string' && d.slug.trim()
      ? d.slug.trim()
      : d.paper && d.year && d.title
      ? createSafeDossierSlug(d.paper, d.year, d.title)
      : 'new-dossier';

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    suggestedFilename: `${suggestedSlug}.json`,
    parsedDossier: errors.length === 0 ? (d as Dossier) : undefined,
  };
}
