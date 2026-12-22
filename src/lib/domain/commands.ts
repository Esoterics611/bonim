// Every change to program data is a Command, applied here by pure functions.
// The server runs it inside a Firestore transaction (src/lib/server/commands.ts):
//
//   1. needs(command, actor)  lists the documents to read
//   2. the server reads them in the transaction
//   3. applyCommand(...)      returns the documents to write and the events
//   4. the server writes only the documents that changed
//
// Nothing here reads the clock, makes ids or touches the network. `now` and
// `newId` are passed in, so the same input always gives the same result.

import { Refused } from './types.ts';
import type { Cohort, Course, Event, Locale, Member, User } from './types.ts';
import { applyDoors, doorsNeeds, seatsOfMember, parseDoors, type DoorsCommand } from './doors.ts';
import { applyPage, pageNeeds, parsePage, type PageCommand } from './page.ts';
import { applyLive, LIVE_TYPES, liveNeeds, parseLive, type LiveCommand } from './live.ts';
import { applyRecording, parseRecording, RECORDING_TYPES, recordingNeeds, type RecordingCommand } from './recording.ts';
import { applyHall, HALL_TYPES, hallNeeds, parseHall, type HallCommand } from './hall.ts';
import { applyAuthoring, AUTHORING_TYPES, authoringNeeds, type AuthoringCommand } from './authoring.ts';
import { applyBoard, BOARD_TYPES, boardNeeds, GITHUB_TYPES, parseBoard, SERVER_TYPES, type BoardCommand } from './board.ts';
import { applyToday, noticesFrom, parseToday, TODAY_TYPES, todayNeeds, type TodayCommand } from './today.ts';
import { applyCorner, CORNER_TYPES, cornerNeeds, parseCorner, type CornerCommand } from './corner.ts';
import { applyRecord, parseRecord, RECORD_TYPES, recordNeeds, type RecordCommand } from './record.ts';
import { applyWork, parseWork, WORK_TYPES, workNeeds, type WorkCommand } from './work.ts';
import { applyPair, PAIR_TYPES, pairNeeds, parsePair, type PairCommand } from './pairs.ts';
import { applyPath, PATH_TYPES, parsePath, pathNeeds, type PathCommand } from './path.ts';
import { applySmall, parseSmall, SMALL_TYPES, smallNeeds, type SmallCommand } from './small.ts';
import { applyNight, NIGHT_TYPES, nightNeeds, parseNight, type GuestCommand, type NightCommand } from './night.ts';
import { applyVoice, parseVoice, VOICE_TYPES, voiceNeeds, type VoiceCommand } from './voice.ts';
import { applyWorkshop, parseWorkshop, WORKSHOP_TYPES, workshopNeeds, type WorkshopCommand } from './workshop.ts';
import { applyGroup, GROUP_TYPES, groupNeeds, parseGroup, type GroupCommand } from './groups.ts';
import { applyWait, parseWait, WAIT_TYPES, waitNeeds, type WaitCommand } from './waits.ts';
import { applyFinish, FINISH_TYPES, finishNeeds, parseFinish, type FinishCommand } from './finish.ts';

export type Command =
	| {
			type: 'createCohort';
			name: string;
			courseIds: string[];
			startsOn: string;
			timeZone: string;
			cardPrefix: string;
	  }
	| { type: 'setLocale'; locale: Locale }
	/** Whether my voice may go into recordings. Asked when joining, changeable in the room. */
	| { type: 'setVoice'; voiceMayBeRecorded: boolean }
	| DoorsCommand
	| PageCommand
	| LiveCommand
	| RecordingCommand
	| HallCommand
	| AuthoringCommand
	| BoardCommand
	| TodayCommand
	| CornerCommand
	| RecordCommand
	| WorkCommand
	| PairCommand
	| PathCommand
	| VoiceCommand
	| NightCommand
	| SmallCommand
	| GuestCommand
	| WorkshopCommand
	| FinishCommand
	| GroupCommand
	| WaitCommand;

export type CommandType = Command['type'];

/** Who sends a command. `owner` comes from a claim set by `npm run owner:grant`, never by a form. */
export interface Actor {
	uid: string;
	owner: boolean;
}

/** Documents by path. `null` means the document does not exist. */
export type Docs = Record<string, unknown>;

export interface Result {
	/** Whole documents to write, by path. `null` deletes. */
	docs: Record<string, object | null>;
	events: { cohortId: string; event: Event }[];
}

export const LIMITS = { name: 80, courses: 20 };
const LOCALES: Locale[] = ['en', 'he'];

/**
 * The documents a command must read. Decided before anything is read; a workshop's command is asked
 * once more with what was read (`read`), because its course says which lessons it has.
 */
export function needs(cmd: Command, actor: Actor, read?: Docs): string[] {
	switch (cmd.type) {
		case 'createCohort':
			return [`users/${actor.uid}`, ...cmd.courseIds.map((id) => `courses/${id}`)];
		case 'setLocale':
		case 'setVoice':
			return [`users/${actor.uid}`];
		default:
			if (isWait(cmd)) return waitNeeds(cmd, actor);
			if (isGroupCmd(cmd)) return groupNeeds(cmd, actor, read);
			if (isToday(cmd)) return todayNeeds(cmd, actor);
			if (isCorner(cmd)) return cornerNeeds(cmd, actor);
			if (isRecord(cmd)) return recordNeeds(cmd, actor);
			if (isWork(cmd)) return workNeeds(cmd, actor);
			if (isPair(cmd)) return pairNeeds(cmd, actor);
			if (isWorkshop(cmd)) return workshopNeeds(cmd, actor, read);
			if (isSmall(cmd)) return smallNeeds(cmd, actor, read);
			if (isNight(cmd)) return nightNeeds(cmd, actor, read);
			if (isVoice(cmd)) return voiceNeeds(cmd, actor, read);
			if (isPath(cmd)) return pathNeeds(cmd, actor);
			if (isFinish(cmd)) return finishNeeds(cmd, actor);
			if (isBoard(cmd)) return boardNeeds(cmd, actor);
			if (isAuthoring(cmd)) return authoringNeeds(cmd);
			if (isHall(cmd)) return hallNeeds(cmd, actor);
			if (isRecording(cmd)) return recordingNeeds(cmd, actor);
			if (isLive(cmd)) return liveNeeds(cmd, actor);
			return isPage(cmd) ? pageNeeds(cmd, actor) : [...doorsNeeds(cmd, actor), ...(cmd.type === 'removeMember' && read ? seatsOfMember(read, cmd.cohortId, cmd.userId) : [])];
	}
}

/** Apply a command as `actor`. Throws `Refused` with a dictionary key when it may not happen. */
export function applyCommand(
	state: Docs,
	actor: Actor,
	cmd: Command,
	now: string,
	newId: () => string
): Result {
	const result = applyOne(state, actor, cmd, now, newId);
	// The notices it causes (a session live, a card sent back, ...), in the same transaction.
	const notices = noticesFrom(actor, state, result.docs, now, newId);
	return Object.keys(notices).length ? { ...result, docs: { ...result.docs, ...notices } } : result;
}

function applyOne(state: Docs, actor: Actor, cmd: Command, now: string, newId: () => string): Result {
	switch (cmd.type) {
		case 'createCohort':
			return createCohort(state, actor, cmd, now, newId);
		case 'setLocale':
			return setLocale(state, actor, cmd);
		case 'setVoice': {
			const user = state[`users/${actor.uid}`] as User | null;
			if (!user) throw new Refused('refused.noUser');
			return { docs: { [`users/${actor.uid}`]: { ...user, voiceMayBeRecorded: cmd.voiceMayBeRecorded, voiceSaidAt: now } }, events: [] };
		}
		default:
			if (isWait(cmd)) return applyWait(state, actor, cmd, now, newId);
			if (isGroupCmd(cmd)) return applyGroup(state, actor, cmd, now, newId);
			if (isToday(cmd)) return applyToday(state, actor, cmd, now, newId);
			if (isCorner(cmd)) return applyCorner(state, actor, cmd, now, newId);
			if (isRecord(cmd)) return applyRecord(state, actor, cmd, now);
			if (isWork(cmd)) return applyWork(state, actor, cmd, now, newId);
			if (isPair(cmd)) return applyPair(state, actor, cmd, now);
			if (isWorkshop(cmd)) return applyWorkshop(state, actor, cmd, now, newId);
			if (isSmall(cmd)) return applySmall(state, actor, cmd, now);
			if (isNight(cmd)) return applyNight(state, actor, cmd, now, newId);
			if (isVoice(cmd)) return applyVoice(state, actor, cmd, now, newId);
			if (isPath(cmd)) return applyPath(state, actor, cmd, now);
			if (isFinish(cmd)) return applyFinish(state, actor, cmd, now);
			if (isBoard(cmd)) return applyBoard(state, actor, cmd, now, newId);
			if (isAuthoring(cmd)) return applyAuthoring(state, actor, cmd, now);
			if (isHall(cmd)) return applyHall(state, actor, cmd, now, newId);
			if (isRecording(cmd)) return applyRecording(state, actor, cmd, now);
			if (isLive(cmd)) return applyLive(state, actor, cmd, now, newId);
			return isPage(cmd) ? applyPage(state, actor, cmd, now, newId) : applyDoors(state, actor, cmd, now, newId);
	}
}

function createCohort(
	state: Docs,
	actor: Actor,
	cmd: Extract<Command, { type: 'createCohort' }>,
	now: string,
	newId: () => string
): Result {
	if (!actor.owner) throw new Refused('refused.notOwner');
	const me = state[`users/${actor.uid}`] as User | null | undefined;
	if (!me) throw new Refused('refused.noUser');

	const name = cmd.name.trim();
	if (!name || name.length > LIMITS.name) throw new Refused('refused.badName', { max: LIMITS.name });
	for (const id of cmd.courseIds) {
		if (!(state[`courses/${id}`] as Course | null | undefined)) {
			throw new Refused('refused.unknownCourse', { id });
		}
	}
	if (!isCalendarDate(cmd.startsOn)) throw new Refused('refused.badDate');
	if (!isTimeZone(cmd.timeZone)) throw new Refused('refused.badTimeZone');
	if (!/^[A-Z]{2,5}$/.test(cmd.cardPrefix)) throw new Refused('refused.badCardPrefix');

	const id = newId();
	const cohort: Cohort = {
		id,
		name,
		courseIds: [...new Set(cmd.courseIds)],
		startsOn: cmd.startsOn,
		timeZone: cmd.timeZone,
		cardPrefix: cmd.cardPrefix,
		nextCardNumber: 1,
		crews: [],
		status: 'forming',
		// Adult only until phase 9b and the owner turns UNDER_18_OPEN on.
		ages: 'adult'
	};
	const member: Member = {
		userId: actor.uid,
		name: me.name,
		role: 'owner',
		level: 'apprentice',
		away: false,
		active: true
	};
	return {
		docs: {
			[`cohorts/${id}`]: cohort,
			[`cohorts/${id}/members/${actor.uid}`]: member,
			[`cohorts/${id}/private/${actor.uid}`]: { userId: actor.uid, paid: false, pauses: [] },
			[`users/${actor.uid}`]: { ...me, cohortIds: [...new Set([...(me.cohortIds ?? []), id])] }
		},
		events: [{ cohortId: id, event: event(newId(), actor, 'cohort_created', now) }]
	};
}

function setLocale(state: Docs, actor: Actor, cmd: Extract<Command, { type: 'setLocale' }>): Result {
	const me = state[`users/${actor.uid}`] as User | null | undefined;
	if (!me) throw new Refused('refused.noUser');
	if (me.locale === cmd.locale) return { docs: {}, events: [] };
	return { docs: { [`users/${actor.uid}`]: { ...me, locale: cmd.locale } }, events: [] };
}

const PAGE_TYPES = new Set<string>(['askQuestion', 'answerQuestion', 'setResolved', 'keepQuestion', 'setNameInPrint', 'savePageNote', 'openLesson', 'saveReadingPlace']);
const isPage = (cmd: Command): cmd is PageCommand => PAGE_TYPES.has(cmd.type);
const isLive = (cmd: Command): cmd is LiveCommand => LIVE_TYPES.has(cmd.type);
const isHall = (cmd: Command): cmd is HallCommand => HALL_TYPES.has(cmd.type);
const isRecording = (cmd: Command): cmd is RecordingCommand => RECORDING_TYPES.has(cmd.type);
const isBoard = (cmd: Command): cmd is BoardCommand => BOARD_TYPES.has(cmd.type) || GITHUB_TYPES.has(cmd.type) || SERVER_TYPES.has(cmd.type);
const isAuthoring = (cmd: Command): cmd is AuthoringCommand => AUTHORING_TYPES.has(cmd.type);
const isToday = (cmd: Command): cmd is TodayCommand => TODAY_TYPES.has(cmd.type);
const isCorner = (cmd: Command): cmd is CornerCommand => CORNER_TYPES.has(cmd.type);
const isRecord = (cmd: Command): cmd is RecordCommand => RECORD_TYPES.has(cmd.type);
const isWork = (cmd: Command): cmd is WorkCommand => WORK_TYPES.has(cmd.type);
const isPair = (cmd: Command): cmd is PairCommand => PAIR_TYPES.has(cmd.type);
const isWorkshop = (cmd: Command): cmd is WorkshopCommand => WORKSHOP_TYPES.has(cmd.type);
const isSmall = (cmd: Command): cmd is SmallCommand => SMALL_TYPES.has(cmd.type);
const isNight = (cmd: Command): cmd is NightCommand | GuestCommand => NIGHT_TYPES.has(cmd.type);
const isWait = (cmd: Command): cmd is WaitCommand => WAIT_TYPES.has(cmd.type);
const isGroupCmd = (cmd: Command): cmd is GroupCommand => GROUP_TYPES.has(cmd.type);
const isVoice = (cmd: Command): cmd is VoiceCommand => VOICE_TYPES.has(cmd.type);
const isPath = (cmd: Command): cmd is PathCommand => PATH_TYPES.has(cmd.type);
const isFinish = (cmd: Command): cmd is FinishCommand => FINISH_TYPES.has(cmd.type);

function event(id: string, actor: Actor, type: string, at: string, refs: Event['refs'] = {}): Event {
	return { id, actorId: actor.uid, type, refs, at };
}

/** YYYY-MM-DD that exists on the calendar. */
export function isCalendarDate(s: string): boolean {
	const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
	if (!m) return false;
	const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
	const date = new Date(Date.UTC(y, mo - 1, d));
	return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d;
}

/** An IANA time zone name this runtime knows. */
export function isTimeZone(s: string): boolean {
	if (!s || s.length > 64) return false;
	try {
		new Intl.DateTimeFormat('en', { timeZone: s });
		return true;
	} catch {
		return false;
	}
}

// ── Untrusted input ─────────────────────────────────────────────────

/**
 * Turn a request body into a Command, keeping only the fields the command has.
 * Shape only: whether it may happen is decided by applyCommand.
 */
export function parseCommand(x: unknown): Command {
	const bad = (): never => {
		throw new Refused('refused.badInput');
	};
	if (!x || typeof x !== 'object' || Array.isArray(x)) bad();
	const c = x as Record<string, unknown>;
	const str = (v: unknown, max: number): string => (typeof v === 'string' && v.length <= max ? v : bad());

	switch (c.type) {
		case 'createCohort': {
			const ids = c.courseIds;
			if (!Array.isArray(ids) || ids.length === 0 || ids.length > LIMITS.courses) bad();
			return {
				type: 'createCohort',
				name: str(c.name, 200),
				courseIds: (ids as unknown[]).map((id) => {
					const s = str(id, 64);
					return /^[a-z0-9-]+$/.test(s) ? s : bad();
				}),
				startsOn: str(c.startsOn, 10),
				timeZone: str(c.timeZone, 64),
				cardPrefix: str(c.cardPrefix, 8)
			};
		}
		case 'setLocale':
			return LOCALES.includes(c.locale as Locale) ? { type: 'setLocale', locale: c.locale as Locale } : bad();
		case 'setVoice':
			return typeof c.voiceMayBeRecorded === 'boolean' ? { type: 'setVoice', voiceMayBeRecorded: c.voiceMayBeRecorded } : bad();
		default:
			return parseDoors(c, bad) ?? parsePage(c, bad) ?? parseLive(c, bad) ?? parseRecording(c, bad) ?? parseHall(c, bad) ?? parseBoard(c, bad) ?? parseToday(c, bad) ?? parseCorner(c, bad) ?? parseRecord(c, bad) ?? parseWork(c, bad) ?? parsePair(c, bad) ?? parsePath(c, bad) ?? parseVoice(c, bad) ?? parseNight(c, bad) ?? parseSmall(c, bad) ?? parseWorkshop(c, bad) ?? parseFinish(c, bad) ?? parseGroup(c, bad) ?? parseWait(c, bad) ?? bad();
	}
}
