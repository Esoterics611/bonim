# Bonim

An online network based on knowledge, skills, community and building. Members work in pairs and crews, build real things, publish them, and explain them without help. One web app serves phone and computer, in English and Hebrew.

**Where it stands (2026-12-21):** phases 1 to 6 are built: sign-in and invites, the lesson page with live questions, live sessions, recording and replay, and the hall (partners, tables, talk). Next is **Gate 1**: one real lesson with a few friends on staging (`atlas/GATE_1.md`). See `atlas/PROGRESS.md` for what works and what doesn't.

## Try it on your computer

You need Node 24.12+, Java 25+, and, for sound, `livekit-server`. There is nothing to configure. Clone this repository, go into its folder (the one with `package.json`), then run these. **On Windows, follow section 0 of the guide.**

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:5173 and use the black **Demo** bar to be anyone in a made-up cohort of 13. Everything runs in the Firebase emulators on your machine.

**Step by step, with every workflow screen by screen: [TRY_IT_LOCALLY.md](TRY_IT_LOCALLY.md).**

## Online

| Site | What | Runs |
|---|---|---|
| https://bonim-demo.onrender.com | The demo: made-up people, anyone can be anyone | `main` |
| https://bonim-staging.onrender.com | Staging: real sign-in, for Gate 1 | `main` |

Both deploy from `main` on Render (`render.yaml`). The free plan sleeps, so the first visit can take a minute.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | The app, the emulators, LiveKit and the demo cohort |
| `npm run check` | Types and Svelte |
| `npm test` | Unit tests, then access rules on the emulators |
| `npm run e2e` | Short screen smoke tests |
| `npm run worker` | Makes replays of recorded sessions (ffmpeg) |
| `npm run course:check` | Checks the lesson files |
| `npm run course:publish -- <course>` | Publishes a course |
| `npm run owner:grant -- <email>` | Makes the first owner, once |
| `bash scripts/doctor.sh` | Checks the tools you need |

## How it is built

- **SvelteKit** (Svelte 5) on Node, rendered on the server so the text arrives first.
- **Firebase:** Auth, Firestore and Storage; the emulators on a laptop.
- **LiveKit** for voice and video.
- **One writer:** every change to program data is a command, applied by pure functions in `src/lib/domain`, and run by the server in a Firestore transaction.
- **Closed by default:** Firestore and Storage rules deny everything, then open only what is needed, each with a test.

## Find your way

| Folder | What is there |
|---|---|
| `src/lib/domain` | Pure rules of the network: commands, partners, rooms, lessons, live, recording |
| `src/lib/server` | Server code: Firebase, LiveKit, the command runner |
| `src/lib/app` | Screens' parts: the shell, the lesson page, the live room, the hall |
| `src/routes` | Pages: Today, Learn, Build, Hall, Me, Guide desk |
| `courses/` | Lessons in Markdown, English and Hebrew |
| `design/` | The designs the screens follow |
| `atlas/` | Product, design, architecture, decisions and progress |
| `prompts/` | The build phases, one file each |
| `e2e/` | Playwright smoke tests |

## Working on it

Read `CLAUDE.md` first: the rules that hold everywhere (both languages, phone first, no assumed member, members under 18). Then read `START_HERE.md` for how the phases run, and `atlas/DEPLOY.md` for staging and production.
