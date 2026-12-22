# Phase 24: the open night, and the switch

**Goal.** Guests can walk along what we made, a stranger can find us and join, and no old screen is left.

**Rails.** Say the goal in one line before each step. Look at the picture before drawing. No AI in anything a student meets. No new Playwright tests. `main` is not touched.

Read: `atlas/PATH.md` sections 6.12, 7, 8, 11, `atlas/IN_YOUR_CORNER.md`. Look at `design/path/open.png`. In the code: `src/routes/corner/`, `src/lib/domain/corner.ts`, `src/routes/+page.svelte`, `apply`, `join`, `sign-in`, `library`, `r`, `w`, `print`.

## Workflows

| # | Who | What | Where |
|---|---|---|---|
| N-G1 | Guide | Plan an open night: when, and which works, each with its maker's yes | Desk → ערבי סדנה |
| N-M1 | Member | Say yes for my work, and choose what guests hear | `/made`, a notice |
| N-M2 | Member | Invite someone: my supporters get it at once, others by a link I send | `/made` → לשתף |
| N-V1 | Guest | Open the link on a phone, walk along the works, hear each maker, leave a line | `/night/…` |
| N-V2 | Guest | Ask a maker who is here now, and get an answer | `/night/…` |
| N-M3 | Member | See guests' lines and questions as they come, and answer | `/night/…`, a notice |
| N-S1 | Stranger | Understand in ten seconds, walk along real works, press one button | `/` |
| N-S2 | Stranger | Apply in three minutes; join from a link; choose a first try at the end | `/apply`, `/join/…` |
| N-A1 | Anyone | Every remaining screen is in the new look, and nothing leads to an old one | everywhere |
| N-O1 | Owner | See a plain list of what every function became, with the ones not there yet | the report |

## Steps

1. **The night.** `planNight`, `sayYes`, `openNight`, `closeNight`, `leaveLine`. A guest reads only what was chosen for that night, through the server. A limit on lines from one address. A guide can hide a line.
2. **As a guest.** Match `open.png`. **Stop and show the owner.**
3. **Guests are never alone with a member under 18**, and while `UNDER_18_OPEN` is off nothing changes for that. Write what must be true before it opens, in `IN_YOUR_CORNER.md`.
4. **The front page,** then applying, signing in and joining, in the new look. The same steps and the same words on privacy.
5. **What is left:** library, public record, the book on the web, the supporter's week, privacy, terms, errors, printing, the install picture. New look, same function.
6. **Take the old away.** Old routes send people to the new ones. Remove the old tokens, the old places and what nothing uses. `atlas/DESIGN.md` and `design/README.md` point to the Path; the old pictures move to `design/before/`.
7. **Walk section 8 of `atlas/PATH.md`, row by row,** in the running app as a member, a guide, the owner, a supporter and a stranger. Mark each: there, there but worse than before, not there.
8. **The switch.** Tell the owner the state in plain words, with what changes on the live site (merging to `main` redeploys staging and the public demo, and the demo will also show the sample statistics and economics courses), and ask. If yes: merge to `main`, deploy with the `ship` skill, and check that people already in a cohort land on their path with nothing lost.

## Not in this phase

Labs, several schools on one system, payment, email sent by the app.

## Done when

N-G1 to N-A1 work, the table of section 8 has an honest mark on every row, and the owner has answered about the switch.
