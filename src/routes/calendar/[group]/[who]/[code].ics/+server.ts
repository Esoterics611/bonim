// The evenings of a group, as a calendar follows them. A calendar has no session: the address itself is the
// key, made for one person when they sat, and it stops telling anything when they get up.
import { timingSafeEqual } from 'node:crypto';
import type { RequestHandler } from './$types';
import { calendarOf } from '#lib/domain/calendar.ts';
import type { Cohort, Course, LiveSession, Member, MemberPrivate } from '#lib/domain/types.ts';
import { translate } from '#lib/i18n/index.ts';
import { db } from '#lib/server/firebase.ts';

const ID = /^[A-Za-z0-9-]{1,128}$/;
const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export const GET: RequestHandler = async ({ params, url }) => {
	const none = () => new Response('Not found', { status: 404 });
	if (![params.group, params.who, params.code].every((x) => ID.test(x))) return none();
	const c = `cohorts/${params.group}`;
	const [cohortDoc, memberDoc, ownDoc] = await db.getAll(db.doc(c), db.doc(`${c}/members/${params.who}`), db.doc(`${c}/private/${params.who}`));
	const cohort = cohortDoc.data() as Cohort | undefined;
	const member = memberDoc.data() as Member | undefined;
	const code = (ownDoc.data() as MemberPrivate | undefined)?.calendar;
	if (!cohort || !member || !code || !same(code, params.code)) return none();
	const [live, courseDoc] = await Promise.all([db.collection(`${c}/live`).get(), db.doc(`courses/${cohort.courseIds[0]}`).get()]);
	const course = courseDoc.data() as Course | undefined;
	const title = course?.title.he ?? cohort.name;
	const lesson = (s: LiveSession) => (s.courseId === course?.id ? course.lessons.find((l) => l.id === s.lessonId)?.title : '') ?? '';
	const evenings = live.docs.map((d) => d.data() as LiveSession).filter((s) => !s.workshopId || member.seats?.includes(`w-${s.workshopId}`)).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
	const at = `${url.origin}/path?c=${cohort.id}`;
	const body = calendarOf(
		title,
		// Whoever got up has an empty calendar, and the evenings leave it.
		member.active ? evenings.map((s) => ({ id: `${s.id}@${cohort.id}.bonim`, title: lesson(s) ? `${title}: ${lesson(s)}` : title, startsAt: s.startsAt, minutes: s.minutes, url: at, text: `${translate('he', 'calendar.enter')}\n${at}` })) : [],
		new Date().toISOString(),
		translate('he', 'calendar.soon')
	);
	return new Response(body, {
		headers: {
			'content-type': 'text/calendar; charset=utf-8',
			'content-disposition': `${url.searchParams.has('file') ? 'attachment' : 'inline'}; filename="bonim.ics"`,
			'cache-control': 'private, no-cache',
			'x-robots-tag': 'noindex',
			'referrer-policy': 'no-referrer'
		}
	});
};
