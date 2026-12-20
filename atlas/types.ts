// Domain types. Phase 1 moves this file to src/lib/domain/types.ts.
// Times are ISO strings. Ids are passed in. Nothing here imports anything.

export type Locale = 'en' | 'he';
export type Role = 'owner' | 'teacher' | 'mentor' | 'student';
export type Level = 'apprentice' | 'builder' | 'reviewer' | 'lead';

/** users/{uid} */
export interface User {
  id: string;
  name: string;
  email: string;
  githubLogin?: string;
  locale: Locale;
  confirmed18At: string;
  createdAt: string;
}

/** invites/{sha256 of the code}. The code itself is never stored. */
export interface Invite {
  id: string;
  cohortId: string;
  role: Role;
  email?: string;
  expiresAt: string;
  usedBy?: string;
  revoked?: boolean;
}

/** cohorts/{id} */
export interface Cohort {
  id: string;
  name: string;
  courseIds: string[];
  startsOn: string; // YYYY-MM-DD, in timeZone
  timeZone: 'Asia/Jerusalem';
  cardPrefix: string; // "AMUD"
  nextCardNumber: number;
  crews: Crew[];
  status: 'forming' | 'running' | 'finished';
}

export interface Crew {
  id: string;
  name: string;
  memberIds: string[];
  repo?: string; // "org/name"
  sprint?: { n: number; goal: string; endsOn: string; target: number };
}

/** cohorts/{id}/members/{uid}. What the cohort may see. */
export interface Member {
  userId: string;
  name: string;
  role: Role;
  crewId?: string;
  level: Level;
  away: boolean; // all that others learn about On duty
  active: boolean; // false removes access everywhere
}

/** cohorts/{id}/private/{uid}. That student and teachers only. */
export interface MemberPrivate {
  userId: string;
  paid: boolean;
  duty: DutyPeriod[];
}

/** cohorts/{id}/teacherNotes/{uid}. Teachers only. The student cannot read it. */
export interface TeacherNote {
  userId: string;
  body: string;
  at: string;
}

export interface DutyPeriod {
  from: string;
  to?: string;
}

/** A pair for two weeks. cohorts/{id}/pairs/{pairId} */
export interface Pair {
  id: string;
  memberIds: string[]; // two, or three when the number is odd
  from: string;
  to: string;
}

/** courses/{courseId}/lessons/{lessonId}. Written only by the publish script. */
export interface Lesson {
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
  blocks: Block[];
}

export type BlockKind = 'text' | 'code' | 'image' | 'teacher' | 'show' | 'ship';

export interface Block {
  /** Stable for ever: notes, questions and recordings hang on it. */
  id: string;
  kind: BlockKind;
  md: string;
  /** For teacher notes: the block they belong to. */
  on?: string;
}

/** cohorts/{id}/questions/{id} */
export interface Question {
  id: string;
  lessonId: string;
  blockId: string;
  authorId: string;
  body: string;
  answers: { id: string; authorId: string; body: string; at: string }[];
  resolved: boolean;
  /** Teacher keeps it for the next cohort and for print. */
  kept: boolean;
  /** The student agreed to be named in print. */
  nameInPrint: boolean;
  at: string;
}

/** cohorts/{id}/classes/{id} */
export interface ClassSession {
  id: string;
  lessonId: string;
  teacherId: string;
  startsAt: string;
  minutes: number;
  state: 'planned' | 'live' | 'ended';
  liveBlockId?: string;
  /** Where the teacher was, in seconds from the start. Append only. */
  marks: { blockId: string; at: number }[];
  recording?: Recording;
}

export interface Recording {
  state: 'recording' | 'processing' | 'ready' | 'failed';
  /** One per continuous stretch; the player joins them on one clock. */
  segments: { start: number; seconds: number; video?: string; audio: string }[];
  seconds: number;
}

/** cohorts/{id}/classes/{id}/attendance/{uid} */
export interface Attendance {
  userId: string;
  liveSeconds: number;
  /** Set when the student has caught up instead of attending. */
  caughtUpAt?: string;
}

export type Stage = 'next' | 'building' | 'show' | 'explain' | 'shipped';
export const STAGES: Stage[] = ['next', 'building', 'show', 'explain', 'shipped'];

/** cohorts/{id}/cards/{key} */
export interface Card {
  key: string; // "AMUD-14"
  crewId: string;
  title: string;
  why: string;
  stage: Stage;
  ownerId?: string;
  reviewerId?: string;
  lessonId?: string;
  dueAt?: string;
  /** Deadline after On duty periods are added. Computed, never typed. */
  effectiveDueAt?: string;
  pr?: PullRequest;
  aiUse?: 'none' | 'helped' | 'wrote_most';
  explanation?: Explanation;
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

export interface Explanation {
  questions: { text: string; file?: string; lines?: string }[];
  mode: 'live' | 'recorded';
  audioPath?: string;
  tries: number;
  passed?: boolean;
  by?: string;
  at?: string;
}

/** Each 1 to 4. See POINTS_AND_GRADES.md. */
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
  cause: { type: 'card' | 'review' | 'question' | 'class'; id: string };
  at: string;
  reversedBy?: string;
}

/** cohorts/{id}/rooms/{id} */
export interface Room {
  id: string;
  kind: 'class' | 'pair' | 'crew' | 'table' | 'office';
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
  hiddenBy?: string;
}

/** cohorts/{id}/events/{id}. What happened, for the board's line and the teacher. */
export interface Event {
  id: string;
  actorId: string; // a user id, or "system"
  type: string;
  refs: { cardKey?: string; lessonId?: string; classId?: string; userId?: string };
  at: string;
}

export class Refused extends Error {
  constructor(
    public key: string,
    public vars: Record<string, string | number> = {}
  ) {
    super(key);
    this.name = 'Refused';
  }
}
