# In your corner

One feature, for everyone: a member invites someone who cares about them to see what they make. A parent, a partner, a friend, an old boss. We call that person a **supporter**.

For a member under 18 it is also how a parent agrees, stays involved and keeps a say. "Parent" here always means a parent or legal guardian.

Screens: `design/before/Corner.png`, `design/before/ParentWeek.png`, `design/before/Consent.png`. In Hebrew the feature is לצידך.

## What a supporter gets

1. **The week, on one page.** What the member shipped, in plain words, with a link. Sent by email once a week. No jargon.
2. **Ask this at home.** One question about this week's work that anyone can ask and only the member can answer. It comes from the lesson's `home` line, and the member may change it. Explaining it to someone at home is practice for explaining it in the session.
3. **Try it.** The supporter uses the work and writes one line on what confused them. It reaches the member as feedback from a real user.
4. **Demo nights.** An invitation to watch. Supporters can ask questions at the end.

It never includes other members' work or full names, messages, recordings, or anything the member wrote about a lesson.

Supporters earn no points for a member. Nobody should lose out for having no one to invite.

## Two versions of one thing

| | 18 and over | Under 18 |
|---|---|---|
| Who | Anyone the member chooses, up to 3, or nobody | At least one parent. Others only if the parent agrees |
| What they see | Each item is off until the member turns it on | A fixed list: the week, attendance, scores, coming sessions, demo nights, who the guides are |
| Who can end it | The member, at once. The supporter is told only that it ended | The parent link stays while the member is under 18 |
| Consent | None needed | The parent's, and the member's own |
| Pause | The supporter sees nothing | The parent sees that it is on. The crew sees "away", as always |

**No secrets about watching.** A member can always open the exact page the supporter sees. A parent is told what they will not see: messages between members. The one exception is the channel between a member under 18 and the guides, which the parent can read. Both are told so at the top of that channel.

## Age

Ask one question when someone joins: "Are you 18 or over?"

- **Yes:** store `adult`. Ask nothing more.
- **No:** store `under18` and the month and year of their 18th birthday. Nothing else about age. Nobody but guides and the parent sees it.
- The youngest age is a cohort setting. It starts at 13, because GitHub and the AI tools we use start there. Under 13, we say no kindly and store nothing.
- On their 18th birthday the parent's powers end. The app asks the member, privately, whether to keep the parent in their corner as a supporter.

## A parent agrees

1. The member gives a parent's email or phone. Until the parent agrees, the member sees a waiting page and the public lesson. No name, work or message of theirs is shown to anyone.
2. The parent opens the link, signs in with their own email, and says who they are to the member. The member's and the parent's contact may not be the same.
3. Each thing is agreed separately. Every switch starts **off**.

| Consent | If no |
|---|---|
| Take part | Cannot join |
| Camera in live sessions | The server refuses camera. Voice and chat still work |
| Voice in recordings | Left out of the recorded sound |
| GitHub account | A guide puts the work online for them |
| AI tools, from the named list | Works with a partner's or guide's screen |
| First name in print | Printed without a name |
| Public record page | Cannot be turned on |

4. **The member says yes too.** If either says no, it is no.
5. A guide speaks with the parent, by phone or video, before the first session, and marks it done. An email address alone does not prove who someone is.
6. Each answer is stored with the time, the person and the exact text they agreed to. New text means asking again.
7. Taking consent back works that minute. Taking back "take part" ends access, and asks what to do with the member's work: keep a copy, then delete.

If two parents disagree, pause that item and let a person handle it. Do not write a rule for it in code.

## Safer rooms

Cohorts are **18 and over** or **under 18**. In this version they never mix. A member who turns 18 in the middle finishes with their cohort.

In an under-18 cohort:

- Every guide and mentor is an adult whom the owner has cleared: papers checked, with the date it runs out. The server refuses the role without it, and ends access when it lapses.
- At least two guides for each cohort.
- **No adult is alone with one member.** A guide's room opens only with two members, a second guide or the parent present. If someone leaves, everyone sees a notice, and the room closes after two minutes. The server decides this, not the screen.
- No private messages between one adult and one member. The guides' channel always includes every guide of the cohort, and the parent can read it.
- Partners and crews are members of the same cohort. Their rooms and channels can be entered by a guide, and say so at the door.
- The hall is open only at set hours with a guide on call. It starts at 16:00 to 21:30, and the cohort can change it.
- Crew projects on GitHub are private, and user names should not be real names.
- Nobody outside the cohort sees a member's name. Questions kept for the next cohort lose their author unless consent says otherwise.
- Recordings are deleted 30 days after the cohort ends.
- Supporters other than the parent get the weekly page only if the parent agrees.

## For everyone, every age

- **Report** is on every message, question, room and person. It goes to two people: a guide and the owner. If it is about one of them, it goes to the other. The reporter hears back.
- **Block** stops someone's messages to you and keeps you out of the same pair.
- Quiet hours for notices.
- Reported messages are kept as they were, even if edited or hidden later.

## AI tools and age

Checked December 2026. Check again before each cohort, on each company's own terms page.

- Claude accounts, Claude Code included, are for people of 18 and over.
- ChatGPT and Codex allow 13 and over with a parent's permission.
- GitHub and GitHub Copilot allow 13 and over.

So an under-18 cohort teaches the same method with tools from the second and third lines, and a guide may show Claude on their own screen. Keep the list in `courses/AI_TOOLS.md`, with the date and link for each. Lessons never name a tool a reader may not use.

## Before the first under-18 cohort opens

`UNDER_18_OPEN` starts off. The owner turns it on when every line is done. The app shows the list at the Guide desk.

- [ ] A lawyer has read the consent text, the privacy notice and the rules for staff clearance. Israeli law makes employers get police clearance before adults work, paid or as volunteers, in institutions serving minors. Ask whether an online network counts. We do it either way.
- [ ] Also ask about consent by one parent or both, how long consent records are kept, and the proposed privacy amendment on minors published in late 2026.
- [ ] An open night in such a cohort has its own rules, written and enforced: guests only from the parents' own list, no line or question reaches a member before a guide passed it, no voice, and a guide in the night the whole time. Until then planning one is refused.
- [ ] A live evening closes when one adult is left alone with one member, as the hall's rooms do.
- [ ] Two cleared guides.
- [ ] A written plan for a worrying report: who acts, how fast, whom to call, what the law requires us to report.
- [ ] The `rules-auditor` agent has no open findings on this feature.
- [ ] One real parent has gone through it on a phone and said what was unclear.
