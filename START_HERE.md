# Start here

Working name: **Amud** (עמוד). In Hebrew it is a page, a pillar, and the stand you speak from. You study the page, and then you stand and explain it. The name lives in one file, so it can still change.

You will paste one line per phase into Claude Code. Everything else is already in this folder.

## Before the first prompt (about 30 minutes)

1. Get the project. On your computer:
   ```bash
   gh repo clone Esoterics611/bonim amud && cd amud
   ```
   Or open `Esoterics611/bonim` in Claude Code on the web. The repo still has the first name. Rename it on GitHub under Settings when the name is final. Old links keep working. Phase 0 runs well there. Give that session the older repos too, since some are private. Phones, cameras and the local video server need your own computer, from phase 1 on.
2. `bash scripts/doctor.sh` says what is missing on your machine.
3. `bash scripts/get-references.sh` clones your older repos into `reference/`. Claude Code reads them and never edits them.
4. Create a **new** Firebase project in the console, signed in with the project's own Google account. Do not reuse Chayolei's or Sefer Forge's. Put it on the Blaze plan and set a budget alert. File storage and server code both need Blaze.
5. Choose the Firestore region when asked. It can never be changed. The plan is `me-west1` (Tel Aviv).
6. Create a free GitHub organization for student repos.

## The prompts

Open Claude Code in this folder. Use a fresh session for each phase. Paste the line, read the plan it shows you, then let it build.

| Phase | Paste this | You can then |
|---|---|---|
| 0 | `Read prompts/00-kickoff.md and do it.` | See the plan and settle open questions |
| 1 | `Read prompts/01-foundation.md and do it.` | Run the empty app, in both languages |
| 2 | `Read prompts/02-doors.md and do it.` | Invite someone to a real web address |
| 3 | `Read prompts/03-the-page.md and do it.` | Read a lesson on a phone and ask about a paragraph |
| 4 | `Read prompts/04-live-class.md and do it.` | Teach live, with no Zoom |
| 5 | `Read prompts/05-recording.md and do it.` | Replay a class from any paragraph |
| 6 | `Read prompts/06-the-hall.md and do it.` | Chat, pair rooms, study tables |
| **Gate 1** | **Teach one real lesson to 3 to 5 friends.** Write what broke in `atlas/PROGRESS.md`. | Know whether the class works |
| 7 | `Read prompts/07-the-board.md and do it.` | Run the crew board from GitHub |
| 8 | `Read prompts/08-explain-and-grade.md and do it.` | Review, grade and give points |
| 9 | `Read prompts/09-today-and-duty.md and do it.` | Give each student one clear next step |
| **Gate 2** | **Open cohort 1.** No new features until lesson 4 has been taught. | Have students |
| 10 | `Read prompts/10-print-and-record.md and do it.` | Print the course book, share a record |
| 11 | `Read prompts/11-launch.md and do it.` | Open the public address |

Making courses runs beside the building:

`Use the course-from-repo skill on reference/playwright-python-academy, following courses/playwright/course.yaml. Do lesson 1 only.`

## If a session goes wrong

- It adds something not in the phase: `That is out of scope. See atlas/SCOPE.md. Remove it.`
- It stops half way: open a new session and paste `Use the phase skill to continue from atlas/PROGRESS.md.`
- It says done: `Show me the tests you ran and the phone screenshots.`

## Things only you can decide

- **The word "academy".** Israeli higher education law lists words that an unlicensed school may not use as its name, in Hebrew or another language. "אקדמיה" is on the list, with "academic college" and "higher education". Ask a lawyer before you print or publish any of these, "Vanguard Academy" included. The kit calls the product a program, gives a record of work, and never says degree, diploma or academic credit.
- **18 and over.** Many people with time before the army are still 17. The sign-up asks each student to confirm he is 18 and stores only that he confirmed.
- **Which material is private.** `vanguard-academy`, `vanguard` and `defi-derivatives-law` are public on GitHub today, the full investment banking book included. Make them private before you sell them as course material.
- **Your job.** Use nothing from Republic, INX or the Bank of Israel, and check your contract on outside work. The old accelerator project list includes a CBDC dashboard. It is left out here.
- **What soldiers may do on a phone** is set by their commanders. Ask each one to check. The app never asks for a unit, base or role.
