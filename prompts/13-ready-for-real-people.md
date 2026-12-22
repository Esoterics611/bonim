# Phase 13: ready for real people

**Goal.** Twelve people open it on their own phones on day one and nothing is broken, half set up, or only right in daylight. The owner can see from the screen whether staging is set up, without reading logs.

Read: `atlas/WORKFLOWS.md` (this phase's part), `atlas/DESIGN.md` ("The look"), `atlas/GATE_2.md`, `atlas/RUNBOOK.md`.

## Build

1. **System check at the desk (owner).** Desk → מערכת: one line for each thing the server needs, each "works", "not set" or "fails", with what to do in one sentence. The database (a real read, and whether the key file is there and for this project), sign-in, files, phone notices, live video, GitHub, signed file links, the release. Never a value, a key, a path or an error message: only names and error codes. `/api/health` answers anyone with "ok" or "not ok" and the release, for an uptime monitor, and nothing more.
2. **Night.** Look at every main screen with the phone's dark mode and fix what the design pass left wrong (surfaces, shadows, yellow cards, bubbles, fields). Contrast 4.5:1 for text.
3. **The screens the design pass skipped.** A member's corner (`/me/corner`), the supporter's week page, the חיבור editor (`/me/work`) and its public page (`/w/`), the public record (`/r/`), the desk's Courses: cards on the ground, soft fields, one main button.
4. **Empty screens say what to do next.** Where an empty screen has a next step for the person looking, it carries the button (a guide with no crews: make crews; no lesson open: the desk's lessons; and so on). Where there is none, it says when something will appear.
5. **A slow connection.** On a slow 3G profile the lesson's text is readable before fonts, scripts or pictures arrive (rule 6). Measure it, fix what is found, write the numbers down.
6. **Real phones.** The main screens at iPhone and Android sizes, with the browser's own quirks in mind (Safari: safe areas, `100dvh`, blur, no `field-sizing`). Fix what is found. `GATE_2.md` gets a short phone check for the owner to run with two real phones.

## Not in this phase

New features. Anything under "Not now" or post-MVP in `SCOPE.md`.

## Done when

- Desk → מערכת on staging says what is wrong with staging, in words the owner can act on.
- Every main screen has been looked at in day and night, at phone and computer size.
- The lesson's text shows on slow 3G before anything else, with the time written in `PROGRESS.md`.
