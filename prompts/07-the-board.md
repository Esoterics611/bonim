# Phase 7: the board

Start only after Gate 1. Fix what broke there first.

**Goal.** A crew plans two weeks, works in GitHub, and the board keeps itself up to date.

Read: `atlas/POINTS_AND_SCORES.md` for what comes next, `design/before/Board.png`, GitHub's current docs on GitHub Apps and webhooks.

## Build

1. The board with five stages: Next, Building, Show, Explain, Shipped. Moves are commands with rules: one card each in Building, Show needs an open pull request, Shipped comes only from Explain. When a move is refused, say why.
2. Cards: what, why, owner, reader, lesson, due date. Made by hand, from a lesson's `ship` block for the whole crew, or from a GitHub issue.
3. On a phone, the board is one stage at a time with a swipe. Cards move with a button, not only by dragging. Dragging on a computer also works by keyboard.
4. Sprint: a goal in one sentence, an end date, a target. Planning takes one screen. At the end, unfinished cards are kept or returned, and the crew writes one line each on what helped and what to change.
5. A GitHub App on the members' organization, with the smallest permissions that work. It makes a crew's repository from a template, invites the crew, and listens.
6. Signed webhooks become commands from "system". A branch named `BON-14-…` moves the card to Building. A pull request naming it moves it to Show. Approval moves it to Explain. Merging and closing are shown. The order of events is not guaranteed, and the same event can arrive twice. Handle both.
7. Saved real webhook examples and `npm run webhook:replay`, so all of this works on the laptop.
8. The line of recent events under the board. Links both ways between card and pull request.
9. Crew template repository: README, `CLAUDE.md`, a pull request form asking what changed, how it was tested and how AI was used, and a check that runs tests.

## Watch for

Our board decides whether a card shipped. GitHub's branch protection is limited on private repositories in free organizations, so do not depend on it. Check the current limits.

## Done when

- From the laptop: branch, push, pull request, approval and merge move a card through, with nobody touching the board.
- The same webhook sent twice, or late, changes nothing wrong.
- A forged webhook is refused.

**Not now:** estimates, burndown charts, labels, several boards for one crew.
