# Phase 21: the workshop

**Goal.** A real workshop I can open, seat, run for an evening and finish, where every seat holds a different piece.

**Rails.** Say the goal in one line before each step. Look at the picture before drawing. No AI in anything a student meets. No new Playwright tests. `main` is not touched.

Read: `atlas/PATH.md` sections 4, 5, 6.4, 6.5, 6.6, 11. Look at `design/path/workshop.png`, `piece.png`, `live.png`. In the code: `src/lib/domain/board.ts`, `live.ts`, `hall.ts` (`sendToTables`), `src/lib/server/board.ts`, `src/lib/app/live/Live.svelte`, `firestore.rules`.

## Workflows

| # | Who | What | Where |
|---|---|---|---|
| W-G1 | Guide | Open a workshop: which one, how many seats, the first evening. Two evenings are planned at once | Desk → ערבי סדנה |
| W-M1 | Member | Open its door from the path: what I will have in my hand, who sits there, what is missing before I can sit | `/workshop/…` |
| W-M2 | Member | Sit, and get up without a penalty | the door |
| W-G2 | Guide | Move people, seat someone early, deal the pieces (one press, then change by hand) | the workshop, as a guide |
| W-M3 | Member | Open my piece, mark one thing, write what it says | `/workshop/…/part` |
| W-M4 | Member | See the others' pieces as closed cards, and read them once they are told | my piece |
| W-M5 | Member | Take my one thing to make, write it here or link it, and see its state | the workshop |
| W-M6 | Member | Pin a note on someone's draft: works, question, idea. Read the notes on mine | the draft |
| W-G3 | Guide | Set the evening's running order from a ready one, and move it on | the evening |
| W-G4 | Guide | Put a draft on the table for a set time; everyone sees it | the evening |
| W-G5 | Guide | Press "מי מסביר?" and one person explains for the team; they may pass once | the evening |
| W-M7 | Member | Take part from a phone: the table, the order, the notes, a hand, sound only | the evening |
| W-G6 | Guide | Someone is missing: give their piece to someone else, or tell it from the desk | the evening |
| W-M8 | Member | Leave in the middle of the course, tell the team in one line, and see my path go on | the workshop |
| W-G7 | Guide | Close the workshop when its works are explained | the workshop |

## Steps

1. **Pieces in the lesson file:** `::: part {#numbers} המספרים עצמם` with a body. The checker wants two or more, or none. The server gives a piece only to its holder and to guides until it is told. **It is never in the page's source for anyone else.** A test for who may and one for who may not.
2. **The data and commands** of section 5: `openWorkshop`, `takeSeat`, `leaveSeat`, `seatMember`, `dealParts`, `markPart`, `tellPart`, `closeWorkshop`, `setPlan`, `movePlan`, `putOnTable`, `addNote`, `pickSpeaker`. Domain first, with unit tests for: the last seat taken twice at once, leaving with a card in hand, fewer people than pieces, telling a piece twice.
3. **The crew of a workshop.** `openWorkshop` makes a `Crew` with `workshopId`. In `src/lib/server/board.ts`, a member may see the crew of any workshop they sit in, not only their home crew. Read how `crewId` is used in `board.ts` before changing it, and leave cohorts without workshops exactly as they are.
4. **The door**, then **my piece.** Match the pictures. **Stop and show the owner.**
5. **The thing I make** inside the workshop: the card in new clothes, with its five states as words. Writing here, linking, the reader's yes, all as they are.
6. **Notes on a draft,** outside the evening too.
7. **The evening.** `Live.svelte` keeps its connection, hands, recording and pair clock. Give it the new face and the running order. On a phone: the table fills the screen, and order, notes and people are tabs. Without the voice server on the laptop, everything except sound can still be walked.
8. A ready running order: open 5, pairs 8, on the table 30, the picked one explains 10, what we take 7.
9. Make **one full workshop in the demo**: "נתונים שמשקרים" with five pieces, and one in physics or history with four, so it is tried on two subjects.
10. Run the `rules-auditor` agent. Fix what it finds.

## Not in this phase

The new Explain screen (use today's), voices, labs, the desk's all-paths view, open nights.

## Done when

W-G1 to W-G7 are walked with three browsers as a guide and two members. Then write `atlas/GATE_PATH.md`: one page for one real evening with friends (what to prepare, minute by minute, what to watch, what to write down). **Stop. The owner teaches before phase 22.**
