export interface Attempt {
  domain: string;
  /** the learner's estimate, 0..1 */
  guess: number;
  /** the true chance, 0..1 */
  truth: number;
  correct: boolean;
}

/** Gap between estimate and truth in percentage points. */
export const gapPts = (a: Attempt) => Math.round(Math.abs(a.guess - a.truth) * 100);

/**
 * How the learner's gut estimates changed: the first gap against the average of the latest one or two after it.
 * Only first-try predictions count, so it measures intuition, not the worked answer.
 */
export function progress(list: Attempt[]) {
  if (list.length < 2) return null;
  const first = gapPts(list[0]);
  const recent = list.slice(1).slice(-2);
  const latest = Math.round(recent.reduce((s, a) => s + gapPts(a), 0) / recent.length);
  return { first, latest, recent: recent.length, attempts: list.length, closer: latest < first };
}

export type IdeaState = "unseen" | "shaky" | "solid";

/**
 * The results slip a student prints for the teacher: one line per problem, and which ideas are solid,
 * still shaky or not tested yet. Pure, so the printout says exactly what the screen says.
 */
export function resultsSlip(list: (Attempt & { setting: string })[], ideas: { label: string; state: IdeaState }[]) {
  const rows = list.map((a) => ({ setting: a.setting, guess: a.guess, truth: a.truth, gap: gapPts(a), firstTry: a.correct }));
  return {
    rows,
    firstTry: rows.filter((r) => r.firstTry).length,
    solid: ideas.filter((i) => i.state === "solid").map((i) => i.label),
    shaky: ideas.filter((i) => i.state === "shaky").map((i) => i.label),
    untested: ideas.filter((i) => i.state === "unseen").map((i) => i.label),
    progress: progress(list),
  };
}
