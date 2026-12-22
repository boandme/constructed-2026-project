export interface Params {
  /** prevalence (base rate) 0..1 */
  prev: number;
  /** sensitivity: P(positive | condition) */
  sens: number;
  /** specificity: P(negative | no condition) */
  spec: number;
}

export function ppv(p: Params): number {
  const tp = p.prev * p.sens;
  const fp = (1 - p.prev) * (1 - p.spec);
  return tp + fp > 0 ? tp / (tp + fp) : 0;
}

export function npv(p: Params): number {
  const tn = (1 - p.prev) * p.spec;
  const fn = p.prev * (1 - p.sens);
  return tn + fn > 0 ? tn / (tn + fn) : 0;
}

/** Natural frequencies for a population of N (rounded to whole people, totals kept consistent). */
export function naturalFrequencies(p: Params, N = 1000) {
  const sick = Math.round(N * p.prev);
  const well = N - sick;
  const tp = Math.round(sick * p.sens);
  const fn = sick - tp;
  const fp = Math.round(well * (1 - p.spec));
  const tn = well - fp;
  return { N, sick, well, tp, fn, fp, tn, positives: tp + fp, ppvCounted: tp + fp > 0 ? tp / (tp + fp) : 0 };
}

/** Posterior after a second, independent positive test with the same characteristics. */
export function afterSecondPositive(p: Params): number {
  return ppv({ ...p, prev: ppv(p) });
}
