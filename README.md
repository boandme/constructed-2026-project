# PosiTrue

**Live site: https://boandme.github.io/constructed-2026-project/**

An interactive predict → count → explain lesson on what a positive test really means. It diagnoses the learner's misconception from
their prediction (inverse fallacy, base-rate neglect, forgetting to divide, trusting accuracy alone), has them count natural
frequencies in a tree and a 1,000-person icon array, then checks transfer across settings with an understanding map instead of a score.

```bash
npm install
npm run dev        # http://localhost:3000
npm test
```

- `lib/bayes.ts`, `lib/misconceptions.ts`, `lib/scenarios.ts`; `app/api/diagnose`: misconception diagnosis
- Hosted on GitHub Pages: every push to `main` builds the static site, where the API handlers (`route.api.ts`) run in the browser. On a Node host, `npm run build && npm start` serves the same handlers as API routes. No environment variables.
