# Bonim: conventions for Claude sessions

An online network based on knowledge, skills, community and building. Members work in pairs and crews, build real things, publish them, and explain them without help. One web app serves phone and computer.

## Stay on the rails (owner, 2026-12-22)

Read this before every step, and again when a task gets long.

1. **Say the owner's goal in one line. Does this step move it?** If not, do not do it.
2. **Design before testing.** When the job is design, spend the time on design. One look at the result is enough; no test scripts, no counting, no checking what is known to work.
3. **Show it early.** One screen or a short list, before building on an idea. Never hours of work the owner has not seen.
4. **More than one idea.** Do not fall in love with the first. Do not let the first course, or anything else lying around, become the idea.
5. **Going off the goal needs a yes first.** Something else worth doing is one line at the end.
6. When the owner says **"back to the goal"**: stop, say the goal in one line, and continue from there.

## What we are building (owner, 2026-12-22)

**A school. A new type of school, with a next-generation way of learning.** Redesign the app that runs; do not invent another product.

- **It is not a Kabbalah school, a Torah school or a text-study site.** It covers academic subjects and concepts of every kind. חכמת הצירוף and the `sefer-forge` texts are one example of source material, nothing more. Never take the product's form, look, words or story from them.
- Test every screen and idea on an academic subject too (statistics, physics, economics, history, programming), not only on the first course.
- Show the owner early and small: one screen or a short list, before building on an idea.
- **`talmud/` is HaDaf, a separate product.** Do not change it, import from it, or take Bonim's design from it.

## The biggest rule (owner, 2026-12-22)

**Do not stifle creativity.** This overrides everything below. Think big and design the best thing you can. The limits in this file and in `atlas/SCOPE.md` (the scope lists, the word list, the MVP cuts) are reviewed when we get there; they are not a reason to drop an idea now. Propose it, say what it costs, and build it when it earns its place. Three rules still hold because they keep people safe and the product honest: no secrets in the repo (8), never claim what is not so (12), and members under 18 (13).

## What the business needs now

**A real cohort of about 12 finishing a course.** Earlier versions of this platform were rebuilt several times and grew before one cohort ran. So:

- Work only on the current phase (`atlas/PROGRESS.md`). Phases are in `prompts/`.
- Anything in `atlas/SCOPE.md` under "Not now" stays out, even if it looks easy. Suggest it in one line and move on.
- At a gate, stop. The owner teaches a real lesson before the next phase starts.

## Focus (from the owner, 2026-12-20)

- Put the effort into the site and how it feels to use: the lesson page, video, chat.
- Follow the designs in `design/` closely. They are the target, not a suggestion.
- Stay true to the phase spec. Do not get sidetracked: no extra tools, scripts or features the phase does not ask for.

## Focus (from the owner, 2026-12-21)

- **Functionality over tests.** An MVP. Build what the workflows in `atlas/WORKFLOWS.md` need and check it by using it.
- **A real course is a real book** (owner, 2026-12-22). For the owner's books the text itself is the lesson, whole and well laid out, and people talk, solve and write around it. Not rewritten, not shortened, no games. `courses/STRUCTURE.md`, "A course from a book".
- **Making courses is the core tool.** The owner makes courses with AI: one fixed structure (`courses/STRUCTURE.md`), prompts that produce it (`courses/PROMPTS.md`, `src/lib/config/prompts.ts`), and the desk's Courses page to check and publish. Keep these three in step when one changes.
- **Hebrew only.** See rule 4.

## How to work a phase (from the owner, 2026-12-21)

- **Workflows first.** Before building a phase, write its workflows in `atlas/WORKFLOWS.md`: what the owner, a guide and a member do, step by step, where in the app, and the state of each. If the phase has none, write them first, then build to match them. A step is done when it works in the running app, not when a test passes.
- **Keep going past a gate while the owner tests.** The owner is trying Gate 1 with real people in parallel. Carry on phase by phase (7, 8, 9…) and fix what the owner reports first. One or two phases fit in a session; when context runs low, end cleanly (PROGRESS, DECISIONS, WORKFLOWS, commit, push) so the next session can pick up.
- **Everything from the screen** (owner, 2026-12-21). Every command a guide or the owner needs is reachable and working in the app, not only from a script or the terminal. Each phase's workflows name the screen and button for each action, and the walk checks it there. A script may stay for the laptop, but the app has the same action. If something truly cannot have a button (`owner:grant` makes the first owner, before anyone can sign in as one), `WORKFLOWS.md` says why.
- **Design is part of done** (owner, 2026-12-21). A screen is not finished until it looks like `design/` and its main action is obvious at a glance. Look at the screenshots as a designer would, not only for whether they work.
- **The MVP is far from done.** Put the effort into functionality members and the guide will use. Playwright and screen tests are logged for later in `atlas/PROGRESS.md` ("Later"), not written now.

## Read before you work

| For | Read |
|---|---|
| **The mission: the Path**, the experience being built, every screen and how it sits on the code | `atlas/PATH.md`, `design/path/`, `prompts/PATH-START.md` |
| What it is and why | `atlas/PRODUCT.md` |
| What must work for Gate 1, from each side | `atlas/WORKFLOWS.md` |
| The shape of a course and a lesson, and the AI prompts | `courses/STRUCTURE.md`, `courses/PROMPTS.md` |
| How it looks and speaks | `atlas/DESIGN.md`, `design/*.png`, `design/*.html` |
| How it is built | `atlas/ARCHITECTURE.md`, `src/lib/domain/types.ts` |
| Video and recording | `atlas/LIVE_SESSION.md` |
| Points, levels, scores | `atlas/POINTS_AND_SCORES.md` |
| Supporters, parents, under 18, reports | `atlas/IN_YOUR_CORNER.md` |
| What to borrow from older repos | `atlas/REUSE.md` |
| What was decided | `atlas/DECISIONS.md` |

Read only what the phase names. Do not re-derive the system each session.

## Rules that hold everywhere

1. **One writer.** Every change except chat, presence and drafts is a `Command` applied by pure functions in `src/lib/domain`, run by the server inside a Firestore transaction. Screens never write program data directly.
2. **Closed by default.** Firestore and Storage rules deny everything, then open what is needed. Every rule has a test for who may and a test for who may not.
3. **The domain is pure.** `src/lib/domain` imports no Svelte, Firebase or network code. Time and ids are passed in.
4. **Hebrew only, for now** (owner, 2026-12-21). Every string goes in `he.ts`, the source of keys; a test fails if one is missing. `en.ts` is not offered and may lag (missing keys fall back to Hebrew): do not add English strings. Lessons are written in Hebrew; an English copy is optional. A course taught from one of the owner's English books stays in English, inside the Hebrew app (owner, 2026-12-22). `LOCALES` in `src/lib/i18n/index.ts` brings English back. Keep logical CSS (`margin-inline-start`, not `margin-left`).
5. **Phone first.** Build at 390 px, then widen. Touch targets are at least 44 px.
6. **The lesson is text.** Pages must be readable on a weak connection before any video, font or picture arrives.
7. **The name is in one place:** `src/lib/config/brand.ts`.
8. **No secrets in the repo.** `.env` is local. In the cloud, secrets live in Secret Manager.
9. **No blockchain in the platform.** No wallet, token or on-chain record. The blockchain course uses test networks in its own repos.
10. **Words** (owner, 2026-12-22). Inside the product we may call it an academy, or a better word if we find one. Never in marketing material. The word list in `atlas/DESIGN.md` (members, guides, cohorts, crews) is the current voice, not a cage: change it when a better word serves the people using it.
11. **No assumed member.** We do not know who members are. We ask one thing, whether someone is 18 or over, because the rules in `atlas/IN_YOUR_CORNER.md` depend on it. Nothing in copy, data, features or sample content may assume age, stage of life, occupation, background, religion, gender or country. See `atlas/PRODUCT.md`.
12. **Never claim what is not so.** Never say a recording is private from people who can see it.
13. **Members under 18.** No adult alone with one of them, no private channel, nothing without both yeses. The server enforces it. `UNDER_18_OPEN` stays off until the owner turns it on.
14. `reference/` is read-only and is never imported from.

## Work lean

Context runs out. Before each step, ask whether it is needed.

- Do not over-engineer. Build what the phase asks and nothing more.
- Test a thing once. Do not rerun the same check, read the same file twice or verify what a passing command already proved.
- Read only the lines you need (`grep`, `sed -n`), not whole files or long logs.
- Prefer one command that does three things over three calls. Keep replies short.

## Testing (from the owner, 2026-12-21: an MVP, not a production system)

Put the time into the product, not into the test suite. The owner found the earlier sessions far too heavy on Playwright and on failing CI.

- Domain: a few Vitest cases for new rules. Cheap and fast: keep doing it, but do not chase coverage.
- Rules: the Firebase emulator, who may and who may not, when rules change.
- Screens: **no new Playwright tests** unless the owner asks. Check screens by running the app and walking the workflow (`phone-check`, or a short throwaway script in the scratchpad). The specs in `e2e/` are old and are not maintained or run in CI: do not spend time fixing them.
- CI runs `npm run check`, unit tests and emulator tests only. If CI fails, fix the cause once; do not loop.

## How a phase ends

1. `npm run check && npm test` pass.
2. Walk the workflows the phase touches (`atlas/WORKFLOWS.md`) in the running app, and look at the screenshots yourself (`phone-check`). Update their state in `WORKFLOWS.md`.
3. If rules changed, run the `rules-auditor` agent and fix what it finds.
4. Update `atlas/PROGRESS.md`: what works, what does not, what the owner must do by hand.
5. Record any choice you made in `atlas/DECISIONS.md`.
6. Ask honestly: is this the best way to do it today? Compare the screens with the best platforms in `atlas/COMPETITIVE.md` (owner, 2026-12-22). Fix what is clearly worse; say in the report where it is better and where not yet.
7. Commit. Then tell the owner, in plain words, what they can now do and how to try it. List anything you did not test.
