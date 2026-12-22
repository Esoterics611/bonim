# Phase 18: the next generation

**For a fresh session.** The owner (2026-12-22): "Take it further and harder. Make something good, unique, the next generation: the place to learn in the AI age, to replace the old research academies. Design it well. Make me proud." The owner's biggest rule (top of `CLAUDE.md`): **do not stifle creativity**. Limits are reviewed when we get there. Inside the product it may be called an academy, or a better word if you find one; never in marketing material (rule 10). Make the thing the owner means.

## Where it stands (2026-12-22)

The owner changed the order: **research and design first, on the strongest model; everything technical afterwards, on lower models.**

| Part | State |
|---|---|
| B, research and design | **Done.** `atlas/NEXT_GENERATION.md`, the screens in `design/next/` (open `index.html`), the research in `atlas/research/` |
| C, the hard check | **Done.** Section 8 of `NEXT_GENERATION.md`; the design was changed by it |
| The owner looks at the screens and says yes, no or change | **Yes, 2026-12-22.** The screens are approved as drawn |
| A, pictures of today's app | **Next.** It is slice 0 of the build |
| D, the build | **Next, from slice 1.** **Follow `atlas/NEXT_GENERATION_BUILD.md`**, slice by slice; it replaces the order in part D below |
| E, the user guide | Last, when the app looks like the screens |

**A session that builds starts like this:** read `CLAUDE.md`, the top of `atlas/PROGRESS.md`, `atlas/NEXT_GENERATION_BUILD.md`, and the mockups of its slice. Nothing else until a slice asks for it. One or two slices fit in a session.

## Start here

1. **Branch.** Everything through phase 17 is on `main` and on staging (2026-12-22). The research, the design and the build plan of phase 18 are on `main` too (merged 2026-12-22). Start from `main`. Later changes to those documents may still be on `claude/festive-thompson-kreh4n`; bring them in with `git fetch origin claude/festive-thompson-kreh4n && git merge --no-edit FETCH_HEAD`.
2. **Read, in this order:** `CLAUDE.md`; `atlas/PROGRESS.md` (phases 13 to 17 and "Later"); `atlas/PRODUCT.md`; `atlas/COMPETITIVE.md` (the verdict and the 15 changes); `atlas/DESIGN.md` ("The look"); `atlas/DESIGN_REVIEW.md`; `atlas/VISION_CHECK.md`; `atlas/WORKFLOWS.md`; `atlas/SCOPE.md`; `design/*.png`. Do not re-derive the code: read it only where a step needs it.
3. **Make a task list** for the five parts below, one task per step, and keep it current. Tell the owner in one line what you are on whenever a part starts.

## Part A: see it as it is (slice 0 of the build)

Run the app on the laptop (`npm run dev`, Node 24; data resets on restart). Sign in with `POST /dev/sign-in` (`uid` = `demo-ronnie` owner and guide, `demo-noam`, `demo-eden`, `demo-alex` members). The demo has no pairs: make them at the desk ("זוגות"). Its cohort starts on 2027-01-10.

Take a picture of **every screen** the workflows touch, as each person who uses it, at 390 px and at 1280 px, by day and by night. The people are:
- the owner, who makes courses and runs the network;
- a guide (מנחה), including one who joins next year and has never seen it;
- a member who is new to the subject, on a cheap phone with a weak connection;
- a member who is strong and impatient;
- a supporter in someone's corner;
- a visitor from the public.

Look at each picture as a designer would and write what you see. Use short throwaway scripts in the scratchpad, not new test suites (CLAUDE.md, Testing).

## Part B: the best learning experience on the planet (done)

Write `atlas/NEXT_GENERATION.md`. Go well past `COMPETITIVE.md`:

1. **What learning in the AI age is, here.** Anyone can get an answer from a machine. What is scarce is a person who can read a source closely, argue with a partner, build something real, and explain it without help, in front of people who care. AI is everywhere in the tools: the owner's course studio, the member's own AI tools, the guide's helpers. The human check is the product. SCOPE.md's limits (no AI tutor chat, no AI grading) are reviewed now, not obeyed blindly: if AI help in reading, practice or feedback makes the experience better without replacing the human check, design it, say what it costs, and build it if it earns its place.
2. **Study more, deeper.** Research the strongest learning programs, and also the best-designed products of any kind whose moves we could learn from: reading, writing, live rooms, presence, calm software, Hebrew and right-to-left typography. For each move you borrow, say where it is from, with a link. Anything you could not open and check is marked "(unchecked)".
3. **The concept.** One page that a stranger understands. What makes Bonim unlike anything else, and the five or six signature moments that only it has. Examples of such moments: the page the room reads together, the pair's line, the source on the page, the חיבור that becomes a book, the finish in front of people, the course that improves from what members said.
4. **The design system, version 2.**
   - Type: Hebrew first. Reading type and interface type. The scale.
   - Colour, by day and by night, with checked contrast.
   - Space and layout, from the phone to the wide screen.
   - Motion, with reduced motion.
   - Sound and haptics, where they help.
   - Components, and their states: empty, loading, failed, offline.
5. **Screen by screen.** For each main place (Today, Learn and the lesson page live and alone, the Hall and the pair, Build, Me and the חיבור, the desk and the course studio, the front page and the shelf), say what it is for in one line, the one main action, what changes and why. Make a mockup as HTML in `design/next/` and render it to PNG at 390 px and 1280 px, day and night.

## Part C: check yourself, hard, before building (done)

Add a section "Critique" to `NEXT_GENERATION.md` and revise the plan from it:

- **Not hallucinating.** Every claim about another program has a source or is marked unchecked. Every claim about Bonim is checked against the code and a picture. Remove anything you cannot back.
- **From each person in Part A.** Walk their week in the new design: what is better, what is worse, what is confusing, what takes longer.
- **Accessibility.** Right to left, screen readers, contrast, touch targets of at least 44 px, a weak connection (the lesson text comes first, rule 6), an old phone.
- **Rules.** The ones that still hold: no secrets (8), never claim what is not so (12), members under 18 (13), and the build rules that keep the app sound (one writer, closed by default, a pure domain). Every other limit, including SCOPE.md's "Not now", is reviewed: where the design breaks one, say which and why it is worth it.
- **Feasible for one owner and 12 members.** Hosting cost, the moving parts, what breaks at night. Cut what does not earn its place.

## Part D: build the new design

**Follow `atlas/NEXT_GENERATION_BUILD.md`.** What this part first said, for reference: build it in this order, keeping every workflow working: tokens and the shell; Today; the lesson page, alone and live; the Hall and the pair; Build; Me and the חיבור; the desk and the course studio; the front page and the shelf.

After each place:
- walk its workflows in `WORKFLOWS.md` and update their state;
- compare the screen with its mockup, day and night, at 390 px and 1280 px;
- fix what is worse;
- commit and push.

Fold in the open issues below where they belong:
- **Staging cannot read its database.** `/api/health` names the failing part. Fix what code can fix, and write what the owner must do in Render in `atlas/RUNBOOK.md`.
- **The lesson checker's messages are in English.** Move them to Hebrew (rule 4).
- **Card keys look like tickets.** Keys like "BON-12" read like a ticket system for a written piece on Tanya. Find a better face for written work.
- **Not built yet:** the closing session on the members' works, and the week's shelf (`COMPETITIVE.md` changes 7 and 8). Build them if the design calls for them.

Known traps:
- **Class names that Tailwind also uses get its styles.** `outline`, `hidden`, `grid`, `block` and `table` are examples. A component's own class can collide too: an existing `.clock` hid the pair clock.
- **This container cannot reach Sefaria or the Claude API.** Walk those parts against stand-ins: `LIBRARY_URL` points the library at one, and `ANTHROPIC_BASE_URL` points the SDK at one. Say they are untested for real.
- **The laptop has no voice server.** The guide's controls inside the live room cannot be seen there.

## Part E: the user guide

Write a beautiful guide for the owner and the next guides: `guide/index.html`, Hebrew labels exactly as on the screen, with pictures in `guide/img/`.
- One chapter per person: the owner, a guide, a member, a supporter, a visitor.
- One section per workflow in `WORKFLOWS.md`: what it is for, where to tap, a picture of each step on a phone, and what you see when it worked.
- A first-day checklist, and "when something goes wrong" (from `RUNBOOK.md`).

Make it readable on a phone. Publish it as a private page for the owner if the session has a publishing tool, and give the link.

## Done when

- `atlas/NEXT_GENERATION.md` has the research, the concept, the design system, the screens and the critique.
- `design/next/` has the mockups.
- The app looks like them, and every workflow works and is marked in `WORKFLOWS.md`.
- `guide/` has the guide.
- `npm run check && npm test` pass.
- PROGRESS and DECISIONS are updated.
- The branch is pushed.

Then **stop and report**:
- What the owner can now do.
- Where Bonim is now better than the best programs, and where not yet.
- What was not tested.

Deploy to staging only when the owner says so. The owner tests after this, and only then.
