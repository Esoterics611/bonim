# Points and grades

Two different things, never mixed.

- **Points** say you took part. Anyone can earn them by doing the work, however good he already is.
- **Scores** say how good the work was. A person gives them and writes why.

## Points

| For | Points | When |
|---|---|---|
| Shipping | 20 | A card reaches Shipped |
| Explaining | 10 | The explanation passes. Trying again costs nothing |
| Helping | 8 | The owner of a card, or a teacher, marks your review useful. At most 5 a week |
| Helping | 8 | A teacher keeps your question or answer for the next cohort |
| Showing up | 5 | You attended a class, or caught up within seven days |

Rules:

- Each line names its cause, and its id is built from that cause, so nothing pays twice.
- Nothing is deleted. A correction is a negative line with a reason.
- No points for logging in, for messages or for time spent.
- A student sees his own total and where it came from. Others see his level. There is no ranking of people.
- Crews see a shared goal for the sprint.
- The numbers are in `src/lib/config/points.ts`.

## Levels

A level gives responsibility, as rank does in Vanguard. Points open the door. A teacher walks you through it.

| Level | Needs | Can then |
|---|---|---|
| Apprentice | Joining | Take cards |
| Builder | 100 points and one shipped card | Take issues on the platform itself |
| Reviewer | 400 points, 8 useful reviews, a teacher's yes | Approve a card into Explain |
| Crew lead | 800 points, a teacher's yes | Run a crew's sprint, hold a table |

Neutral names, because some students hold a real rank.

## Scoring a card

Each 1 to 4, with one written line of advice.

| | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| **Works** | Breaks on the main path | Main path works | Handles wrong input | Holds up for real users |
| **Clear** | Cannot be followed | Followed with help | Reads well | Others copy it |
| **Tested** | Nothing | The main path | Failures too | A break would be caught |
| **Explained** | Cannot say what it does | Says what | Says why | Says what he would change |

Below 2 on Explained, the card goes back to Building. Say it as "not yet".

## Explaining

1. When a card enters Explain, the reviewer picks up to three places in the change. The app suggests lines the student added, longest function first, never generated files or lock files.
2. Live in class, or recorded: the question appears, and sound records for 90 seconds in one go.
3. AI may have written the code. It may not answer. The student says how he used it. Saying so never lowers a score.
4. The reviewer passes it or asks one more thing.

A recorded answer can be read off a screen. That is why at least one in three explanations is live, and every final project is.

## Course result

The weights come from the accelerator's assessment.

| Part | Weight | From |
|---|---|---|
| Taking part | 20 | Weeks with at least one class and one act of helping, out of weeks not on duty |
| Cards | 30 | Average of all scores on the best 80% of shipped cards |
| Final project | 50 | Team score from the demo, adjusted for the person's own part, plus his live explanation |

70 and over: completed with distinction. 50 to 69: completed. Under 50: not yet, with a place in the next cohort. Show the sum and every part. Never show a number without its reasons.

## On duty

- It stops the clock on every deadline from that moment. Coming back adds the full time away.
- Weeks with four or more days on duty do not count in taking part.
- It can be set for past days, by the student, up to 14 days back. Nobody asks why.
- Cards he owns can be handed to the crew in one tap. No points are lost.
