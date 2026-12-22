# Phase 23: the people

**Goal.** I always see who is here and can sit beside them, and the guide sees every path and who is waiting.

**Rails.** Say the goal in one line before each step. Look at the picture before drawing. No AI in anything a student meets. No new Playwright tests. `main` is not touched.

Read: `atlas/PATH.md` sections 6.9, 6.11, 9, 11. Look at `design/path/people.png`, `desk.png`. In the code: `src/lib/domain/hall.ts`, `src/lib/server/hall.ts`, `src/routes/hall/`, the presence rules in `firestore.rules`, `src/routes/desk/`, `courses/STRUCTURE.md`, `courses/PROMPTS.md`, `src/lib/config/prompts.ts`.

## Workflows

| # | Who | What | Where |
|---|---|---|---|
| H-M1 | Member | See the stops with people at them now, and the guide who is walking around | `/here` |
| H-M2 | Member | Sit at a stop: the same try side by side, microphones off until someone turns one on | `/here`, the try |
| H-M3 | Member | Say what I want in one line; it clears when I leave | `/here` |
| H-M4 | Member | Raise a hand from any screen, and see that the guide is coming | everywhere |
| H-M5 | Member | Look into an evening as a listener, if the guide allowed it | `/here` |
| H-M6 | Member | When nobody is here: usual hours, a line for my partner, the next evening | `/here` |
| H-M7 | Member | Talk with my partner, my team, the cohort and a guide | `/here` |
| H-G1 | Guide | Start walking around until an hour I set, see hands in order, sit down beside one | Desk, `/here` |
| H-G2 | Guide | See all the paths, with hands, waiting explanations, a quiet week, and who is away | `/desk` |
| H-G3 | Guide | Do each waiting thing with its one button, on a phone too | `/desk` |
| H-G4 | Guide | See the stop most people stopped at, with their words, and open it in the workbench | `/desk` |
| H-O1 | Owner | In the workbench: choose a field, group lessons into workshops, write pieces, choose a tool, see each try as a member will | Desk → קורסים וניסיונות |
| H-O2 | Owner | Ask the existing course prompts for all of that in the right format | the same |

## Steps

1. **At a stop.** `Presence.where` already holds the page's address, so who is at a try needs no new rule. A table at a stop is a new name, `try-…`: add it to the rule's pattern, to `hall.ts` and to its tests, for who may and who may not.
2. **Who is here.** Match `people.png`. Never "last seen", never time spent.
3. **Side by side.** At the same try, a small bar: faces, microphones off, "לדבר". Moving a tool is each person's own; nobody's screen is taken.
4. **Hands.** `raiseHand` outside a live session writes `hands/{uid}`; the guide's "לשבת" opens the table where that person is. It clears when they sit, or after an hour.
5. **Usual hours.** Once an hour the server adds one to a count for that hour of the week for each cohort with people in. A count, never who. Show it only after two weeks of counts.
6. **The desk.** Match `desk.png`. **Stop and show the owner** with the demo cohort. All of today's desk stays behind its five buttons: go through `src/routes/desk/+page.svelte` form by form and list where each went.
7. **The workbench.** Field, workshops, pieces, tools. The prompts, `STRUCTURE.md` and the checker change together. This is the owner's writing tool, as it is today. Nothing it does appears to a student as AI.
8. **A guide's phone.** Every row of H-G2 and H-G3 at 390 px.

## Not in this phase

Labs and visiting professionals, matching people by interest, messages between any two people.

## Done when

H-M1 to H-O2 are walked with a guide and two members in three browsers. With the voice server set up on staging, two people have sat at one stop and talked; if that could not be tried, the report says so.
