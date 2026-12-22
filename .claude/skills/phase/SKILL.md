---
name: phase
description: Start or continue a build phase of the platform. Use when the owner says "next phase", "continue", "where are we", or names a file in prompts/.
---

1. Read `atlas/PROGRESS.md`. Say in two sentences which phase is open and what is left.
2. If a gate is next, stop. Say what the owner should do and what to watch for. Do not start the next phase until they say the gate is passed.
3. Read the phase file in `prompts/` and only the atlas files it names.
4. List its steps as tasks. Write the failing domain test for the first one.
5. Build one step at a time. Run the tests after each.
6. Before adding anything the phase does not name, check `atlas/SCOPE.md`.
7. Before finishing, look at each changed screen as a member would, and compare it with the best in `atlas/COMPETITIVE.md`: is this awesome, and better than the alternatives? Fix what is not.
8. Finish as `CLAUDE.md` says under "How a phase ends".
