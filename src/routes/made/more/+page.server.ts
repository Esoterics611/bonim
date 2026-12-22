import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { NOTICE_KINDS } from '#lib/domain/types.ts';
import { parseCommand } from '#lib/domain/commands.ts';
import { Refused } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';
import { newId, REQUEST_ID, runCommand } from '#lib/server/commands.ts';
import { db } from '#lib/server/firebase.ts';
import { webConfig } from '#lib/server/web-config.ts';
import { act, isFailed } from '#lib/server/actions.ts';
import type { Member, PointLine, Report } from '#lib/domain/types.ts';
import { nextLevel, tallyPath, type Tally } from '#lib/domain/points.ts';
import { recordView } from '#lib/server/record.ts';

export const load: PageServerLoad = async ({ locals }) => {
	let guides = locals.actor?.owner ?? false;
	for (const id of locals.user?.cohortIds ?? []) {
		if (guides || !locals.actor) break;
		const me = (await db.doc(`cohorts/${id}/members/${locals.actor.uid}`).get()).data() as Member | undefined;
		guides = !!me?.active && me.role !== 'member';
	}
	// Points and level, per cohort: my own total and every line. Others see only the level.
	const uid = locals.actor?.uid;
	const points = uid
		? await Promise.all(
				(locals.user?.cohortIds ?? []).map(async (c) => {
					const [co, m, t, lines] = await Promise.all([
						db.doc(`cohorts/${c}`).get(),
						db.doc(`cohorts/${c}/members/${uid}`).get(),
						db.doc(tallyPath(c)).get(),
						db.collection(`cohorts/${c}/points`).where('userId', '==', uid).get()
					]);
					const me = m.data() as Member | undefined;
					if (!me?.active || me.role !== 'member') return null;
					const mine = (t.data() as Tally | undefined)?.users[uid];
					return {
						cohortId: c,
						cohortName: String(co.get('name') ?? ''),
						level: me.level,
						total: mine?.total ?? 0,
						next: nextLevel(me.level, mine),
						lines: lines.docs.map((d) => d.data() as PointLine).sort((a, b) => b.at.localeCompare(a.at))
					};
				})
			).then((x) => x.filter((p) => p !== null))
		: [];
	// My record (design/before/Record.png): with my own scores. The public page shows them only if I choose.
	const record = locals.user && points.length ? await recordView(db, locals.user, true, locals.locale) : null;
	const mix = { shipping: 0, helping: 0, explaining: 0, showing_up: 0 };
	for (const p of points) for (const l of p.lines) mix[l.kind] += l.points;
	return {
		points,
		record,
		mix,
		share: locals.user?.record ?? null,
		adult: locals.user?.ageBand === 'adult',
		// A new id each time the form is drawn: sending the same form twice changes nothing twice.
		requestId: newId(),
		guides,
		githubLogin: locals.user?.githubLogin ?? null,
		hours: locals.user?.hours ?? [],
		notices: locals.user?.notices ?? { off: [], quietDays: [] },
		// What this person reported, and the answer: the reporter hears back.
		reports: locals.actor
			? (await Promise.all((locals.user?.cohortIds ?? []).map(async (c) => (await db.collection(`cohorts/${c}/reports`).where('by', '==', locals.actor!.uid).get()).docs.map((d) => d.data() as Report))))
					.flat()
					.sort((a, b) => b.at.localeCompare(a.at))
					.map(({ id, kind, why, at, state, answer }) => ({ id, kind, why, at, state, answer: answer ?? '' }))
			: [],
		// People this person blocked, to take it back.
		blocked: await Promise.all((locals.user?.blocked ?? []).map(async (uid) => ({ uid, name: String((await db.doc(`users/${uid}`).get()).get('name') ?? '') }))),
		config: locals.actor ? webConfig() : null
	};
};

export const actions: Actions = {
	unblock: async ({ request, locals }) => {
		const form = await request.formData();
		const ran = await act(locals, form, () => parseCommand({ type: 'unblock', userId: String(form.get('userId') ?? '') }));
		return isFailed(ran) ? ran : { unblocked: true };
	},
	// When this person can meet: the partner proposal prefers people who share hours.
	hours: async ({ request, locals }) => {
		const form = await request.formData();
		const ran = await act(locals, form, () => parseCommand({ type: 'setHours', hours: form.getAll('hours').map(String) }));
		return isFailed(ran) ? ran : { hoursSaved: true };
	},
	// Notices on the phone's screen: each kind on or off, and quiet days.
	notices: async ({ request, locals }) => {
		const form = await request.formData();
		const on = new Set(form.getAll('on').map(String));
		const ran = await act(locals, form, () =>
			parseCommand({ type: 'setNoticePrefs', off: NOTICE_KINDS.filter((k) => !on.has(k)), quietDays: form.getAll('quietDays').map(Number) })
		);
		return isFailed(ran) ? ran : { noticesSaved: true };
	},
	// The record page: an address, scores or not, on or off. Off makes the address answer "not found".
	record: async ({ request, locals }) => {
		const form = await request.formData();
		const was = locals.user?.record?.address;
		const ran = await act(locals, form, () =>
			parseCommand({ type: 'setRecord', address: String(form.get('address') ?? ''), on: form.get('on') === 'true', scores: form.get('scores') === 'on', ...(was ? { was } : {}) })
		);
		return isFailed(ran) ? ran : { recordSaved: true };
	},
	language: async ({ request, locals }) => {
		if (!locals.actor) return fail(401, { error: translate(locals.locale, 'refused.signIn') });
		const form = await request.formData();
		const requestId = String(form.get('requestId') ?? '');
		if (!REQUEST_ID.test(requestId)) return fail(400, { error: translate(locals.locale, 'refused.badInput') });
		try {
			const command = parseCommand({ type: 'setLocale', locale: form.get('locale') });
			await runCommand(db, locals.actor, requestId, command);
			return { saved: true };
		} catch (e) {
			if (e instanceof Refused) return fail(400, { error: translate(locals.locale, e.key, e.vars) });
			throw e;
		}
	}
};
