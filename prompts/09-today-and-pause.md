# Phase 9: today and pause

**Goal.** Open the app and know the one thing to do. Press Pause and stop worrying.

Read: `atlas/PRODUCT.md`, "Pause" in `atlas/POINTS_AND_SCORES.md`, `design/before/Today.png`. See the week logic in `reference/vanguard/vanguard-ui/src/lib/academy/student.svelte.ts`.

## Build

1. `nextStep(member, now)` as a pure function that returns one thing. Order: a session live now, a session within the hour, work sent back, your explanation is due, a partner waits for your reading, this week's page, take a card, rest. Test each, and ties.
2. Today: that step as one large line with one button, the four steps of the week, the crew's goal.
3. Pause: one tap. The pause clock is a pure function that computes `effectiveDueAt` from the periods. Test overlapping, open-ended, backdated and daylight-saving cases.
4. While away: the quiet list with text and sound sizes, what you missed in two lines written by the guide or the crew, hand over my cards.
5. Others see only "away". Never since when, how long or why. Test this in the rules.
6. Coming back: half an hour with the partner is offered, deadlines restart, and the plan for the week is made smaller.
7. Notices: in the app, on the phone's screen through web push, and by email. Live session opening, work sent back, someone waits for you, a guide's answer. Each can be turned off. Quiet from 23:00 to 07:00, on any days each member chooses, with nothing sent while paused. Ask for permission only after the first live session, and say why.
8. iPhone allows web push only after the site is on the home screen. Explain it with a picture, at the right moment.
9. Guide desk: who has gone quiet. Anyone with no step done in seven days who is not paused. One button to write to them.

## Done when

- Each of the 12 demo members, in 12 different situations, sees the right next step.
- A week paused in the middle of a course leaves no late card, no lost points and no trace in what others can read.

**Then stop. This is Gate 2.** Prepare the cohort checklist: rehearse restoring a backup, invite everyone, test each phone, print week 1, plan B if video fails.

**Not now:** calendar sync, weekly summary emails.
