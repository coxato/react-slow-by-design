import type { ApiSettings } from './api/config';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export interface ExerciseMeta {
  /** Module number + letter, e.g. `2a`. The capstone uses `capstone`. */
  id: string;
  module: number;
  /** Kebab-case; the folder is `<id>-<slug>`. */
  slug: string;
  /** Visible. Describe the symptom, never the fix. */
  title: string;
  /** Visible. One or two sentences about the symptom. */
  summary: string;
  /**
   * Visible as step 1 of "Your task". One or two sentences: what to do on the
   * screen and which HUD panel to watch. Symptom only, never the fix.
   * `**bold**` and `code` work.
   */
  tryIt: string;
  difficulty: Difficulty;
  minutes: number;
  /** Visible on the home page. The area, never the fix. */
  tags: string[];
  /** `mixed`: some goals are checked by hand with the HUD. */
  verification: 'automated' | 'mixed';
  /** Exercise ids worth knowing first. Knowledge only, never code dependencies. */
  helpfulToKnow: string[];
  /** API defaults for this exercise. */
  api: ApiSettings;
}

export interface SolutionMeta {
  title: string;
  summary: string;
  /** Position in the HUD picker. Lower comes first. Default: folder name order. */
  order?: number;
}

/** Use in `meta.ts`: `export default defineExercise({ … })`. */
export function defineExercise(meta: ExerciseMeta): ExerciseMeta {
  return meta;
}

/** Use in `solutions/<approach>/meta.ts`. */
export function defineSolution(meta: SolutionMeta): SolutionMeta {
  return meta;
}

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export const DIFFICULTY_ICON: Record<Difficulty, string> = {
  beginner: '🟢',
  intermediate: '🟡',
  advanced: '🔴',
};

/** Returns a list of problems with a meta (empty = valid). Used by smoke tests. */
export function validateExerciseMeta(meta: ExerciseMeta, folderName: string, moduleFolderName: string): string[] {
  const problems: string[] = [];
  if (!/^\d[a-z]$/.test(meta.id)) problems.push(`id "${meta.id}" must look like "2a"`);
  if (folderName !== `${meta.id}-${meta.slug}`) problems.push(`folder "${folderName}" must be "${meta.id}-${meta.slug}"`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(meta.slug)) problems.push(`slug "${meta.slug}" must be kebab-case`);
  if (String(meta.module) !== meta.id[0]) problems.push(`module ${meta.module} does not match id ${meta.id}`);
  if (Number.parseInt(moduleFolderName, 10) !== meta.module) problems.push(`module folder "${moduleFolderName}" does not match module ${meta.module}`);
  if (!meta.title.trim()) problems.push('title is empty');
  if (!meta.summary.trim()) problems.push('summary is empty');
  if (!meta.tryIt?.trim()) problems.push('tryIt is empty');
  if (!['beginner', 'intermediate', 'advanced'].includes(meta.difficulty)) problems.push(`difficulty "${meta.difficulty}" is not valid`);
  if (!(meta.minutes >= 10 && meta.minutes <= 120)) problems.push(`minutes ${meta.minutes} is out of range`);
  if (meta.tags.length === 0) problems.push('tags are empty');
  if (!['automated', 'mixed'].includes(meta.verification)) problems.push(`verification "${meta.verification}" is not valid`);
  for (const id of meta.helpfulToKnow) if (!/^\d[a-z]$/.test(id)) problems.push(`helpfulToKnow "${id}" is not an exercise id`);
  if (!(meta.api.errorRate >= 0 && meta.api.errorRate <= 1)) problems.push('api.errorRate must be between 0 and 1');
  return problems;
}
