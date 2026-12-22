// An evening's recording, told by the page: the lessons that were open, and where the guide was in
// them. For its team and guides, like the sound itself.
import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { attendancePath, livePath } from '#lib/domain/live.ts';
import { pageMark } from '#lib/domain/workshop.ts';
import type { Attendance, LiveSession } from '#lib/domain/types.ts';
import { fieldOf } from '#lib/domain/path.ts';
import { translate } from '#lib/i18n/index.ts';
import { db } from '#lib/server/firebase.ts';
import { replayView } from '#lib/server/recordings.ts';
import { findWorkshop, pageBlocks } from '#lib/server/workshop.ts';

export const load: PageServerLoad = async ({ params, url, locals }) => {
	if (!locals.actor) redirect(303, `/sign-in?next=${encodeURIComponent(url.pathname + url.search)}`);
	const missing = () => error(404, { message: translate(locals.locale, 'page.notFound') });
	const f = await findWorkshop(locals, params.course, params.workshop, url.searchParams.get('c'));
	if (!f?.w || !/^[A-Za-z0-9-]{1,128}$/.test(params.live) || (!f.guide && !f.w.memberIds.includes(f.uid))) return missing();
	const [doc, mine] = await db.getAll(db.doc(livePath(f.cohort.id, params.live)), db.doc(attendancePath(f.cohort.id, params.live, f.uid)));
	const live = doc.data() as LiveSession | undefined;
	const view = live?.workshopId === f.w.id && live.recording?.state === 'ready' ? replayView(live, (mine.data() as Attendance | undefined) ?? null) : null;
	if (!view) return missing();
	const opened = new Set(live!.marks.map((m) => m.blockId.split('.')[0]));
	return {
		view, cohortId: f.cohort.id, title: f.def.title, field: fieldOf(f.course), back: `/workshop/${f.key}${f.many ? `?c=${f.cohort.id}` : ''}`,
		names: f.names,
		lessons: f.lessons.filter((l) => opened.has(l.id)).map((l) => ({ id: l.id, title: f.course.lessons.find((x) => x.id === l.id)?.title ?? l.title, href: `/learn/${f.course.id}/${l.id}${f.many ? `?cohort=${f.cohort.id}` : ''}`, blocks: pageBlocks(l, f.course.id).map((b) => ({ ...b, mark: pageMark(l.id, b.id) })) }))
	};
};
