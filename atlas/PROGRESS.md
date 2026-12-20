# Progress

**Open phase:** 2

| Phase | State | Notes |
|---|---|---|
| 0 Kickoff | done 2026-12-20 | Checked against current releases and docs. Five answers and the kickoff choices in `DECISIONS.md`; atlas, prompts, START_HERE and `doctor.sh` corrected |
| 1 Foundation | done 2026-12-20 | `npm run dev` runs the empty app with the demo cohort on the emulators. Commands, rules, both languages, the shell, parts, install and offline, CI. Details below |
| 2 Doors | | |
| 3 The page | | |
| 4 Live session | | |
| 5 Recording | | |
| 6 The hall | | |
| **Gate 1: one real lesson with friends** | | What broke: |
| 7 The board | | |
| 8 Explain and score | | |
| 9 Today and pause | | |
| 9b In your corner | | Needed before any under-18 cohort |
| **Gate 2: cohort 1 opens** | | |
| 10 Print and record | | |
| 11 Launch | | |

## Phase 1: what works

- `npm install && npm run dev` on a clean machine with Node 24.12+ and Java 25+, and no cloud account. The Firebase emulators (Auth, Firestore, Storage) start with the app, and the demo cohort loads: Ronnie, who guides and owns it, and 12 members in crews Aleph, Bet and Gimel, with the course Build with AI and its sample lesson listed.
- The black **Demo** bar (laptop stage only) signs in as any of them through the Auth emulator, with a real session cookie.
- Commands: `applyCommand(state, actor, command, now, newId)` in `src/lib/domain`, proved with `createCohort` and `setLocale`. `POST /api/command` checks the session, runs the command in a Firestore transaction, writes only what changed, and does a request id once. The Me page changes language through the same runner.
- Rules: Firestore and Storage closed, except a person reading their own user document. Tests for both sides.
- English and Hebrew: the person's setting, then the browser's. `lang` and `dir` are in the first byte. Deleting one Hebrew string fails `npm test` and `npm run check`. The word list is checked in both dictionaries.
- The shell matches `design/`: the yellow rail on a computer, the bottom bar on a phone, five places with their empty-state words, the night version, fonts served by the app. Every colour pair is tested at 4.5:1, day and night.
- Parts on `/dev/parts` (laptop only): button, input, avatar, chip, sheet, toast, and the four states.
- Install to the home screen (manifest per language, icons from `brand.ts`). The service worker keeps the app and pages already opened; a page never opened says so offline, in both languages.
- Script budget: a phone's first load of Today sends **42.8 KB** of script, compressed (budget 150 KB). At slow 3G the text paints at about 1.4 s, before the scripts finish at about 4.7 s.
- CI on GitHub Actions: check, unit tests (64), emulator tests (24: rules, sessions, the command runner), and Playwright at 390 and 1440 px in English and Hebrew (94).
- The `rules-auditor` agent found no open read or write. Its other findings are fixed: owner powers now end when the claim is removed, a dead session clears kept pages, request ids live under each person, the demo redirect takes only plain paths, and the test server listens on this machine only. New tests cover each, and that production has no demo sign-in.

## Phase 1: what does not work yet, by design

- Real sign-in (phase 2). On staging and production nobody can sign in until then.
- A visitor cannot choose a language. Only a signed-in member can.
- The demo cohort's lesson is listed but has no page: the lesson parser is phase 3.
- The TTL policy on `expireAt` for the `ids` collection group must be turned on when Firestore is created (phase 2).
- Phase 2's real sign-in and sign-out must answer with `Clear-Site-Data`, as the demo bar does.

## For the owner to do by hand

Before phase 2 (also in `START_HERE.md`):

0. Render, about 5 minutes: (a) In Google Cloud, IAM, Service accounts, `bonim-server`, Keys, Add key, JSON. A file downloads. (b) Sign up at render.com with GitHub and give it the `bonim` repo. (c) New, Blueprint, pick `bonim`. It reads `render.yaml`. (d) In the new service: Environment, Secret files, add `firebase-admin.json` and paste the file's contents. Then delete the downloaded file. (e) If the address is not `bonim-staging.onrender.com`, set `ORIGIN` to the real one.
1. Done 2026-12-20: Firebase project `bonim-staging` (alias `staging` in `.firebaserc`), owned by esoterics611@gmail.com, with Firestore in `me-west1` (locked: no reads or writes until rules are deployed), the web app "Bonim web" and the site `bonim-staging.web.app`. Still to do: put it on Blaze with a budget alert (console, Usage and billing). There is no billing account on that Google account yet. The server (sign-in, commands) needs Cloud Run, and that needs Blaze. No production project for now.
2. In `bonim-staging`: Email link sign-in on.
3. A GitHub OAuth app, callback `https://bonim-staging.web.app/__/auth/handler`, client ID and secret into the project's GitHub sign-in.
4. The free GitHub organization for members' repos.
5. Choose the Hebrew words for Build and Hall (`DECISIONS.md`, open 6). Until then the app says בנייה and אולם.
6. Read every Hebrew string in `src/lib/i18n/he.ts`. They were written in Hebrew, not translated, but a Hebrew speaker has not read them yet.
7. On your own computer: install Java 25 or newer (Temurin from adoptium.net) and Node 24.12 or newer, then `bash scripts/doctor.sh`.

Later: a LiveKit Cloud project for staging (phase 4), a paid LiveKit plan (Gate 1), one GitHub App per stage and the crew template repo (phase 7). Make `vanguard-academy`, `vanguard` and `defi-derivatives-law` private before selling course material.

## Known problems

- Cloud sessions: the machine's default Node is 22. Run `export PATH=/opt/node24/bin:$PATH` before `npm ci`.
- There is no Prettier config, so `prettier --write` turns single quotes into double quotes and breaks a test that reads the code. Do not run it until a config that matches the code (tabs, single quotes) is added.
- Staging hosting is Render's free plan for now (see DECISIONS). Files need Blaze.
- Not tested by hand on a real phone, in Safari or in Firefox. Playwright runs Chromium only, as a phone and as a computer.
- The night version is tested for contrast, not looked at in screenshots.
- The emulators print warnings about IPv6 ports and a refused update check (`firebase-public.firebaseio.com`) in the cloud sessions. Harmless.
- The $50 LiveKit plan's 150,000 minutes was not confirmed on a current page. Check before paying.
- Phase 0 read Firebase's docs through search results, not the pages themselves. Check the region list in the console before creating the database.
- Cloud sessions: a personal environment named "Bonim" now installs Java 25 and runs `npm ci` before Claude starts. Its setup script has not yet run in a fresh session. Node 24 is at `/opt/node24/bin`; put it first on `PATH`.
- `.gitignore` once hid `src/routes/build/` behind the rule for the build output, so CI showed a 404 for Build. Output folders are now ignored only at the root.

## Releases
