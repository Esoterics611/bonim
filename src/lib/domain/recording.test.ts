import { describe, expect, it } from 'vitest';
import { applyCommand, parseCommand, type Actor, type Command, type Docs } from './commands.ts';
import { attendancePath, LIVE_TIME_ZONE, livePath } from './live.ts';
import {
	blockAt,
	claimRecording,
	readClock,
	inMix,
	jumpList,
	mayUploadPart,
	planPieces,
	playTimes,
	recordingFailed,
	recordingMade,
	renewClaim,
	voiceRecordable,
	toPlay,
	toSession
} from './recording.ts';
import { Refused, type Attendance, type Cohort, type LiveSession, type Member, type Piece, type Question, type Recording, type Segment } from './types.ts';

const STARTED = '2027-01-14T18:00:00.000Z';
const at = (seconds: number) => new Date(Date.parse(STARTED) + seconds * 1000).toISOString();
const guide: Actor = { uid: 'u-guide', owner: false };
const eden: Actor = { uid: 'u-eden', owner: false };
const outsider: Actor = { uid: 'u-out', owner: false };

const cohort: Cohort = {
	id: 'c1',
	name: 'Cohort 1',
	courseIds: ['tz'],
	startsOn: '2027-01-10',
	timeZone: 'Asia/Jerusalem',
	cardPrefix: 'BON',
	nextCardNumber: 1,
	crews: [],
	status: 'running',
	ages: 'adult'
};
const member = (userId: string, role: Member['role']): Member => ({ userId, name: userId, role, level: 'apprentice', away: false, active: true });
const live = (over: Partial<LiveSession> = {}): LiveSession => ({
	id: 'l1',
	courseId: 'tz',
	lessonId: 'gates',
	guideId: 'u-guide',
	startsLocal: '2027-01-14T20:00',
	timeZone: LIVE_TIME_ZONE,
	startsAt: STARTED,
	minutes: 90,
	state: 'live',
	startedAt: STARTED,
	marks: [],
	hands: [],
	sharers: [],
	...over
});
const rec = (over: Partial<Recording> = {}): Recording => ({
	state: 'recording',
	source: 'browser',
	by: 'u-guide',
	on: true,
	segments: [],
	cuts: [],
	version: 1,
	pieces: [],
	seconds: 0,
	...over
});
const seg = (id: string, start: number, over: Partial<Segment> = {}): Segment => ({ id, start, picture: 'camera', type: 'video/webm', ...over });

function world(l: LiveSession | null, extra: Docs = {}): Docs {
	return {
		'cohorts/c1': cohort,
		'cohorts/c1/members/u-guide': member('u-guide', 'guide'),
		'cohorts/c1/members/u-eden': member('u-eden', 'member'),
		'cohorts/c1/members/u-out': null,
		[livePath('c1', 'l1')]: l,
		[attendancePath('c1', 'l1', 'u-eden')]: null,
		...extra
	};
}
function run(state: Docs, actor: Actor, cmd: Record<string, unknown>, now: string) {
	return applyCommand(state, actor, parseCommand({ cohortId: 'c1', liveId: 'l1', ...cmd } as Command), now, () => 'new');
}
const refusal = (f: () => unknown) => {
	try {
		f();
	} catch (e) {
		if (e instanceof Refused) return e.key;
		throw e;
	}
	return 'allowed';
};
const after = (r: { docs: Record<string, object | null> }) => (r.docs[livePath('c1', 'l1')] as LiveSession).recording!;

describe('the recorder in the guide’s browser', () => {
	it('starts a segment where it began, not where the message arrived', () => {
		const r = run(world(live()), guide, { type: 'startSegment', segmentId: 's0', agoMs: 1500, picture: 'camera', mime: 'video/webm' }, at(62));
		expect(after(r)).toMatchObject({ state: 'recording', source: 'browser', on: true, segments: [{ id: 's0', start: 60.5, picture: 'camera' }] });
	});

	it('is the guide’s alone, and only while the session is live', () => {
		const start = { type: 'startSegment', segmentId: 's0', agoMs: 0, picture: 'camera', mime: 'video/webm' };
		expect(refusal(() => run(world(live()), eden, start, at(5)))).toBe('refused.notGuide');
		expect(refusal(() => run(world(live({ state: 'planned', startedAt: undefined })), guide, start, at(5)))).toBe('refused.liveNotStarted');
		expect(refusal(() => run(world(live({ state: 'ended', endedAt: at(9) })), guide, start, at(10)))).toBe('refused.liveNotStarted');
	});

	it('starting the same segment twice changes nothing', () => {
		const l = live({ recording: rec({ segments: [seg('s0', 3)] }) });
		const r = run(world(l), guide, { type: 'startSegment', segmentId: 's0', agoMs: 0, picture: 'camera', mime: 'video/webm' }, at(50));
		expect(r.docs).toEqual({});
	});

	it('goes to the worker once the session has ended and every segment is in', () => {
		const l = live({ recording: rec({ segments: [seg('s0', 0, { parts: 30 }), seg('s1', 300)] }) });
		const ended = after(run(world(l), guide, { type: 'endLive' }, at(600)));
		expect(ended).toMatchObject({ state: 'recording', on: false });
		const done = run(world(live({ state: 'ended', endedAt: at(600), recording: ended })), guide, { type: 'finishSegment', segmentId: 's1', parts: 31, last: true }, at(605));
		expect(after(done)).toMatchObject({ state: 'processing', segments: [{ parts: 30 }, { parts: 31 }] });
	});

	it('a finished segment while live keeps the badge on unless it was the last', () => {
		const l = live({ recording: rec({ segments: [seg('s0', 0)] }) });
		expect(after(run(world(l), guide, { type: 'finishSegment', segmentId: 's0', parts: 4, last: false }, at(40)))).toMatchObject({ on: true, state: 'recording' });
		expect(after(run(world(l), guide, { type: 'finishSegment', segmentId: 's0', parts: 4, last: true }, at(40)))).toMatchObject({ on: false, state: 'recording' });
	});

	it('takes parts only for a segment it knows and has not finished', () => {
		const l = live({ recording: rec({ segments: [seg('s0', 0, { parts: 3 }), seg('s1', 30)] }) });
		expect(mayUploadPart(l, 's1', 'u-guide')).toBe(true);
		expect(mayUploadPart(l, 's0', 'u-guide')).toBe(false);
		expect(mayUploadPart(l, 's2', 'u-guide')).toBe(false);
		expect(mayUploadPart(live(), 's0', 'u-guide')).toBe(false);
		expect(mayUploadPart(live({ state: 'ended', endedAt: at(9) }), 'a1', 'u-guide')).toBe(true);
		expect(mayUploadPart(live(), 'a1', 'u-guide')).toBe(false);
	});
});

describe('one guide records a session', () => {
	const co: Actor = { uid: 'u-co', owner: false };
	const extra = { 'cohorts/c1/members/u-co': member('u-co', 'guide') };
	const start = (segmentId: string) => ({ type: 'startSegment', segmentId, agoMs: 0, picture: 'camera', mime: 'video/webm' });

	it('another guide in the room can neither add segments nor send parts', () => {
		const first = after(run(world(live(), extra), guide, start('s0'), at(5)));
		expect(first.by).toBe('u-guide');
		const l = live({ recording: first });
		expect(refusal(() => run(world(l, extra), co, start('s1'), at(9)))).toBe('refused.notRecorder');
		expect(refusal(() => run(world(l, extra), co, { type: 'finishSegment', segmentId: 's0', parts: 1, last: true }, at(9)))).toBe('refused.notRecorder');
		expect(mayUploadPart(l, 's0', 'u-co')).toBe(false);
		expect(mayUploadPart(l, 's0', 'u-guide')).toBe(true);
	});
});

describe('the mix', () => {
	it('has the guide, and a member only if they said yes', () => {
		const voices = { 'u-eden': true, 'u-noam': false };
		expect(inMix('u-guide', 'u-guide', voices)).toBe(true);
		expect(inMix('u-eden', 'u-guide', voices)).toBe(true);
		expect(inMix('u-noam', 'u-guide', voices)).toBe(false);
		expect(inMix('u-new', 'u-guide', voices)).toBe(false);
	});
});

describe('attaching a recording', () => {
	it('replaces a failed browser recording and lines up where the guide says', () => {
		const l = live({ state: 'ended', endedAt: at(600), recording: rec({ state: 'failed', on: false, version: 2, segments: [seg('s0', 0, { parts: 2 })] }) });
		const r = after(run(world(l), guide, { type: 'attachRecording', segmentId: 'a1', parts: 12, mime: 'video/mp4', start: -42 }, at(700)));
		expect(r).toMatchObject({ state: 'processing', source: 'attached', version: 3, segments: [{ id: 'a1', start: -42, parts: 12 }], pieces: [] });
	});

	it('is only after the session', () => {
		expect(refusal(() => run(world(live()), guide, { type: 'attachRecording', segmentId: 'a1', parts: 1, mime: 'audio/mp4', start: 0 }, at(9)))).toBe('refused.liveNotEnded');
	});

	it('moves the start without making the files again', () => {
		const pieces: Piece[] = [{ segmentId: 'a1', start: -42, from: 0, seconds: 600 }];
		const l = live({ state: 'ended', endedAt: at(600), recording: rec({ state: 'ready', source: 'attached', on: false, segments: [seg('a1', -42, { parts: 3 })], pieces, seconds: 600 }) });
		const r = after(run(world(l), guide, { type: 'alignRecording', start: -30 }, at(700)));
		expect(r).toMatchObject({ state: 'ready', segments: [{ start: -30 }], pieces: [{ start: -30 }] });
		const browser = live({ state: 'ended', recording: rec({ state: 'ready', on: false }) });
		expect(refusal(() => run(world(browser), guide, { type: 'alignRecording', start: 0 }, at(700)))).toBe('refused.notAttached');
	});
});

describe('the worker', () => {
	const waiting = rec({ state: 'processing', on: false, segments: [seg('s0', 0, { parts: 2 })] });

	it('claims a recording, and a second run leaves it alone until the claim runs out', () => {
		const mine = claimRecording(waiting, 'w1', at(0), 600);
		expect(mine?.claim).toEqual({ by: 'w1', until: at(600) });
		expect(claimRecording(mine!, 'w2', at(10), 600)).toBeNull();
		expect(claimRecording(mine!, 'w2', at(601), 600)?.claim?.by).toBe('w2');
		expect(claimRecording(rec({ state: 'ready' }), 'w1', at(0), 600)).toBeNull();
	});

	it('writes what it made only if nothing changed meanwhile', () => {
		const claimed = claimRecording(waiting, 'w1', at(0), 600)!;
		const made = recordingMade(claimed, 'w1', { version: 1, lengths: { s0: 20 }, pieces: [{ segmentId: 's0', start: 0, from: 0, seconds: 20 }], sound: 'v1/sound.m4a' });
		expect(made).toMatchObject({ state: 'ready', seconds: 20, sound: 'v1/sound.m4a', segments: [{ seconds: 20 }] });
		expect(made?.claim).toBeUndefined();
		expect(recordingMade({ ...claimed, version: 2 }, 'w1', { version: 1, lengths: {}, pieces: [], sound: '' })).toBeNull();
		expect(recordingMade(claimed, 'w2', { version: 1, lengths: {}, pieces: [], sound: '' })).toBeNull();
	});

	it('a failure is shown to the guide, who can try again', () => {
		const claimed = claimRecording(waiting, 'w1', at(0), 600)!;
		const failed = recordingFailed(claimed, 'w1', 1, 'ffmpeg: no sound');
		expect(failed).toMatchObject({ state: 'failed', error: 'ffmpeg: no sound' });
		const l = live({ state: 'ended', endedAt: at(600), recording: failed! });
		const again = after(run(world(l), guide, { type: 'processRecording' }, at(700)));
		expect(again.state).toBe('processing');
		expect('error' in again).toBe(false);
		expect(refusal(() => run(world(l), eden, { type: 'processRecording' }, at(700)))).toBe('refused.notGuide');
	});

	it('renews only its own claim, on the version it is making', () => {
		const claimed = claimRecording(waiting, 'w1', at(0), 600)!;
		expect(renewClaim(claimed, 'w1', 1, at(100), 600)?.claim).toEqual({ by: 'w1', until: at(700) });
		const { claim: _c, ...cut } = { ...claimed, version: 2 };
		expect(renewClaim(cut, 'w1', 1, at(100), 600)).toBeNull();
		expect(renewClaim(claimRecording(waiting, 'w2', at(0), 600)!, 'w1', 1, at(100), 600)).toBeNull();
	});

	it('a deleted recording never comes back: the next one has a new version, and an old run’s result is not taken', () => {
		const l = live({ state: 'ended', endedAt: at(100), recording: rec({ state: 'ready', on: false, version: 2 }) });
		const gone = run(world(l), guide, { type: 'deleteRecording' }, at(200)).docs[livePath('c1', 'l1')] as LiveSession;
		expect(gone.recording).toBeUndefined();
		const next = after(run(world(gone), guide, { type: 'attachRecording', segmentId: 'a1', parts: 1, mime: 'video/mp4', start: 0 }, at(300)));
		expect(next.version).toBe(3);
		const taken = { ...next, claim: { by: 'w1', until: at(900) } };
		expect(recordingMade(taken, 'w1', { version: 2, lengths: {}, pieces: [], sound: 'v2/sound.m4a' })).toBeNull();
		expect(recordingFailed(taken, 'w1', 2, 'stopped')).toBeNull();
	});

	it('a guide whose browser never came back can make it from what arrived', () => {
		const l = live({ state: 'ended', endedAt: at(600), recording: rec({ on: false, segments: [seg('s0', 0)] }) });
		expect(after(run(world(l), guide, { type: 'processRecording' }, at(4000))).state).toBe('processing');
	});
});

describe('cutting and deleting', () => {
	const ready = live({ state: 'ended', endedAt: at(600), recording: rec({ state: 'ready', on: false, segments: [seg('s0', 0, { parts: 9, seconds: 600 })], pieces: [{ segmentId: 's0', start: 0, from: 0, seconds: 600, video: { hd: 'v1/0-720.mp4', sd: 'v1/0-480.mp4' } }], seconds: 600, sound: 'v1/sound.m4a' }) });

	it('a cut hides the original at once and asks for new files', () => {
		const r = after(run(world(ready), guide, { type: 'cutRecording', from: 100, to: 160 }, at(700)));
		expect(r).toMatchObject({ state: 'processing', version: 2, cuts: [{ from: 100, to: 160 }], pieces: [], seconds: 0 });
		expect(r.sound).toBeUndefined();
	});

	it('refuses a cut that is empty or outside the recording', () => {
		expect(refusal(() => run(world(ready), guide, { type: 'cutRecording', from: 100, to: 100 }, at(700)))).toBe('refused.badCut');
		expect(refusal(() => run(world(ready), guide, { type: 'cutRecording', from: 700, to: 800 }, at(700)))).toBe('refused.badCut');
		expect(refusal(() => run(world(ready), eden, { type: 'cutRecording', from: 1, to: 2 }, at(700)))).toBe('refused.notGuide');
	});

	it('deleting removes it from the session, after the session only', () => {
		const r = run(world(ready), guide, { type: 'deleteRecording' }, at(700));
		expect((r.docs[livePath('c1', 'l1')] as LiveSession).recording).toBeUndefined();
		expect(refusal(() => run(world(live({ recording: rec() })), guide, { type: 'deleteRecording' }, at(70)))).toBe('refused.liveNotEnded');
	});
});

describe('marks to playback time', () => {
	// Camera from 0 to 300, a shared window from 300.4 to 900, the camera again from 901.
	const segments: Segment[] = [seg('s0', 0, { seconds: 300.6 }), seg('s1', 300.4, { picture: 'screen', seconds: 599 }), seg('s2', 901, { seconds: 300 })];

	it('joins segments on one clock, without overlap', () => {
		expect(planPieces(segments, [])).toEqual([
			{ segmentId: 's0', start: 0, from: 0, seconds: 300.4 },
			{ segmentId: 's1', start: 300.4, from: 0, seconds: 599 },
			{ segmentId: 's2', start: 901, from: 0, seconds: 300 }
		]);
	});

	it('leaves out a cut, splitting the segment it falls in', () => {
		expect(planPieces([seg('s0', 0, { seconds: 600 })], [{ from: 100, to: 160 }])).toEqual([
			{ segmentId: 's0', start: 0, from: 0, seconds: 100 },
			{ segmentId: 's0', start: 160, from: 160, seconds: 440 }
		]);
	});

	it('an attached file that began before Go live keeps its first minutes', () => {
		expect(planPieces([seg('a1', -42, { seconds: 600 })], [])).toEqual([{ segmentId: 'a1', start: -42, from: 0, seconds: 600 }]);
	});

	const pieces = planPieces(segments, []);

	it('turns a moment of the session into a place in the replay and back', () => {
		expect(toPlay(pieces, 0)).toBe(0);
		expect(toPlay(pieces, 450)).toBeCloseTo(450);
		// In the gap between the window and the camera: the next thing that plays.
		expect(toPlay(pieces, 900.5)).toBeCloseTo(899.4);
		expect(toPlay(pieces, 1000)).toBeCloseTo(998.4);
		expect(toSession(pieces, 998.4)).toBeCloseTo(1000);
		expect(toPlay(pieces, 5000)).toBeCloseTo(1199.4);
	});

	it('gives each paragraph its moments, both when it was live twice', () => {
		const marks = [
			{ blockId: 'rows', at: 10 },
			{ blockId: 'rows', at: 12 },
			{ blockId: 'pairs', at: 400 },
			{ blockId: 'rows', at: 1000 }
		];
		const times = playTimes(marks, pieces);
		expect(times.get('rows')?.map((x) => Math.round(x))).toEqual([10, 998]);
		expect(times.get('pairs')?.map((x) => Math.round(x))).toEqual([400]);
	});

	it('knows which paragraph was live at a place in the replay', () => {
		const marks = [
			{ blockId: 'rows', at: 10 },
			{ blockId: 'pairs', at: 400 }
		];
		expect(blockAt(marks, pieces, 5)).toBeNull();
		expect(blockAt(marks, pieces, 200)).toBe('rows');
		expect(blockAt(marks, pieces, 500)).toBe('pairs');
	});

	it('a paragraph made live in a gap (a crash, a reload) plays from what came next, and is the one shown', () => {
		const gap = planPieces([seg('s1', 0.2, { seconds: 13.38 }), seg('s2', 13.58, { seconds: 9.96 }), seg('s3', 37, { seconds: 14.6 })], []);
		const marks = [
			{ blockId: 'ranks', at: 12 },
			{ blockId: 'first-five', at: 25 }
		];
		const at = playTimes(marks, gap).get('first-five')![0];
		expect(at).toBeCloseTo(23.34);
		expect(blockAt(marks, gap, at)).toBe('first-five');
	});

	it('a paragraph made live just before the end, after the last part, is the one shown at the end', () => {
		const end = planPieces([seg('s1', 0.3, { seconds: 30.73 }), seg('s3', 43.4, { seconds: 20.31 })], []);
		const marks = [
			{ blockId: 'the-step', at: 54 },
			{ blockId: 'repeated', at: 64 }
		];
		const [at] = playTimes(marks, end).get('repeated')!;
		expect(at).toBeCloseTo(51.04);
		expect(blockAt(marks, end, at)).toBe('repeated');
	});

	it('lists paragraphs, questions asked aloud and shared screens in order', () => {
		const l = live({ marks: [{ blockId: 'rows', at: 10 }, { blockId: 'rows', at: 11 }, { blockId: 'pairs', at: 400 }], floors: [{ userId: 'u-eden', at: 200 }], recording: rec({ segments, pieces }) });
		expect(jumpList(l).map((j) => [j.kind, 'blockId' in j ? j.blockId : 'userId' in j ? j.userId : '', Math.round(j.at)])).toEqual([
			['paragraph', 'rows', 10],
			['aloud', 'u-eden', 200],
			['screen', '', 300],
			['paragraph', 'pairs', 400]
		]);
	});
});

describe('times as people type them', () => {
	it('reads seconds, minutes and hours', () => {
		expect(readClock('90')).toBe(90);
		expect(readClock('12:30')).toBe(750);
		expect(readClock(' 1:02:03 ')).toBe(3723);
		expect(readClock('1:75')).toBeNull();
		expect(readClock('soon')).toBeNull();
		expect(readClock('')).toBeNull();
	});
});

describe('questions asked aloud', () => {
	it('giving the floor keeps who and when, for the jump list', () => {
		const l = live({ hands: [{ userId: 'u-eden', at: at(100) }] });
		const r = run(world(l), guide, { type: 'giveFloor', userId: 'u-eden' }, at(130));
		expect((r.docs[livePath('c1', 'l1')] as LiveSession).floors).toEqual([{ userId: 'u-eden', at: 130 }]);
	});
});

describe('caught up', () => {
	const ready = live({ state: 'ended', endedAt: at(3600), recording: rec({ state: 'ready', on: false, pieces: [{ segmentId: 's0', start: 0, from: 0, seconds: 3600 }], seconds: 3600 }) });
	const question = (over: Partial<Question> = {}): Question => ({
		id: 'q1',
		courseId: 'tz',
		lessonId: 'gates',
		blockId: 'rows',
		authorId: 'u-eden',
		authorName: 'Eden',
		body: 'Why?',
		answers: [],
		resolved: false,
		kept: false,
		nameInPrint: false,
		at: at(5000),
		...over
	});
	const day = 24 * 3600;
	const attendance = (r: { docs: Record<string, object | null> }) => r.docs[attendancePath('c1', 'l1', 'u-eden')] as Attendance;

	it('needs the replay heard to the end and something written on the page', () => {
		const heard = attendance(run(world(ready), eden, { type: 'catchUp', heard: true }, at(4000)));
		expect(heard).toMatchObject({ userId: 'u-eden', liveSeconds: 0, heardAt: at(4000) });
		expect(heard.caughtUpAt).toBeUndefined();
		const s = world(ready, { [attendancePath('c1', 'l1', 'u-eden')]: heard, 'cohorts/c1/questions/q1': question() });
		expect(attendance(run(s, eden, { type: 'catchUp', questionId: 'q1' }, at(5001)))).toMatchObject({ wroteAt: at(5000), caughtUpAt: at(5001) });
	});

	it('an answer counts the same as a question', () => {
		const q = question({ authorId: 'u-noam', answers: [{ id: 'a1', authorId: 'u-eden', authorName: 'Eden', guide: false, body: 'This.', at: at(4500) }] });
		const r = run(world(ready, { 'cohorts/c1/questions/q1': q }), eden, { type: 'catchUp', heard: true, questionId: 'q1' }, at(4600));
		expect(attendance(r)).toMatchObject({ heardAt: at(4600), wroteAt: at(4500), caughtUpAt: at(4600) });
	});

	it('does not count someone else’s words, another lesson, or words from before the session', () => {
		for (const q of [question({ authorId: 'u-noam' }), question({ lessonId: 'other' }), question({ at: at(-60) })]) {
			const r = run(world(ready, { 'cohorts/c1/questions/q1': q }), eden, { type: 'catchUp', heard: true, questionId: 'q1' }, at(5001));
			expect(attendance(r).caughtUpAt).toBeUndefined();
		}
	});

	it('is too late after seven days', () => {
		expect(refusal(() => run(world(ready), eden, { type: 'catchUp', heard: true }, at(3600 + 7 * day + 1)))).toBe('refused.catchUpOver');
	});

	it('needs a replay that is ready, and a member of the cohort', () => {
		expect(refusal(() => run(world(live({ state: 'ended', endedAt: at(10), recording: rec({ state: 'processing' }) })), eden, { type: 'catchUp', heard: true }, at(20)))).toBe('refused.noRecording');
		expect(refusal(() => run(world(ready), outsider, { type: 'catchUp', heard: true }, at(4000)))).toBe('refused.notInCohort');
	});
});

describe('voice in recordings', () => {
	it('a member under 18 is never recorded on their own yes: the parent’s yes comes with phase 9b', () => {
		expect(voiceRecordable({ voiceMayBeRecorded: true, ageBand: 'adult' })).toBe(true);
		expect(voiceRecordable({ voiceMayBeRecorded: false, ageBand: 'adult' })).toBe(false);
		expect(voiceRecordable({ voiceMayBeRecorded: true, ageBand: 'under18' })).toBe(false);
	});

	it('each person changes their own, in the room', () => {
		const user = { id: 'u-eden', voiceMayBeRecorded: true };
		const r = applyCommand({ 'users/u-eden': user }, eden, parseCommand({ type: 'setVoice', voiceMayBeRecorded: false }), at(0), () => 'x');
		expect(r.docs['users/u-eden']).toMatchObject({ voiceMayBeRecorded: false });
	});
});

describe('untrusted input', () => {
	it('refuses numbers that are not numbers and ids that are not ids', () => {
		const bad = (c: Record<string, unknown>) => () => parseCommand({ cohortId: 'c1', liveId: 'l1', ...c });
		expect(bad({ type: 'startSegment', segmentId: '../x', agoMs: 0, picture: 'camera', mime: 'video/webm' })).toThrow();
		expect(bad({ type: 'startSegment', segmentId: 's0', agoMs: -1, picture: 'camera', mime: 'video/webm' })).toThrow();
		expect(bad({ type: 'startSegment', segmentId: 's0', agoMs: 0, picture: 'tv', mime: 'video/webm' })).toThrow();
		expect(bad({ type: 'startSegment', segmentId: 's0', agoMs: 0, picture: 'camera', mime: 'text/html' })).toThrow();
		expect(bad({ type: 'cutRecording', from: Number.NaN, to: 3 })).toThrow();
		expect(bad({ type: 'finishSegment', segmentId: 's0', parts: 1.5, last: true })).toThrow();
		expect(bad({ type: 'catchUp', questionId: 'a/b' })).toThrow();
	});
});
