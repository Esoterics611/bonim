// Domain types. Times are ISO strings. Ids are passed in. Nothing here imports anything but other types.

import type { Play } from './play.ts';

export type Locale = 'en' | 'he';
export type Role = 'owner' | 'guide' | 'member';
/** Times of day someone can usually meet. */
export type Hours = 'morning' | 'afternoon' | 'evening' | 'night';
export type AgeBand = 'adult' | 'under18';
export type Level = 'apprentice' | 'builder' | 'reviewer' | 'lead';

/** users/{uid} */
export interface User {
  id: string;
  name: string;
  email: string;
  githubLogin?: string;
  locale: Locale;
  agreedAt: string; // to the network rules
  /** Asked when joining, changeable in the room. No means left out of the recording mix. */
  voiceMayBeRecorded: boolean;
  ageBand: AgeBand;
  /** YYYY-MM, only for under18. Removed once reached. */
  turns18On?: string;
  /** Cohorts joined. Access still depends on the member document being active. */
  cohortIds: string[];
  /** Groups they asked to join, or wait in the line of. */
  asks?: string[];
  /** When they answered about their voice. Until then it is no. */
  voiceSaidAt?: string;
  /** When they can usually meet: partners are matched on it. */
  hours?: Hours[];
  /** Notices on the phone's screen: kinds turned off and quiet days (0 is Sunday). Quiet 23:00 to 07:00 always. */
  notices?: NoticePrefs;
  /** Notices before this were seen. */
  noticesSeenAt?: string;
  /** Supports in their corner now (supports/{id}), at most three. */
  corner?: string[];
  /** People whose messages they do not see, and who are never their partner. */
  blocked?: string[];
  /** The record page at /r/<address>: off until they turn it on. Scores only if they want. */
  record?: { address: string; on: boolean; scores: boolean; at: string };
  createdAt: string;
}

/** invites/{sha256 of the code}. The code itself is never stored. Read and written only by the server. */
export interface Invite {
  id: string;
  cohortId: string;
  /** owner is a claim, never an invite. */
  role: 'guide' | 'member';
  /** Only this email may use it. */
  email?: string;
  /** One person, or many. */
  many: boolean;
  expiresAt: string;
  createdBy: string;
  createdAt: string;
  uses: { userId: string; name: string; at: string }[];
  revoked: boolean;
  applicationId?: string;
}

/** applications/{id}. From the public page. Read and written only by the server. */
export interface Application {
  id: string;
  name: string;
  contact: string;
  link?: string;
  words?: string;
  /** The course they chose before asking. */
  courseId?: string;
  locale: Locale;
  at: string;
  status: 'new' | 'accepted' | 'declined';
  decidedBy?: string;
  inviteId?: string;
}

/** rates/{visitor key}. How often one visitor has sent the public form. */
export interface Rate {
  windowStart: string;
  count: number;
}

/** cohorts/{id} */
export interface Cohort {
  id: string;
  name: string;
  courseIds: string[];
  startsOn: string; // YYYY-MM-DD, in timeZone
  /** IANA name. A setting per cohort, 'Asia/Jerusalem' by default. */
  timeZone: string;
  cardPrefix: string; // "BON"
  nextCardNumber: number;
  crews: Crew[];
  status: 'forming' | 'running' | 'finished';
  /** Never mixed. Someone who turns 18 finishes with their cohort. */
  ages: AgeBand;
  /** under18 only. Starts at 13. */
  youngest?: number;
  /** under18 only. Local time, e.g. "16:00" to "21:30". */
  hallHours?: { from: string; to: string };
  /** Lessons the guide opened before their day, as `${courseId}/${lessonId}`. */
  opened?: string[];
  /** Cards made from a lesson's ship, as `${crewId}/${courseId}/${lessonId}`, so it is done once. */
  lessonCards?: string[];
  // A group anyone can find and join (domain/groups.ts). A cohort made before groups has none of these.
  door?: Door;
  seats?: number;
  /** Who sits, in the order they came. Members only; guides are not counted. */
  seated?: string[];
  /** Who waits for a seat in a full group, in the order they came. */
  waiting?: string[];
  /** 0 is Sunday. The time is Jerusalem's. */
  evening?: { day: number; time: string; minutes: number };
  guideId?: string;
  /** A line from the guide, for those who have not joined. */
  line?: string;
}

/** Who may take a seat: anyone; anyone the guide says yes to; only with a link. */
export type Door = 'open' | 'ask' | 'link';

/** waits/{id}. Someone who wants a course and has no group for it yet. Server only. Erased once they were written to. */
export interface Wait {
  id: string;
  courseId: string;
  email: string;
  /** Good days, 0 is Sunday. Empty: any. */
  days: number[];
  hours: Hours[];
  at: string;
  /** With an account: whose. */
  userId?: string;
  name?: string;
  /** Without one: the hash of a code their browser keeps. */
  keyHash?: string;
  /** A group was opened, and it is time to write to them. */
  told?: { cohortId: string; at: string };
}

/** cohorts/{id}/asks/{uid}. Someone who asked for a seat, and has an account. Guides and that person only, through the server. */
export interface GroupAsk {
  userId: string;
  name: string;
  email: string;
  words: string;
  letter: boolean;
  at: string;
  state: 'new' | 'no';
  by?: string;
}

export interface Crew {
  id: string;
  name: string;
  memberIds: string[];
  /** The team of a workshop (phase 21). A home crew has none. */
  workshopId?: string;
  repo?: string; // "org/name"
  /** The sprint on now, or the last one when `closedAt` is set. The whole record is in cohorts/{id}/sprints. */
  sprint?: { n: number; goal: string; endsOn: string; target: number; startedAt: string; closedAt?: string };
  /** Who has which card in Building: one card each. Kept here so a move can check it in one read. */
  building?: Record<string, string>;
}

/** cohorts/{id}/sprints/{crewId}_{n}. Planned on one screen; closed with one line each. */
export interface Sprint {
  crewId: string;
  n: number;
  goal: string;
  endsOn: string; // YYYY-MM-DD, in the cohort's time zone
  target: number; // cards to ship
  startedAt: string;
  by: string;
  closedAt?: string;
  /** Unfinished cards returned to Next when it closed. The rest were kept. */
  returned?: string[];
  /** One line each: what helped, what to change. */
  lines: Record<string, { helped: string; change: string; at: string }>;
}

/** cohorts/{id}/members/{uid}. What the cohort may see. */
export interface Member {
  userId: string;
  name: string;
  role: Role;
  crewId?: string;
  level: Level;
  away: boolean; // all that others learn about Pause
  active: boolean; // false removes access everywhere
  /** Crew ids of the workshops they sit in (phase 21): their talk and their table. */
  seats?: string[];
  /** They got up themselves, and may sit again. Someone taken out has no `left`. */
  left?: string;
  /** The first letter of their name may be shown to those who have not joined. */
  letter?: boolean;
}

/** cohorts/{id}/private/{uid}. That member and guides only. */
export interface MemberPrivate {
  userId: string;
  paid: boolean;
  pauses: PausePeriod[];
  /** "Ask this at home", changed by the member, by `${courseId}/${lessonId}`. */
  homeQuestions?: Record<string, string>;
  /** The secret end of the address their calendar follows (/calendar/…). */
  calendar?: string;
}

/** cohorts/{id}/guideNotes/{uid}. Guides only. The member cannot read it. */
export interface GuideNote {
  userId: string;
  body: string;
  at: string;
}

export interface PausePeriod {
  from: string;
  to?: string;
}

/** A subject, with its colour (atlas/PATH.md section 7). */
export type Field = 'stat' | 'phys' | 'econ' | 'law' | 'code' | 'hist' | 'write';

/** Lessons that lead to one thing made together. In the outline: `workshops`. */
export interface CourseWorkshop {
  id: string;
  title: string;
  /** The thing in your hand at the end, one line. */
  makes: string;
  /** Lesson numbers, in order (a lesson not written yet has no id). The last one's ship is the work. */
  lessons: number[];
  /** How many of its tries open it. The first lesson's when not set. */
  opensAfter?: number;
  evenings?: number;
  seats?: number;
  kind?: 'workshop' | 'lab';
}

/** courses/{id}. Written only by the publish script. */
export interface Course {
  id: string;
  title: Record<Locale, string>;
  weeks: number;
  lessons: CourseLesson[];
  /** Missing on courses published before phase 19: `fieldOf` answers for them. */
  field?: Field;
  /** The course is taught from an English text and stays in English, whatever the app around it speaks (owner, 2026-12-22). */
  language?: 'en';
  /** None: each lesson is its own workshop (`workshopsOf`). */
  workshops?: CourseWorkshop[];
  /** Who it is for, what it ends with, how it teaches: from the outline, and fed to the AI prompts. */
  for?: string;
  endsWith?: string;
  teaches?: string;
  face?: CourseFace;
}

/** What someone who was never here sees of a course. With none, the course is not on the shelf (domain/face.ts). */
export interface CourseFace {
  /** The question the course answers: the first thing anyone reads. */
  question: string;
  about: string;
  /** What is in hand at the end, and a line about it. */
  hold?: string;
  holdLine?: string;
  /** What one needs to know already. */
  needs?: string;
  /** Hours a week, as its author counts them ("4-6"). Without it the page gives the reading time. */
  hours?: string;
  /** `${lessonId}/${portionId}`: the one section anyone may read. */
  open?: string;
  /** A line for each part of the way, by workshop id. */
  parts?: Record<string, string>;
  /** Its drawing, in strokes (`readStroke`). */
  drawing?: string[];
  tone?: 'full' | 'pale' | 'ink';
  /** Its place on the shelf. */
  order?: number;
}

/** A lesson as the course lists it, before its page is published. */
export interface CourseLesson {
  id?: string;
  n: number;
  week: number;
  title: string;
  /** Empty for a page on the shelf. */
  ship: string;
  /** Pages to look things up in (a glossary, formulas): on the course's list, never on the path. */
  shelf?: true;
}

/** A pair for two weeks. cohorts/{id}/pairs/{pairId}, written when the guide announces the round. */
export interface Pair {
  id: string;
  n: number;
  memberIds: string[]; // two, or three when the number is odd or someone paused
  from: string;
  to: string;
  /** The pair's fixed weekly time, set by either partner: a day (0 is Sunday) and an hour, in the cohort's time zone. */
  weekly?: { day: number; time: string };
}

/** cohorts/{id}/pairLines/{lessonId}_{blockId}_{pairId}: what a pair said after a portion. Read by the server only. */
export interface PairLine {
  id: string;
  cohortId: string;
  courseId: string;
  lessonId: string;
  /** The discussion question it answers. */
  blockId: string;
  pairId: string;
  memberIds: string[];
  text: string;
  by: string;
  at: string;
}

/** cohorts/{id}/rounds/r{n}: the pairs for two weeks. A draft the guide changes, then announced. */
export interface Round {
  id: string;
  n: number;
  from: string;
  to: string;
  state: 'draft' | 'announced';
  /** Firestore keeps no list inside a list, so each group is a map. */
  groups: { memberIds: string[] }[];
}

/** cohorts/{id}/tables/{id}: a table that is there before anyone sits at it. */
export interface Table {
  id: string;
  kind: 'office';
  guideId: string;
  until: string;
}

/** cohorts/{id}/reports/{id}. Read by the server only; guides and the owner see it, never the one it is about. */
export interface Report {
  id: string;
  by: string;
  kind: 'message' | 'question' | 'room' | 'person';
  /** channelId/messageId, a question id, a room id or a user id */
  ref: string;
  /** Who it is about, when it is about someone. */
  about?: string;
  /** The words as they were when reported, kept even if edited or hidden later. */
  kept?: string;
  why: string;
  at: string;
  state: 'open' | 'answered';
  answer?: string;
  answeredBy?: string;
  answeredAt?: string;
}

/** cohorts/{id}/hidden/{channelId}_{messageId}. Guides only: what a guide hid, and who. */
export interface Hidden {
  channelId: string;
  message: Message;
  /** Files of the hidden message: no longer served to members. */
  paths: string[];
  by: string;
  at: string;
}

/**
 * courses/{courseId}/lessons/{lessonId}_{locale}: one document per language.
 * Written only by the publish script. Read only by the server, which renders it
 * after checking that the reader is in a cohort taking the course.
 */
export interface Lesson {
  /** The same in every language. Questions and recordings use this id. */
  id: string;
  courseId: string;
  n: number;
  week: number;
  title: string;
  locale: Locale;
  minutes: number;
  version: number;
  ship: string;
  explain: string[];
  /** One question anyone can ask at home. */
  home: string;
  /** A chapter of a book: read as pages, and talked about beside them. Written by book:lay. */
  book?: true;
  blocks: Block[];
}

/** portion: a portion's title. discuss: a question for partners to talk over at the end of a portion. */
/** source: words quoted from a text, with its reference (ספר יצירה ב, ד). */
/** part: a piece of a workshop's story, for one seat (phase 21). Its title is in `ref`. Never drawn with the lesson. */
/** play: the thing in your hands (phase 20). Its `md` is what it shows, in words. */
export type BlockKind = 'text' | 'code' | 'image' | 'guide' | 'show' | 'ship' | 'portion' | 'heading' | 'discuss' | 'source' | 'play' | 'part' | 'note' | 'reveal';

export interface Block {
  /** Stable for ever: notes, questions and recordings hang on it. */
  id: string;
  kind: BlockKind;
  /** Markdown. For a picture, the words that describe it. */
  md: string;
  /** For guide notes: the block they belong to. */
  on?: string;
  /** For code: the language after the fence. */
  lang?: string;
  /** For a picture: its path, such as img/fork.png. */
  src?: string;
  /** For a play block: the tool and its fields. */
  play?: Play;
  /** For a source: what it quotes, as the library names it (תניא, ליקוטי אמרים א׳). For a note or a hidden answer: its title. */
  ref?: string;
  /** For a heading inside a portion: ### is 3, #### is 4. */
  level?: 3 | 4;
  /** For a note: beside the text, the point to keep, or a mistake to avoid. */
  tone?: 'note' | 'key' | 'warn';
}

/** cohorts/{id}/questions/{id}. A question on one block of a lesson. */
export interface Question {
  id: string;
  courseId: string;
  lessonId: string;
  blockId: string;
  authorId: string;
  authorName: string;
  body: string;
  /** A picture sent with it: cohorts/{id}/pictures/{picture}.jpg, location data removed. */
  picture?: string;
  answers: Answer[];
  resolved: boolean;
  /** Guide keeps it for the next cohort and for print. */
  kept: boolean;
  /** The member agreed to be named in print and to later cohorts. */
  nameInPrint: boolean;
  at: string;
}

export interface Answer {
  id: string;
  authorId: string;
  authorName: string;
  /** Whether a guide wrote it: shown in yellow. */
  guide: boolean;
  body: string;
  at: string;
}

/**
 * courses/{courseId}/kept/{cohortId}_{questionId}. A question a guide kept, as later
 * cohorts see it. The asker's name only if they chose it; answers without names.
 */
export interface KeptQuestion {
  id: string;
  cohortId: string;
  cohortName: string;
  lessonId: string;
  blockId: string;
  body: string;
  authorName?: string;
  answers: { guide: boolean; body: string }[];
  at: string;
}

/**
 * cohorts/{id}/pageNotes/{id}. A guide's note written on the page. It belongs to the
 * cohort until the guide moves it into the lesson file.
 */
export interface PageNote {
  id: string;
  courseId: string;
  lessonId: string;
  blockId: string;
  authorId: string;
  authorName: string;
  body: string;
  at: string;
}

/** cohorts/{id}/reading/{uid}. Where a member is in each lesson, and what they finished. */
export interface Reading {
  userId: string;
  /** By `${courseId}/${lessonId}`: the block they were reading. */
  place: Record<string, string>;
  /** By `${courseId}/${lessonId}`: when they reached the end. */
  done: Record<string, string>;
  /** By `${courseId}/${lessonId}/${portionId}`: tries finished one at a time. Written from phase 20 on. */
  tries?: Record<string, { at: string; said?: string }>;
}

/** cohorts/{id}/paths/{uid}. Only what the member chose; the rest of a path is worked out. That member and guides read it. */
export interface PathChoice {
  userId: string;
  /** Workshop keys, `${courseId}/${workshopId}`, in the order wanted. What is not here was taken off. */
  order: string[];
  /** Workshop key -> when they got up from it. */
  left?: Record<string, string>;
  /** Lesson key -> the card of my small work there, or that I passed it by. */
  small?: Record<string, string>;
  changedAt: string;
}

/** One step of an evening's running order. */
export interface PlanStep {
  title: string;
  minutes: number;
  kind: 'open' | 'pairs' | 'table' | 'explain' | 'close';
}

/** cohorts/{id}/workshops/{id}: one running of a workshop. Read by the server only: it knows who holds what. */
export interface Workshop {
  id: string;
  /** `${courseId}/${workshopId}` */
  key: string;
  guideId: string;
  /** Its own crew, in the cohort's `crews`. */
  crewId: string;
  seats: number;
  memberIds: string[];
  /** Piece id -> who holds it. */
  parts?: Record<string, string>;
  /** Piece id -> when it was told. From then on everyone seated may read it. */
  told?: Record<string, string>;
  /** Piece id -> what its holder marked in it, and says about it. */
  marks?: Record<string, { pick?: number; text: string; at: string }>;
  /** Who -> the card of what they make. */
  works?: Record<string, string>;
  /** Live session ids. */
  evenings: string[];
  state: 'open' | 'running' | 'done';
  createdAt: string;
  closedAt?: string;
}

/** cohorts/{id}/guesses/{courseId}_{lessonId}_{blockId}: who chose what, once each. Read by the server only, which tells counts. */
export interface Guesses {
  /** uid -> the choice's number, from 1. */
  answers: Record<string, number>;
}

/** cohorts/{id}/live/{id} */
export interface LiveSession {
  id: string;
  courseId: string;
  lessonId: string;
  guideId: string;
  /** The wall time it was planned at, in `timeZone` (always Jerusalem). */
  startsLocal: string;
  timeZone: string;
  /** The same moment as an instant, for each member's own clock. */
  startsAt: string;
  minutes: number;
  state: 'planned' | 'live' | 'ended';
  startedAt?: string;
  endedAt?: string;
  liveBlockId?: string;
  /** Where the guide was, in seconds from the start. Append only. */
  marks: { blockId: string; at: number }[];
  /** Raised hands, oldest first. */
  hands: { userId: string; at: string }[];
  /** Who has the floor now. */
  floor?: string;
  /** Members the guide allows to share a screen. */
  sharers: string[];
  /** Who was given the floor, in seconds from the start: questions asked aloud, for the jump list. */
  floors?: { userId: string; at: number }[];
  recording?: Recording;
  /** "Go to your tables": members are at their tables until the guide calls them back. */
  tables?: boolean;
  /** Where to: each pair's table or each crew's (phase 16). Crews when not set. */
  tablesTo?: 'pairs' | 'crews';
  /** Tonight's pairs in a workshop evening, by number. */
  groups?: Record<string, string[]>;
  /** Which time tonight the pairs went out: each time has rooms of its own. */
  pairRound?: number;
  /** The pair clock: when it ends everyone is back in the session by themselves. */
  tablesUntil?: string;
  /** The last recording's version, kept after it is deleted: versions never repeat. */
  recordingVersion?: number;
  /** "What you missed", in two lines, by a guide: for whoever was away or absent. */
  missed?: { text: string; by: string; at: string };
  /** An evening of a workshop (phase 21): only its team and guides enter, and hear it later. */
  workshopId?: string;
  /** Its running order, which step is on, and since when. */
  plan?: PlanStep[];
  planAt?: number;
  planSince?: string;
  /** Whose draft everyone looks at, and until when. */
  /** The lesson page everyone has open in a workshop's evening, and where the guide is in it. Its marks are `lesson.block`. */
  page?: { lessonId: string; blockId: string };
  /** A workshop evening others of the cohort may look into, listening only (phase 23). */
  open?: boolean;
  onTable?: { cardKey: string; until: string; /** The place in it everyone looks at: a numbered cell, line or paragraph. */ pick?: number };
  /** Who was picked to explain for the team; who already did; who passed, once. */
  speaker?: string;
  spoke?: string[];
  passed?: string[];
}

/**
 * Made in the guide's browser, or attached from a file. Kept on the live session.
 * Files live in Storage under cohorts/{id}/recordings/{liveId}/: raw/{segment}/{part} as they
 * arrive, v{version}/ as the worker makes them. Only the current version is ever served.
 */
export interface Recording {
  state: 'recording' | 'processing' | 'ready' | 'failed';
  source: 'browser' | 'attached';
  /** The guide whose browser records it. Only theirs adds segments and parts. */
  by?: string;
  /** The recorder is running now. Everyone in the room sees "Live, recording" while it is. */
  on: boolean;
  /** One per continuous stretch: a recorder cannot swap its picture, so each share starts one. */
  segments: Segment[];
  /** Stretches the guide cut out, in seconds from Go live. */
  cuts: { from: number; to: number }[];
  /** Raised by each cut or attach. Files of version n are under v{n}/. */
  version: number;
  /** What plays, in order, made by the worker. Empty until it is ready. */
  pieces: Piece[];
  /** Playable seconds: the pieces added up. */
  seconds: number;
  /** The pieces' sound joined in one mono file: sound only, the lock screen, offline. */
  sound?: string;
  /** Why the worker failed, shown to the guide with a retry. */
  error?: string;
  /** A worker is on it until then; another run leaves it alone. */
  claim?: { by: string; until: string };
}

export interface Segment {
  /** s0, s1… from the browser; a1, a2… attached. */
  id: string;
  /** Seconds from Go live. Below 0 when an attached file began before. */
  start: number;
  /** What the recorder had: the guide's camera, a shared window, or sound alone. */
  picture: 'camera' | 'screen' | 'none';
  /** The file type the browser or the file had. */
  type: string;
  /** Parts sent, once the last is in. */
  parts?: number;
  /** True length, measured by the worker. */
  seconds?: number;
}

/** A stretch that plays: a segment, or the part of one left after a cut. */
export interface Piece {
  segmentId: string;
  /** Seconds from Go live. */
  start: number;
  /** Seconds into the segment's own file. */
  from: number;
  seconds: number;
  /** 720p and 480p H.264, under v{version}/. None for sound alone. */
  video?: { hd: string; sd: string };
}

/** cohorts/{id}/live/{id}/attendance/{uid} */
export interface Attendance {
  userId: string;
  liveSeconds: number;
  /** While in the room: when they last joined. */
  joinedAt?: string;
  /** The replay played to the end. */
  heardAt?: string;
  /** A question or answer they wrote on the page, since the session started. */
  wroteAt?: string;
  /** Set when the member has caught up instead of attending: heard and wrote, within seven days. */
  caughtUpAt?: string;
}

export type Stage = 'next' | 'building' | 'show' | 'explain' | 'shipped';
export const STAGES: Stage[] = ['next', 'building', 'show', 'explain', 'shipped'];

/** cohorts/{id}/cards/{key} */
export interface Card {
  key: string; // "BON-14"
  crewId: string;
  title: string;
  why: string;
  stage: Stage;
  ownerId?: string;
  /** The partner who reads the pull request. Their approval moves the card to Explain. */
  reviewerId?: string;
  /** `${courseId}/${lessonId}` */
  lessonId?: string;
  dueAt?: string;
  /** The branch GitHub told us about. */
  branch?: string;
  /** The issue it was made from. */
  issue?: { number: number; url: string };
  /** Deadline after Pause periods are added. Computed, never typed. */
  effectiveDueAt?: string;
  pr?: PullRequest;
  /** Written work, here instead of a pull request (phase 12): Markdown, handed in when done. */
  /** A small work on the way to a workshop's: between me and my partner, with no marks (src/lib/domain/small.ts). */
  small?: true;
  piece?: { md: string; at: string; handedIn?: string; /** In a workshop: the team may see the draft. */ shown?: boolean };
  /** Pinned on the draft by the team (phase 21). */
  notes?: { id: string; by: string; kind: 'works' | 'question' | 'idea'; text: string; at: string }[];
  /** The piece as HTML, drawn by the server for the board. Computed, never stored. */
  pieceHtml?: string;
  aiUse?: 'none' | 'helped' | 'wrote_most';
  explanation?: Explanation;
  /** The reader's short form, and whether the card's owner found it useful. */
  review?: Review;
  /** The last "not yet", in the examiner's words. */
  notYet?: { why: string; by: string; at: string };
  score?: Score;
  createdAt: string;
  movedAt: string;
}

export interface PullRequest {
  number: number;
  url: string;
  lines: number;
  state: 'open' | 'merged' | 'closed';
  checks: 'none' | 'running' | 'passed' | 'failed';
  approvedBy?: string;
}

/** cohorts/{c}/nights/{id}: guests walk along these works (phase 24). Read by the server only. */
export interface OpenNight {
	id: string;
	/** The random part of its public address. */
	link: string;
	title: string;
	guideId: string;
	startsAt: string;
	endsAt: string;
	state: 'planned' | 'open' | 'done';
	/** `q`: which of the maker's recorded answers guests hear, if any. */
	works: { key: string; uid: string; state: 'asked' | 'yes' | 'no'; q: number | null }[];
	/** How many lines stand beside each work. */
	lines?: Record<string, number>;
	/** When a question last rang each maker. */
	rang?: Record<string, string>;
	createdAt: string;
}
/** …/nights/{id}/lines/{id}: what a guest wrote beside a work. */
export interface NightLine {
	id: string;
	key: string;
	name: string;
	text: string;
	/** A question for the maker, not only a line. */
	ask: boolean;
	at: string;
	guest: string;
	hidden?: boolean;
	answer?: { text: string; at: string };
}

/** cohorts/{c}/hands/{uid}: someone asks the guide to come (phase 23). Gone after an hour. */
export interface Hand {
	userId: string;
	name: string;
	at: string;
	/** The page they are on. */
	where: string;
	/** The table where the guide will sit down beside them. */
	room: string;
	text?: string;
	/** The guide who is on the way. */
	coming?: { by: string; name: string };
}

/** cohorts/{c}/hours/usual: how often each hour of the week had someone in. Counts, never who. */
export interface UsualHours {
	since: string;
	/** The last hour counted, so an hour counts once. */
	last: string;
	/** `${day}-${hour}`, day 0 is Sunday. */
	n: Record<string, number>;
}

/** cohorts/{c}/voices/{id}: an explanation left at a stop, by choice (phase 22). Read by the server only. */
export interface Voice {
	id: string;
	userId: string;
	cardKey: string;
	/** The try it stands at: `${courseId}/${lessonId}/${portionId}`. */
	stop: string;
	question: string;
	audioPath: string;
	at: string;
	/** Who may hear it: this cohort, or later cohorts of the course too. */
	keep: 'cohort' | 'course';
	/** When its cohort began: `course` reaches the cohorts that began after it. */
	since: string;
	/** Who said it helped. The speaker sees how many, not who. */
	thanks: string[];
}

export interface Explanation {
  questions: { text: string; file?: string; lines?: string }[];
  mode: 'live' | 'recorded';
  /** Recorded answers, by question number: 90 seconds in one go each. */
  answers?: Record<string, { audioPath: string; at: string }>;
  audioPath?: string;
  tries: number;
  passed?: boolean;
  by?: string;
  at?: string;
}

export interface Review {
  by: string;
  works: string;
  question: string;
  suggestion: string;
  at: string;
  useful?: boolean;
}

/** Each 1 to 4. See POINTS_AND_SCORES.md. */
export interface Score {
  works: Mark;
  clear: Mark;
  tested: Mark;
  explained: Mark;
  note: string;
  by: string;
  at: string;
}
export type Mark = 1 | 2 | 3 | 4;

export type PointKind = 'shipping' | 'helping' | 'explaining' | 'showing_up';

/** cohorts/{id}/points/{id}. Append only. A correction is a new negative line. */
export interface PointLine {
  id: string; // built from its cause, so the same cause can never pay twice
  userId: string;
  kind: PointKind;
  points: number;
  cause: { type: 'card' | 'review' | 'question' | 'session'; id: string };
  at: string;
  reversedBy?: string;
  /** What it was for, in a few words: a card key, a session's lesson. */
  about?: string;
}

/** cohorts/{id}/presence/{uid}. A beat every 30 seconds. None for 60 seconds means gone. */
export interface Presence {
  userId: string;
  at: string; // the server's time
  where?: { roomId?: string; lessonId?: string };
  gone?: boolean;
}

/** cohorts/{id}/rooms/{id} */
export interface Room {
  id: string;
  kind: 'session' | 'pair' | 'crew' | 'table' | 'office';
  name: string;
  allowed: 'cohort' | string[];
  quiet?: boolean;
}

/** cohorts/{id}/channels/{id}/messages/{id}. Written by the browser under rules. */
export interface Message {
  id: string;
  authorId: string;
  body: string;
  files?: { path: string; kind: 'image' | 'file'; name: string }[];
  at: string;
  editedAt?: string;
  /** The message this one answers. */
  replyTo?: string;
  hiddenBy?: string;
  hiddenAt?: string;
}

/** supports/{id}. Someone in a member's corner. See IN_YOUR_CORNER.md. */
export interface Support {
  id: string;
  memberId: string;
  supporterId: string;
  kind: 'supporter' | 'parent'; // parent: a parent or legal guardian, only while under18
  shares: SupportItem[]; // chosen by the member; fixed for a parent
  from: string;
  endedAt?: string;
  /** As each wrote it: the supporter is not a member and has no user document. */
  supporterName: string;
  memberName: string;
}

/** supportInvites/{sha256 of the code}. Server only. */
export interface SupportInvite {
  id: string;
  memberId: string;
  memberName: string;
  shares: SupportItem[];
  createdAt: string;
  expiresAt: string;
  usedBy?: string;
  revoked?: boolean;
}

/** supports/{id}/tries/{id}: one line from a supporter who tried the work. */
export interface Try {
  id: string;
  cohortId: string;
  cardKey: string;
  line: string;
  at: string;
}
export type SupportItem = 'week' | 'demo' | 'try' | 'scores' | 'attendance' | 'sessions' | 'guides';

export type ConsentItem =
  | 'take_part'
  | 'camera'
  | 'voice_recorded'
  | 'github'
  | 'ai_tools'
  | 'name_in_print'
  | 'public_record';

/** members under 18 only: consents/{memberId}/answers/{id}. Append only; the latest wins.
 *  Allowed only when the parent and the member have both said yes to the current text. */
export interface ConsentAnswer {
  id: string;
  memberId: string;
  item: ConsentItem;
  by: { userId: string; as: 'parent' | 'member' };
  yes: boolean;
  textVersion: string;
  at: string;
}

/** clearances/{uid}. Owner only. Needed to guide an under18 cohort. */
export interface Clearance {
  userId: string;
  checkedBy: string;
  validUntil: string;
}

export type NoticeKind = 'live' | 'sentBack' | 'waits' | 'answer';
export const NOTICE_KINDS: NoticeKind[] = ['live', 'sentBack', 'waits', 'answer'];

export interface NoticePrefs {
  /** Kinds not sent to the phone's screen. They still show in the app. */
  off: NoticeKind[];
  /** Days with nothing sent, 0 (Sunday) to 6. */
  quietDays: number[];
}

/** users/{uid}/notices/{id} for one person; cohorts/{id}/notices/{id} for everyone in a cohort.
 *  Written by commands, in the same transaction. Read by the server only. */
export interface Notice {
  id: string;
  kind: NoticeKind;
  cohortId: string;
  /** A dictionary key and its values, so each reader sees it in their language. */
  text: string;
  vars: Record<string, string>;
  href: string;
  at: string;
  /** Who caused it: never told about their own act. */
  by: string;
}

/** users/{uid}/push/{id}: one device that agreed to notices on its screen. Server only. */
export interface PushDevice {
  id: string;
  endpoint: string;
  keys: { p256dh: string; auth: string };
  at: string;
}

/** cohorts/{id}/events/{id}. What happened, for the board's line and the guide. */
export interface Event {
  id: string;
  actorId: string; // a user id, or "system"
  type: string;
  refs: { cardKey?: string; lessonId?: string; sessionId?: string; userId?: string; crewId?: string; stage?: Stage; n?: number };
  at: string;
}

export class Refused extends Error {
  key: string;
  vars: Record<string, string | number>;
  // Plain fields, not constructor shorthand: Node runs this file without a TypeScript compiler.
  constructor(key: string, vars: Record<string, string | number> = {}) {
    super(key);
    this.name = 'Refused';
    this.key = key;
    this.vars = vars;
  }
}
