# PosiTrue: what does a positive test really mean?

## Problem
Most people, including doctors, misjudge what a positive medical test means. Asked for the positive predictive value
(PPV) of four diagnostic tests, 48 physicians got it right in only 10% of cases when the information was given as
probabilities, and in 46% when the same information was given as natural frequencies (Hoffrage & Gigerenzer, Acad
Med 1998, PMID 9609869; see also Hoffrage et al., Science 2000, PMID 11188724). The classic errors are confusing
sensitivity with PPV (the "inverse fallacy") and ignoring how rare the condition is (base-rate neglect).

Quiz apps grade the final number. They don't find *which* mistake a student is making, and they don't build the
mental model (counting people) that fixes it.

## Solution
An EdTech app built on predict → observe → explain:
1. **Predict:** a scenario in probability format (prevalence, sensitivity, specificity); the student estimates the chance
   that a person who tests positive has the condition.
2. **Diagnose:** the answer is matched to the signature of common misconceptions (answer ≈ sensitivity → inverse
   fallacy; ≈ 1 − false-positive rate; ≈ prevalence × sensitivity → joint/forgot to divide; others).
3. **Observe:** the same numbers as natural frequencies, as a frequency tree and a 1,000-person icon array where the
   student clicks to count the true and false positives themselves.
4. **Explain:** the student picks or types the reason; feedback targets their specific misconception.
5. **Transfer:** new domains (cancer screening, rapid antigen test, workplace drug test, spam filter, airport screening)
   and twists (a second test, changed prevalence), until they show mastery across two domains without help.
6. **Understanding map:** which ideas are solid and which misconceptions still appear, not a score.
7. **Sandbox:** sliders show how PPV depends on prevalence.

## Ideas considered
PosiTrue (chosen); circuit-intuition simulator; fraction number-line tutor; evolution misconceptions POE;
chemistry stoichiometry with particles; physics free-body diagram checker; historical causation map builder;
essay-argument mapping tool.

## Scoring (0-10; real understanding, novelty, polish, impact)
| Idea | Understanding | Novelty | Polish feasible | Impact | Mean |
|---|---|---|---|---|---|
| PosiTrue | 9 | 8 | 9 | 9 | **8.75** |
| Circuit intuition | 9 | 6 | 7 | 7 | 7.25 |
| Evolution POE | 8 | 6 | 8 | 7 | 7.25 |
| Free-body checker | 8 | 7 | 6 | 7 | 7.0 |

## Critique and refinement
R1 "Misconception detection by number is fragile." → use tolerance bands around each signature value; require
the explanation step to confirm; scenarios chosen so the signatures are well separated.
R2 "Natural frequencies are already known; just a calculator." → the student does the counting (click-to-count),
then must transfer without the tree.
R3 "Illustrative numbers could be mistaken for real test performance." → all scenarios marked illustrative.

## Final scope
Next.js + TS + Tailwind. `/` landing, `/learn` POE loop, `/sandbox`, `/teachers` (how it works). `lib/bayes.ts`,
`lib/misconceptions.ts`, `lib/scenarios.ts` tested; API `POST /api/diagnose`, `GET /api/scenario`.
