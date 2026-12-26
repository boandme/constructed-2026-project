# PosiTrue

**Live site: https://boandme.github.io/positrue/**

A test catches 90% of cancers. You test positive. What is the chance you have cancer? Most people say about 90%; in a screening programme
where 1% have the cancer, it is about 9%. PosiTrue is an interactive lesson on that question for high school and college statistics and
biology classes, and their teachers.

![The screening programme as 1,000 people: 9 of 98 positives really have the cancer](docs/screenshots/01-landing.png)

## How it works

Each problem runs predict, count, explain:

- **Predict.** The student commits to a gut estimate before seeing any picture.
- **Diagnose.** The estimate is matched to the answer each common mistake would give: the test's sensitivity (the inverse fallacy), its
  specificity, prevalence times sensitivity (forgetting to divide), or the base rate alone.
- **Count.** The same numbers become a frequency tree and a 1,000-person icon array. The student counts the positives and the real cases,
  and the result says what a positive means in that setting and what to do next.
- **Explain and transfer.** The student picks the explanation that fits (the choices change order from problem to problem, and the right one follows the counts:
  in a specialist clinic the real cases outnumber the false alarms). A wrong pick gets a reply built from the counted numbers. Then a new setting. An understanding map shows which ideas
  are solid, not a score.

- **What would it take?** (`/challenge`). Four problems run the question backwards: how many healthy people the screening test would have to
  clear for a positive to be right half the time (99.1%), how common the cancer would have to be for the same test (about 9.1%), how many
  positive tests in a row reach 90% (three), and the same for a rare newborn condition (99.8%). Feedback is built from the student's own
  answer ("95% sounds close to perfect, but the 5% it misses is 50 of 990 healthy people, far more than the 9 real cases"), and after
  the first answer a slider shows real cases against false alarms as people.

Also: a sandbox with prevalence, sensitivity and specificity sliders, and a **printable class worksheet** (`/teachers/worksheet`) with
all seven problems, a blank frequency tree for each, and an answer key. During the lesson, **Print my results for the teacher**
prints a one-page slip with the student's name, each first estimate against the counted answer, and which ideas are solid or still shaky.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test
```

- `lib/bayes.ts`, `lib/misconceptions.ts`, `lib/scenarios.ts`; `lib/meaning.ts`: plain-language results; `lib/worksheet.ts`: the printable problems; `lib/challenge.ts`: the backwards problems
- `lib/classcode.ts`: the results code a student copies (from the lesson and from What would it take?) and the class tally on `/teachers/class`, which combines codes that carry the same name (decoded in the teacher's browser; nothing is uploaded), with a sample class of six made-up students to try it
- `app/api/diagnose`: misconception diagnosis
- Hosted on GitHub Pages: every push to `main` builds the static site, where the API handlers (`route.api.ts`) run in the browser. On a
  Node host, `npm run build && npm start` serves the same handlers as API routes. No environment variables. Nothing is stored.

## Sources and limits

- Hoffrage U, Gigerenzer G. Using natural frequencies to improve diagnostic inferences. Acad Med 1998 (PMID 9609869).
- Hoffrage U, Lindsey S, Hertwig R, Gigerenzer G. Communicating statistical information. Science 2000 (PMID 11188724).
- The scenario numbers are illustrative, chosen for teaching, and are not the performance of any real test. PosiTrue does not interpret
  anyone's real test result.
