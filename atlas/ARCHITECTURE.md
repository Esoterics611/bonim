# Architecture

## Stack

Current stable majors, checked 2026-12-20: SvelteKit 3, Svelte 5, Vite 8, `adapter-node` 6, Vitest 5, Playwright 1.6x, `firebase` 13, `firebase-admin` 14, `firebase-tools` 16, TypeScript 6 or 7.1 and later, Node 24.12 or newer (for `firebase` 13), and Java 25 or newer for the emulators (for `firebase-tools` 16).

Chayolei and Vanguard are on SvelteKit 2. When copying from them: `$lib` becomes the `#lib` subpath import, written with the file ending (`#lib/server/commands.ts`), `$env/*` becomes `$app/env/*`, `$app/stores` becomes `$app/state`, and project settings move from `svelte.config.js` into the `sveltekit()` plugin in `vite.config.ts`. See [Migrating to SvelteKit 3](https://svelte.dev/docs/kit/migrating-to-sveltekit-3).

| Part | Choice | Why |
|---|---|---|
| App | SvelteKit 3, Svelte 5, TypeScript strict, Tailwind 4 | Small and fast on phones. Chayolei and Vanguard use its earlier version |
| Server | The same app, `adapter-node`, on Cloud Run behind Firebase Hosting | One thing to deploy. Chayolei's scripts already do it |
| Data and live updates | Firestore. Browsers read with listeners | No socket server to run |
| Files | Cloud Storage for Firebase | |
| Sign-in | Firebase Auth: GitHub, or a link by email. No passwords | Every member connects GitHub when they join. Each stage uses its own address as `authDomain` and its own GitHub OAuth app, or redirect sign-in fails in Safari and Firefox |
| Live video | LiveKit, open source | Runs on your laptop, its cloud, or your own server with the same code |
| Recording work | A worker with ffmpeg. A local script first, a Cloud Run job later | |
| Print | Headless Chrome, as in sefer-forge | |
| Tests | Vitest, rules tests on the emulator, Playwright | |

## Shape

```
phone or computer
  |  reads: Firestore listeners (rules decide)
  |  writes: POST /api/command  ->  domain function  ->  Firestore transaction
  |  chat, presence, drafts: straight to Firestore under strict rules
  |  lessons: rendered by the server after it checks membership, never read from Firestore by the browser
  |  files: upload ticket from the server, then straight to Storage
  |  video: token from the server, then straight to LiveKit
GitHub  ->  /api/hooks/github   (signed)  ->  Command as "system"
LiveKit ->  /api/hooks/livekit  (signed)  ->  attendance, room state
```

Firebase Hosting cuts any request at 60 seconds. Uploads and long work never go through the app server.

Hosting passes only one cookie, `__session`, to the server, and it is part of the CDN's cache key. Every answer that depends on who is asking also says `Cache-Control: private`.

## Script budget

The lesson text arrives as HTML from the server and is readable before any script runs. Firebase loads after the text: measured in December 2026, `firebase` 13's Firestore with listeners is 145 KB gzipped on its own, and 173 KB with Auth. The budget of 150 KB compressed counts what a phone loads before the text shows.

## Presence

Firestore has no disconnect signal. An open page writes `presence/{uid}` every 30 seconds with the server's time, and writes "gone" on `pagehide` when it can. Readers treat 60 seconds without a beat as gone. No Realtime Database and no Cloud Functions.

## Folders

```
src/lib/domain     pure rules: types, commands, engine, points, scores, pause clock, partners
src/lib/server     Firebase Admin, command runner, tokens, hooks, mail
src/lib/i18n       en, he
src/lib/ui         parts that only draw
src/lib/app        parts that read stores
src/lib/config     brand, points, course order
src/routes         today, learn, build, hall, me, teach, join, r (public record), api
courses            lesson sources
worker             recordings, print
```

## Three stages

| Stage | App and data | Video | Use |
|---|---|---|---|
| **Laptop** | Vite and the Firebase emulators, demo cohort | `livekit-server --dev` | Building and testing |
| **Staging** | Firebase project `bonim-staging`. For now the server runs on Render's free plan (`render.yaml`), then on Firebase Hosting and Cloud Run once Blaze is on | LiveKit Cloud free plan | Rehearsals, and the site the Playwright course tests |
| **Production** | The main Firebase project, then your own domain | LiveKit Cloud or your own server | Members |

**Do not run real members on the laptop stage.** Phones refuse the camera on a page without HTTPS, the sign-in emulator has no security, and everything stops when the laptop sleeps. The staging address costs about nothing, works from any phone and takes one command. Phase 2 puts it up.

## Video: why it is separate

Firebase and Cloud Run do not carry live video. LiveKit needs its own server with open UDP ports. The app knows only an address and a key, so moving is a settings change.

Sizes to plan with, checked December 2026. Check again before paying.

- One live session of 13 people for 90 minutes uses 1,170 participant minutes.
- LiveKit Cloud's free plan has 5,000 a month: about four live sessions, with nothing left for study rooms. It is a hard cap: new connections fail at the limit ([quotas](https://docs.livekit.io/deploy/admin/quotas-and-limits/)).
- The $50 plan was listed with 150,000 a month. Not confirmed on a current page in December 2026: check before paying.
- Cohort 1 uses a paid plan from Gate 1 (`DECISIONS.md`). Only LiveKit Cloud cancels a removed member's tokens at once.
- Your own server: LiveKit on a small compute-optimized machine near Israel. You then also own updates, certificates and bandwidth. Do this when the monthly bill bothers you, not before.

## Storage sizes

A 90-minute recording at 720p is roughly 1 GB, and sound only about 30 MB. Twice a week for eight weeks is about 16 GB. Reading costs more than keeping: 12 members each watching both live sessions in full is about 100 GB a month. Offer sound only first, and 480p by default on phones.

## Region

`me-west1` (Tel Aviv) for Cloud Run, Firestore and Storage. Firestore's region is permanent, so confirm in the console that all three are offered there before creating anything. The free Storage allowance covers only three US regions, so expect a few dollars a month.

Hosting can forward to Cloud Run in `me-west1`, but it is not one of Hosting's five recommended regions, so requests to the server go a little further than pages served by Hosting itself.

**Never run `reference/chayolei/scripts/gcp-bootstrap.sh` as it is.** It creates Firestore in `nam5` (US) when none exists, and its region is `us-central1`. Our version takes the region as a required argument.

## Privacy and safety

- Data kept on a member: name, email, GitHub name, language, agreement to the network rules, whether their voice may be recorded, payment yes or no, work, scores, attendance, whether they are 18 or over, and their supporters. For under 18 also the month they turn 18, a parent's contact and each consent. Nothing more about who they are: no full date of birth, ID number, address, occupation or background.
- Photos lose their location data on the phone before upload, and again on the server.
- Links to private files expire within the hour. Print files carry the member's name. This discourages sharing. It does not stop a screenshot, so do not promise that it does.
- A removed member loses the room, the files and the pages at once.
- A member can ask for a copy or deletion. `npm run person:export` and `person:delete` do it.
- Nightly Firestore export, kept 30 days. Restore is rehearsed once before cohort 1.
