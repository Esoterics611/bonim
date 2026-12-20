# Amud: conventions for Claude sessions

An online program for people aged 18 and over in Israel, before, during or after army service. Students learn in pairs and crews, build real software, publish it, and explain it without help. One web app serves phone and computer.

## What the business needs now

**A real cohort of about 12 finishing a course.** Earlier versions of this platform were rebuilt several times and grew before one cohort ran. So:

- Work only on the current phase (`atlas/PROGRESS.md`). Phases are in `prompts/`.
- Anything in `atlas/SCOPE.md` under "Not now" stays out, even if it looks easy. Suggest it in one line and move on.
- At a gate, stop. The owner teaches a real lesson before the next phase starts.

## Read before you work

| For | Read |
|---|---|
| What it is and why | `atlas/PRODUCT.md` |
| How it looks and speaks | `atlas/DESIGN.md`, `design/*.png`, `design/*.html` |
| How it is built | `atlas/ARCHITECTURE.md`, `atlas/types.ts` |
| Video and recording | `atlas/LIVE_CLASS.md` |
| Points, levels, grades | `atlas/POINTS_AND_GRADES.md` |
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
10. **Never claim what is not so.** No degree, diploma, academic credit, "academy" or "college" in copy. Never say a recording is private from people who can see it.
11. `reference/` is read-only and is never imported from.

## Testing

- Domain: Vitest, with the failing case first.
- Rules: the Firebase emulator.
- Screens: Playwright, at 390 px and 1440 px, in Hebrew and English. Selectors live only in page objects. Wait on state, never on time.
- Students will study this suite in the Playwright course. Write tests you would put in front of a class.

## How a phase ends

1. `npm run check && npm test && npm run e2e` pass.
2. Use the `phone-check` skill and look at the screenshots yourself.
3. If rules changed, run the `rules-auditor` agent and fix what it finds.
4. Update `atlas/PROGRESS.md`: what works, what does not, what the owner must do by hand.
5. Record any choice you made in `atlas/DECISIONS.md`.
6. Commit. Then tell the owner, in plain words, what he can now do and how to try it. List anything you did not test.
