# Phase 1: foundation

**Goal.** The empty app runs on a laptop with one command, in Hebrew and English, on phone and computer, with tests that work.

Read: `atlas/ARCHITECTURE.md`, `atlas/DESIGN.md`, `atlas/types.ts`, rows 1 to 4 of `atlas/REUSE.md`.

## Build

1. SvelteKit with TypeScript strict, Tailwind and `adapter-node`, in this folder, keeping the kit's files. Folders as in the architecture file.
2. `npm run dev` starts the Firebase emulators (Auth, Firestore, Storage) and the app together, and loads a demo cohort: one guide, 12 members in 3 crews, one course with the sample lesson. Sample people have ordinary names and no other traits. A bar marked "demo", shown only on the laptop stage, switches between people.
3. Move `atlas/types.ts` to `src/lib/domain/types.ts`. Write the command pattern: `applyCommand(state, actor, command, now)` returns the new documents and events, or throws `Refused`. Prove it with two commands: `createCohort` and `setLocale`.
4. `POST /api/command`: check the sign-in, read what the command needs in a transaction, apply, write only what changed. Give each request an id, so sending it twice does nothing the second time.
5. `firestore.rules` and `storage.rules`: deny all, then open a person's own user document. Tests for both sides.
6. Dictionaries with the missing-key test. Language comes from the user, then the browser. `dir` is set on the server so the page never flips after loading.
7. Tokens from `atlas/DESIGN.md`, fonts hosted locally, night version. The shell: yellow rail on a computer, bottom bar on a phone, five empty places with real empty-state words.
8. Parts: button, input, avatar, chip, sheet, toast, the four states. Show them on `/dev/parts`, laptop only.
9. Home-screen install: manifest, icons, and a service worker that keeps the shell and lessons already opened.
10. GitHub Actions: check, unit, rules, Playwright in both languages at both sizes.

## Done when

- A fresh clone, then `npm install && npm run dev`, works without any cloud account.
- The shell matches `design/` at both sizes and in both languages.
- Deleting one Hebrew string fails the tests.
- The first load of an empty place on a phone sends under 150 KB of script, compressed. If not, say what takes the room.

**Not now:** real sign-in, deployment, any course screen.
