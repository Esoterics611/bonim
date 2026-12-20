# Decisions

Add a row when something is settled. Never rewrite an old row. Add a new one that replaces it.

## Settled by the owner

| Date | Decision |
|---|---|
| 2026-12-20 | Own platform. No Zoom, Google Meet or Google Classroom. |
| 2026-12-20 | Students are 18 and over: before, during or after army service. |
| 2026-12-20 | Built new, taking working ideas from Vanguard, Chayolei and beis. |
| 2026-12-20 | Phone and computer use the same website. |
| 2026-12-20 | Firebase for launch and growth. Start small. |
| 2026-12-20 | Classes are recorded and kept. Course books may be printed. |
| 2026-12-20 | Points and grades for taking part. GitHub and a Scrum board for everyone. |
| 2026-12-20 | First courses: AI basics, blockchain, Playwright, drawn from existing repos. |

## Assumed by the kit, until the owner says otherwise

| # | Assumption | Change it by |
|---|---|---|
| 1 | Working name Amud, עמוד (page, pillar, speaking stand). Bonim was rejected by the owner on 2026-12-20 | `src/lib/config/brand.ts` |
| 2 | First real students use the web address from phase 2, not a laptop | `ARCHITECTURE.md` |
| 3 | LiveKit for video: its cloud first, own server later | Two settings |
| 4 | Recording happens in the teacher's browser, without students' cameras | `LIVE_CLASS.md` |
| 5 | No leaderboard of people and no streaks | `POINTS_AND_GRADES.md` |
| 6 | Level names are neutral, not army ranks | `src/lib/config/points.ts` |
| 7 | Cohort 1 takes Build with AI, then Playwright. Blockchain follows | `courses/` |
| 8 | Lessons are written in English first, then Hebrew. The interface has both from day one | `course.yaml` |
| 9 | Class is recorded in full, and a student may keep his voice out | `LIVE_CLASS.md` |
| 10 | About 12 students in 3 crews | Cohort settings |

## Open

| # | Question | Who |
|---|---|---|
| 1 | Final name and domain, after a lawyer checks the wording | Owner |
| 2 | Price, refunds, what happens when a student is called up | Owner |
| 3 | Second reviewer once there are more than about 24 students | Owner |
| 4 | Who reads the Hebrew, and who checks the finance and law books | Owner |
