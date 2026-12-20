# Points and scores

Two different things, never mixed.

- **Points** say you took part. Anyone can earn them by doing the work, however good they already are.
- **Scores** say how good the work was. A person gives them and writes why.

## Points

| For | Points | When |
|---|---|---|
| Shipping | 20 | A card reaches Shipped |
| Explaining | 10 | The explanation passes. Trying again costs nothing |
| Helping | 8 | The owner of a card, or a guide, marks your review useful. At most 5 a week |
| Helping | 8 | A guide keeps your question or answer for the next cohort |
| Showing up | 5 | You attended a live session, or caught up within seven days |

Rules:

- Each line names its cause, and its id is built from that cause, so nothing pays twice.
- Nothing is deleted. A correction is a negative line with a reason.
- No points for logging in, for messages or for time spent.
- Members see their own total and where it came from. Others see only the level. There is no ranking of people.
- Crews see a shared goal for the sprint.
- The numbers are in `src/lib/config/points.ts`.

## Levels

A level gives responsibility. Points open the door. A guide walks you through it.

| Level | Needs | Can then |
|---|---|---|
| Apprentice | Joining | Take cards |
| Builder | 100 points and one shipped card | Take issues on the platform itself |
| Reviewer | 400 points, 8 useful reviews, a guide's yes | Run explanations and score cards for others |
| Crew lead | 800 points, a guide's yes | Run a crew's sprint, hold a table |

## Scoring a card

Each 1 to 4, with one written line of advice.

| | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| **Works** | Breaks on the main path | Main path works | Handles wrong input | Holds up for real users |
| **Clear** | Cannot be followed | Followed with help | Reads well | Others copy it |
| **Tested** | Nothing | The main path | Failures too | A break would be caught |
| **Explained** | Cannot say what it does | Says what | Says why | Says what they would change |

Below 2 on Explained, the card goes back to Building. Say it as "not yet".

## Explaining

A card enters Explain when the partner approves its pull request on GitHub. From there the guide, or a member at Reviewer level, runs the explanation and gives the score.

1. When a card enters Explain, the guide picks up to three places in the change. The app suggests lines the member added, longest function first, never generated files or lock files.
2. Live in a session, or recorded: the question appears, and sound records for 90 seconds in one go.
3. AI may have written the code. It may not answer. The member says how they used it. Saying so never lowers a score.
4. The guide passes it or asks one more thing.

A recorded answer can be read off a screen. That is why at least one in three explanations is live, and every final project is.

## Course result

The weights come from the accelerator's assessment.

| Part | Weight | From |
|---|---|---|
| Taking part | 20 | Weeks with at least one live session and one act of helping, out of weeks not paused |
| Cards | 30 | Average of all scores on the best 80% of shipped cards |
| Final project | 50 | Team score from the demo, adjusted for the person's own part, plus their live explanation |

50 and over: finished. Under 50: not yet, with a place in the next cohort. Show the sum and every part. Never show a number without its reasons.

Demo scoring follows `reference/vanguard-accelerator/business/DEMO_DAY.md`, without its awards.

## Pause

- It stops the clock on every deadline from that moment. Coming back adds the full time away.
- Weeks with four or more days paused do not count in taking part.
- It can be set for past days, by the member, up to 14 days back. Nobody asks why.
- Their cards can be handed to the crew in one tap. No points are lost.
