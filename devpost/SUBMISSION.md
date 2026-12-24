# Project name
PosiTrue

# Tagline
A test catches 90% of cancers and you test positive. What's the chance you have cancer? PosiTrue spots the mistake behind your guess, then has you count people to see why.

# About the project

## Inspiration
In a screening programme where 1% of people have a cancer, a test that catches 90% of cancers and clears 91% of healthy people gives a positive result that is right only about 9% of the time. Most people guess around 90%. So do many doctors: when Hoffrage and Gigerenzer (Academic Medicine, 1998) asked 48 physicians for the positive predictive value of four diagnostic tests, they were correct in **only 10% of cases** when the information was given as probabilities. When the *same* information was given as natural frequencies (counts of people), that rose to **46%**.

That gap matters for everyone who gets a screening result, reads a health headline, or sits on a jury. And it's a perfect example of the difference between getting an answer and understanding it. Quiz apps tell you that 90% is wrong. They don't tell you *why your brain said 90%*, and they don't give you a way of thinking that keeps working on the next problem.

## What it does
PosiTrue is an interactive lesson built around **predict → observe → explain → transfer**:
1. **Predict.** You read a short scenario with the usual probability numbers (how common the condition is, how often the test catches it, how often it correctly clears people) and commit to a gut estimate.
2. **Diagnose.** Your estimate is compared with the answer each common misconception would produce:
   - confusing sensitivity with the chance of having the condition (the inverse fallacy);
   - trusting the test's accuracy alone;
   - forgetting to divide by all positives;
   - answering with the base rate.

   You get feedback for *your* mistake, not a generic "incorrect".
3. **Observe by counting.** The same numbers become 1,000 people, in a frequency tree and an icon array. *You* count how many test positive and how many of those really have the condition, and the app checks your counts with hints. Then it shows the share: "9 of the 98 positives really have the cancer: about 9.2%."
4. **Explain.** You pick the explanation that fits what you counted. Wrong choices send you back to the picture.
5. **Transfer.** The next problem is in a new setting: a rapid antigen test, a workplace drug screen, newborn screening, the same test in a specialist clinic where the condition is common, a spam filter, and two positive tests in a row.
6. **Understanding map instead of a score.** A sidebar tracks *ideas* ("how common the condition is matters", "divide by everyone who tested positive", and so on) as not yet seen, shaky or solid. An idea becomes solid only after correct first-try predictions in two different settings.
   Below it, every prediction is listed as "you said 90% · really 9.2%", and a line tracks how far the gut estimate is from the truth before any picture is shown: for example, a gut answer of 90% on the cancer-screening problem is 81 points off, and a right first try on the next problem shows 0. That is the evidence that the intuition changed, not just the worked answer.
7. **Sandbox.** Sliders for prevalence, sensitivity and specificity regroup 1,000 people live, with a curve showing how the same test's positive results become more trustworthy as the condition becomes more common.
8. **For teachers.** A page explains the design, the misconception signatures and the tolerance bands, and gives classroom suggestions.

## How it builds real understanding (not just scores)
- **Prediction before instruction** exposes the student's existing model so it can be confronted, instead of being covered over by a formula.
- **Diagnosis targets the specific misconception.** Inverse fallacy and base-rate neglect need different explanations.
- **Counting rather than being told.** Natural frequencies make the base rate visible, which is the representation Hoffrage and Gigerenzer found most helpful, and the student does the counting.
- **Transfer across settings, including twists** (a high-prevalence clinic, a second test), separates understanding from memorising one answer.
- **No points, no streak pressure.** The feedback is about ideas.

## How we built it
I built it as a Next.js (App Router, TypeScript) app with Tailwind CSS. A small handler (`/api/diagnose`) does the misconception matching and returns natural frequencies, including the two-stage update for repeated tests. The frequency tree, icon array and prevalence curve are custom SVG. The logic lives in small, tested modules:
- `bayes.ts`: PPV, NPV, consistent natural frequencies, and a second test;
- `misconceptions.ts`: signature answers with tolerance bands and targeted feedback;
- `scenarios.ts`: seven illustrative scenarios across six settings.

Automated tests (Vitest) check the maths (the screening PPV is about 9.2%, frequencies add up to 1,000, PPV rises with prevalence, a second positive updates from the first posterior), recognition of each misconception signature, and that the scenarios keep the signatures well separated.

## Challenges we ran into
- **Telling misconceptions apart.** In some scenarios two wrong answers land very close together. For example, with a 1% base rate, "base rate" and "forgot to divide" are both near 1%. I chose scenarios and tolerance bands so the main signatures stay separable, and added a test for it.
- **Rounding to whole people.** Natural frequencies must add up exactly (people can't be fractions), so I round within each branch and keep totals consistent.
- **Wording.** "Has the cancer" and "is infected" need different grammar for plural people. Small slips like "people who has" undermine trust, so every sentence is generated from the scenario's phrasing and checked in screenshots.
- **The second-test twist.** Students who've just learned "it's only 9%" often stop there. The repeat-test problem makes them update again, from about 9% to about 50%, which shows reasoning rather than a memorised number.

## Accomplishments that we're proud of
- A complete predict–diagnose–count–explain–transfer loop that runs in minutes.
- Misconception-specific feedback driven by each misconception's own mathematical signature.
- An understanding map that rewards transfer across settings, not repetition.

## What I learned
- Why the inverse fallacy and base-rate neglect are so persistent, and how much a representation (counts of people) changes reasoning.
- How to design feedback that responds to a specific wrong idea.
- How to design for transfer: same structure, different surface.

## What's next
- A classroom mode where the teacher sees a live, anonymous misconception distribution for the class.
- Short free-text explanations, with simple keyword matching to spot partial understanding.
- More twists: false negatives and reassurance, changing thresholds, and reading screening statistics in the news.

# Built with
Next.js, React, TypeScript, Tailwind CSS, Node.js, SVG, Vitest, Playwright, GitHub Pages

# References
1. Hoffrage U, Gigerenzer G. Using natural frequencies to improve diagnostic inferences. Academic Medicine. 1998. PMID 9609869.
2. Hoffrage U, Lindsey S, Hertwig R, Gigerenzer G. Communicating statistical information. Science. 2000. PMID 11188724.

# Links
- GitHub: https://github.com/boandme/positrue
- Website: https://boandme.github.io/positrue/
