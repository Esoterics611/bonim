# Start here

**Bonim** (בונים, builders): an online network based on knowledge, skills, community and building.

You will paste one line per phase into Claude Code. Everything else is already in this folder.

## Before the first prompt (about 30 minutes)

1. Get the project. On your computer:
   ```bash
   gh repo clone Esoterics611/bonim && cd bonim
   ```
   Or open `Esoterics611/bonim` in Claude Code on the web. Phase 0 runs well there. Give that session the older repos too, since some are private. Phones, cameras and the local video server need your own computer, from phase 1 on.
2. `bash scripts/doctor.sh` says what is missing on your machine.
3. `bash scripts/get-references.sh` clones your older repos into `reference/`. Claude Code reads them and never edits them.
4. Create **two new** Firebase projects in the console, one for staging and one for production, signed in with the project's own Google account. Do not reuse Chayolei's or Sefer Forge's. Put both on the Blaze plan and set a budget alert on each. File storage and server code both need Blaze.
5. **Do not create Firestore or Storage yet.** Their region can never be changed. Phase 2 checks `me-west1` (Tel Aviv) with you and then creates them. Never run Chayolei's `gcp-bootstrap.sh` on these projects: it creates Firestore in the US.
6. In each project: Authentication, Sign-in method, turn on **Email link (passwordless sign-in)** under Email/Password.
7. Make **two GitHub OAuth apps** (GitHub, Settings, Developer settings, OAuth Apps), one per project. Callback: `https://<project-id>.web.app/__/auth/handler`. Put each one's client ID and secret into its project's GitHub sign-in method.
   Turn on **Google** there too (`atlas/DEPLOY.md`, 2b): it is the first button people see.
8. Create a free GitHub organization for members' repos. Crew repos there are public.

## Run it on your laptop

From phase 1 on. You need Node 24.12 or newer and Java 25 or newer; `bash scripts/doctor.sh` checks both.

From phase 4 on, live sessions need the LiveKit server on your laptop: `brew install livekit` on a Mac, or `curl -sSL https://get.livekit.io | bash` on Linux. `npm run dev` starts it by itself (`livekit-server --dev`). Without it everything else works; a live session just has no pictures or sound.

```bash
npm install
```

```bash
npm run dev
```

Open the address it prints (usually `http://localhost:5173`). The black bar marked **Demo** signs you in as one of 13 made-up people: Ronnie the guide, and 12 members in crews Aleph, Bet and Gimel. Nothing reaches the internet: sign-in, data and files run in the Firebase emulators on your computer, and they are empty again the next time you start.

| Command | What it does |
|---|---|
| `npm run check` | Types and Svelte |
| `npm test` | Unit tests, then the access rules and the command runner on the emulators |
| `npm run e2e` | The screens on a phone and a computer, in English and Hebrew |
| `npm run icons` | Draws the home-screen icons again, after the name changes |

## The prompts

Open Claude Code in this folder. Use a fresh session for each phase. Paste the line, read the plan it shows you, then let it build.

| Phase | Paste this | You can then |
|---|---|---|
| 0 | `Read prompts/00-kickoff.md and do it.` | See the plan and settle open questions |
| 1 | `Read prompts/01-foundation.md and do it.` | Run the empty app, in both languages |
| 2 | `Read prompts/02-doors.md and do it.` | Invite someone to a real web address |
| 3 | `Read prompts/03-the-page.md and do it.` | Read a lesson on a phone and ask about a paragraph |
| 4 | `Read prompts/04-live-session.md and do it.` | Go live, with no Zoom |
| 5 | `Read prompts/05-recording.md and do it.` | Replay a live session from any paragraph |
| 6 | `Read prompts/06-the-hall.md and do it.` | Chat, pair rooms, study tables |
| **Gate 1** | **Teach one real lesson to 3 to 5 friends.** Write what broke in `atlas/PROGRESS.md`. | Know whether a live session works |
| 7 | `Read prompts/07-the-board.md and do it.` | Run the crew board from GitHub |
| 8 | `Read prompts/08-explain-and-score.md and do it.` | Review, score and give points |
| 9 | `Read prompts/09-today-and-pause.md and do it.` | Give each member one clear next step |
| 9b | `Read prompts/09b-in-your-corner.md and do it.` | Let parents, partners and friends follow along. Needed before any under-18 cohort |
| **Gate 2** | **Open cohort 1.** No new features until lesson 4 has been taught. | Have members |
| 10 | `Read prompts/10-print-and-record.md and do it.` | Print the course book, share a record |
| 11 | `Read prompts/11-launch.md and do it.` | Open the public address |

Making courses runs beside the building:

`Use the course-from-repo skill on reference/playwright-python-academy, following courses/playwright/course.yaml. Do lesson 1 only.`

## If a session started before an update

Paste: `Pull main, then read prompts/update-01-in-your-corner.md and do it.`

## If a session goes wrong

- It adds something not in the phase: `That is out of scope. See atlas/SCOPE.md. Remove it.`
- It stops half way: open a new session and paste `Use the phase skill to continue from atlas/PROGRESS.md.`
- It says done: `Show me the tests you ran and the phone screenshots.`

## Things only you can decide

- **Who may join.** Cohort 1 is 18 and over (`atlas/DECISIONS.md`): `UNDER_18_OPEN` stays off.
- **Opening to under 18.** The switch stays off until the list at the end of `atlas/IN_YOUR_CORNER.md` is done. It needs a lawyer's reading and a second guide, so start both early.
- **Which material is private.** `vanguard-academy`, `vanguard` and `defi-derivatives-law` are public on GitHub today, the full investment banking book included. Make them private before you sell them as course material.
- **Your job.** Use nothing from Republic, INX or the Bank of Israel, and check your contract on outside work. The old accelerator project list includes a CBDC dashboard. It is left out here.
