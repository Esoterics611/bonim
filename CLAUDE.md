# Bonim: conventions for Claude sessions

An online network based on knowledge, skills, community and building. Members work in pairs and crews, build real things, publish them, and explain them without help. One web app serves phone and computer.

## What the business needs now

**A real cohort of about 12 finishing a course.** Earlier versions of this platform were rebuilt several times and grew before one cohort ran. So:

- Work only on the current phase (`atlas/PROGRESS.md`). Phases are in `prompts/`.
- Anything in `atlas/SCOPE.md` under "Not now" stays out, even if it looks easy. Suggest it in one line and move on.
- At a gate, stop. The owner teaches a real lesson before the next phase starts.

## Focus (from the owner, 2026-12-20)

- Put the effort into the site and how it feels to use: the lesson page, video, chat.
- Follow the designs in `design/` closely. They are the target, not a suggestion.
- Stay true to the phase spec. Do not get sidetracked: no extra tools, scripts or features the phase does not ask for.

## Read before you work

| For | Read |
|---|---|
| What it is and why | `atlas/PRODUCT.md` |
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
4. **Both languages, always.** Every string goes in the `en` and `he` dictionaries. A test fails if a key is missing. Use logical CSS (`margin-inline-start`, not `margin-left`).
5. **Phone first.** Build at 390 px, then widen. Touch targets are at least 44 px.
6. **The lesson is text.** Pages must be readable on a weak connection before any video, font or picture arrives.
7. **The name is in one place:** `src/lib/config/brand.ts`.
8. **No secrets in the repo.** `.env` is local. In the cloud, secrets live in Secret Manager.
9. **No blockchain in the platform.** No wallet, token or on-chain record. The blockchain course uses test networks in its own repos.
10. **A network, not a school.** Never call it an academy, school, college or program of study, and never use student, teacher, class, grade, degree, diploma or credits in copy or in the names we choose in code. Programming terms keep their meaning (a Python class, a TLS certificate). Use the word list in `atlas/DESIGN.md`. Older repos use those words. Do not carry them over.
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

## Testing (from the owner, 2026-12-21: this is a proof of concept, not a production system)

Test your work, but put the time into the product, not into the test suite.

- Domain: Vitest, with the failing case first. Cheap and fast: keep doing it.
- Rules: the Firebase emulator, who may and who may not. Keep doing it.
- Screens: run the app and look (`phone-check`). Playwright only as **a few short smoke tests** for the phase's "Done when", on one project. No deep end-to-end suites, no flows that wait minutes, and no rounds of fixing e2e tests to pass on all four projects. If a smoke test is flaky, simplify it or drop it and say so; do not chase it.
- Selectors live in page objects; wait on state, never on time.

## How a phase ends

1. `npm run check && npm test` pass. Run the e2e smoke tests once; do not loop on them.
2. Use the `phone-check` skill and look at the screenshots yourself.
3. If rules changed, run the `rules-auditor` agent and fix what it finds.
4. Update `atlas/PROGRESS.md`: what works, what does not, what the owner must do by hand.
5. Record any choice you made in `atlas/DECISIONS.md`.
6. Commit. Then tell the owner, in plain words, what they can now do and how to try it. List anything you did not test.
