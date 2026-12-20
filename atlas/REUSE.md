# What to borrow

We are building new. These files solve problems we have. Read them, take the idea or the code, rename to our words. Paths are under `reference/`.

They are written for SvelteKit 2. Adapt as you copy: `$lib` becomes `#lib`, `$env/*` becomes `$app/env/*`, `$app/stores` becomes `$app/state`. Chayolei's engine makes ids with `Date.now()` and `Math.random()` and changes the team in place: ours takes ids and time as arguments and returns new documents (rule 3).

| Need | Look at | Take |
|---|---|---|
| Commands applied by pure functions | `chayolei/src/lib/team/commands.ts`, `chayolei/src/lib/team/engine.ts` | The pattern, the input checks, one list of actions for screen and server |
| Server as the only writer | `chayolei/src/lib/server/teams.ts`, `chayolei/src/lib/team/persist.ts` | Transaction, write only what changed |
| Two dictionaries that cannot drift | `chayolei/src/lib/team/i18n.ts`, `chayolei/src/lib/team/i18n.test.ts` | Structure and test |
| Rules tests | `chayolei/src/lib/server/firestore-rules.test.ts`, `chayolei/src/lib/server/groups-rules.test.ts` | Setup and helpers |
| Email-link sign-in | `chayolei/src/routes/(maayan)/maayan/auth/+page.svelte`, `chayolei/docs/MAAYAN.md` | The flow and its edge cases |
| Questions a guide answers | `chayolei/src/lib/maayan/engine.ts`, `chayolei/src/lib/maayan/QuestionCard.svelte` | The model for questions on a paragraph |
| Text differences | `chayolei/src/lib/team/diff.ts`, `chayolei/src/lib/ui/TextDiff.svelte` | For lesson versions |
| Deploy without stored keys | `chayolei/scripts/gcp-bootstrap.sh`, `chayolei/scripts/deploy.sh`, `chayolei/.github/workflows/deploy.yml`, `chayolei/docs/DEPLOY.md` | Nearly as is, except the region: the script creates Firestore in `nam5` and runs in `us-central1`. Ours needs `me-west1`, given as an argument, and the repo name in the keyless sign-in |
| Accessibility run | `chayolei/scripts/e2e/a11y.mjs` | As is |
| Cohort weeks and "what next" | `vanguard/vanguard-ui/src/lib/academy/cohorts.ts`, `vanguard/vanguard-ui/src/lib/academy/student.svelte.ts` | Week maths, status per week, the single next step |
| Who may promote whom, in words | `vanguard/vanguard-ui/src/lib/academy/promotion.ts` | Say why a level is not open yet |
| Guide's review | `vanguard/vanguard-ui/src/lib/components/instructor/ReviewCard.svelte`, `vanguard/vanguard-ui/src/routes/instructor/+page.svelte` | The flow |
| Editor with draft, submit, review | `beis/src/lib/components/editor/ChibburEditor.svelte` | Only if the guide's lesson editor is built |
| Running a cohort | `vanguard-accelerator/operations/ASSESSMENT.md`, `vanguard-accelerator/business/COHORT_PROCESS.md`, `vanguard-accelerator/business/DEMO_DAY.md` | Weights, messages, demo scoring. Not the awards, WhatsApp or Zoom |
| First full design of the platform | `vanguard-academy/docs/SPEC.md` | Ideas only. Most of it is in "Not now" |
| Print quality | `sefer-forge/docs/print-standard.md`, `sefer-forge/templates/course-doc.css`, `sefer-forge/templates/course-he.css`, `sefer-forge/scripts/proof-pdf.py` | The standard, the CSS for both languages, the proof check |

## Leave behind

Wallet sign-in, ethers, contracts, TMIM and VGRD, treasury, voting, the chain listener, military ranks, streaks, leaderboards, gold on black, Supabase, the SQLite app.

Chayolei's own research (`chayolei/docs/UX_REDESIGN.md`, section 3) found that leaderboards and streaks do not build lasting motivation. The earlier academy spec had both. This one has neither.
