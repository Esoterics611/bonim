# Phase 9b: in your corner

It does not hold up Gate 2 for an 18-and-over cohort. It must be finished before any cohort for under 18.

**Goal.** Anyone can invite someone to see what they make. A parent of a member under 18 can agree, follow along, and change their mind.

Read: all of `atlas/IN_YOUR_CORNER.md`, `design/before/Corner.png`, `design/before/ParentWeek.png`, `design/before/Consent.png`.

## Build

1. Domain first, as pure functions with tests: `canSee(supporter, member, item)`, `mayDo(member, action, consents)`, `turnsAdult(member, now)`, `roomMayStayOpen(people, cohort)`. Closed by default: a missing or old consent is a no.
2. Invite a supporter, accept, choose what they get, end it. Sign-in by email link. A supporter is not a member and can open nothing else.
3. The week page, made from what was shipped. "Ask this at home" from the lesson's `home` line. The member can preview it, and change the question.
4. "See exactly what they see" draws the same page from the same data. One component, not a copy.
5. Try it, with one line back to the member.
6. Demo night invitations: supporters watch and can raise a hand at the end. They never appear in another room.
7. Joining under 18: the waiting page, the parent's link, each consent with its exact text, the member's own yes, and the guide's call marked done.
8. Every consent checked on the server where it matters: room tokens for camera, the recorder for voice, print, record page, GitHub invitations.
9. Taking back consent: live rooms, recorder and public pages obey within a minute.
10. Clearance dates for guides and mentors, the two-guide minimum, and the open list at the Guide desk behind `UNDER_18_OPEN`.
11. The 18th birthday: powers end, the member is asked, the parent is told kindly.
12. Copy and deletion of data for a member under 18, asked for by the member or the parent.
13. All words in both languages, for a parent who has never heard of GitHub.

## Done when

- A property test tries random orders of consents, withdrawals and birthdays. Nothing is ever allowed without both yeses.
- With two browsers: an adult cannot stay in a room alone with one member of an under-18 cohort, by screen or by a token kept from before.
- A parent sees only their own child. Two parents in one cohort cannot learn about each other's.
- An adult member with no supporter sees no empty hole where one would be.
- The weekly page makes sense to someone who does not work with computers. Ask the owner to show it to one.
- The `rules-auditor` agent has no open findings.

**Not now:** cohorts of mixed ages, a parents' chat, payment by parents, ID checks.
