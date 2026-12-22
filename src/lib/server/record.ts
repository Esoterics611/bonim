// The record (phase 10): what a member shipped, who read it, the course and its dates. The same
// data draws Me, the public page at /r/<address> and the file to download. Never points on the
// public page or in the file. A school word never appears: "finished the course", "shipped",
// "reviewed by".
import type { Firestore } from 'firebase-admin/firestore';
import type { Card, Cohort, Course, Locale, Member, Score, User } from '#lib/domain/types.ts';
import { finished } from '#lib/domain/finish.ts';
import { workPath, type Work } from '#lib/domain/work.ts';
import { escapeHtml } from './render.ts';
import { translate } from '#lib/i18n/index.ts';

export interface RecordView {
	name: string;
	/** finished: the member's חיבור for that course is published (phase 17), and it is linked. */
	courses: { title: string; cohort: string; from: string; finished: boolean; work: { title: string; link: string } | null }[];
	shipped: { key: string; title: string; why: string; url: string | null; readBy: string | null; at: string; score: Score | null }[];
	reviews: number;
	/** Out of 4, across every mark of every scored card. */
	average: number | null;
}

const mean = (s: Score) => Math.round(((s.works + s.clear + s.tested + s.explained) / 4) * 10) / 10;

export async function recordView(db: Firestore, user: User, scores: boolean, locale: Locale): Promise<RecordView> {
	const names = new Map<string, string>();
	const courses: RecordView['courses'] = [];
	const shipped: RecordView['shipped'] = [];
	let reviews = 0;
	for (const cid of user.cohortIds) {
		const [co, me] = await Promise.all([db.doc(`cohorts/${cid}`).get(), db.doc(`cohorts/${cid}/members/${user.id}`).get()]);
		const cohort = co.data() as Cohort | undefined;
		const member = me.data() as Member | undefined;
		if (!cohort || member?.role !== 'member') continue;
		const [mine, read, approved, people, ...cs] = await Promise.all([
			db.collection(`cohorts/${cid}/cards`).where('ownerId', '==', user.id).get(),
			db.collection(`cohorts/${cid}/cards`).where('reviewerId', '==', user.id).get(),
			db.collection(`cohorts/${cid}/cards`).where('pr.approvedBy', '==', user.id).get(),
			db.collection(`cohorts/${cid}/members`).get(),
			...cohort.courseIds.map((c) => db.doc(`courses/${c}`).get())
		]);
		const work = (await db.doc(workPath(cid, user.id)).get()).data() as Work | undefined;
		for (const p of people.docs) names.set(p.id, String(p.get('name') ?? ''));
		for (const c of cs) {
			const course = c.data() as Course | undefined;
			const done = finished(work) && work!.courseId === course?.id;
			if (course) courses.push({ title: course.title[locale] ?? course.title.he, cohort: cohort.name, from: cohort.startsOn, finished: done, work: done ? { title: work!.title, link: work!.link } : null });
		}
		// A review given: the reader's form sent, or the pull request approved on GitHub.
		reviews += new Set([...read.docs.filter((d) => (d.data() as Card).review), ...approved.docs].map((d) => d.id)).size;
		for (const d of mine.docs) {
			const c = d.data() as Card;
			if (c.stage !== 'shipped') continue;
			const reader = c.reviewerId ?? c.pr?.approvedBy;
			shipped.push({ key: c.key, title: c.title, why: c.why, url: c.pr?.url ?? null, // The reader by first name only: they did not choose to be on someone else's public page.
			readBy: reader ? (names.get(reader)?.split(/\s+/)[0] || null) : null, at: c.movedAt, score: c.score ?? null });
		}
	}
	shipped.sort((a, b) => b.at.localeCompare(a.at));
	const scored = shipped.filter((s) => s.score).map((s) => mean(s.score!));
	return {
		name: user.name,
		courses,
		shipped: scores ? shipped : shipped.map((s) => ({ ...s, score: null })),
		reviews,
		average: scores && scored.length ? Math.round((scored.reduce((a, b) => a + b, 0) / scored.length) * 10) / 10 : null
	};
}

/** The record as one HTML file that opens anywhere, with no network. */
export function recordFile(v: RecordView, locale: Locale, link: string | null): string {
	const t = (k: Parameters<typeof translate>[1], vars?: Record<string, string | number>) => escapeHtml(translate(locale, k, vars));
	const date = (s: string) => new Date(s).toLocaleDateString(locale === 'he' ? 'he-IL' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' });
	const courses = v.courses
		.map((c) => `<li><strong>${escapeHtml(c.title)}</strong> · ${escapeHtml(c.cohort)} · ${t('record.from', { date: date(c.from) })}${c.finished ? ` · ${t('record.finished')}` : ''}</li>`)
		.join('');
	const shipped = v.shipped
		.map(
			(s) =>
				`<li><h3>${escapeHtml(s.title)} <span dir="ltr">${escapeHtml(s.key)}</span></h3>${s.why ? `<p>${escapeHtml(s.why)}</p>` : ''}<p class="m">${t('record.shippedOn', { date: date(s.at) })}${s.readBy ? ` · ${t('record.readBy', { name: s.readBy })}` : ''}${s.score ? ` · ${t('record.score', { n: mean(s.score) })}` : ''}</p>${s.url && /^https:\/\//.test(s.url) ? `<p><a href="${escapeHtml(s.url)}" dir="ltr">${escapeHtml(s.url)}</a></p>` : ''}</li>`
		)
		.join('');
	return `<!doctype html><html lang="${locale}" dir="${locale === 'he' ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(v.name)}</title>
<style>body{font:17px/1.55 system-ui,sans-serif;color:#17150f;max-width:40rem;margin:2rem auto;padding:0 1.25rem}h1{font:700 2.4rem/1.1 system-ui,sans-serif;margin:.2rem 0 1rem}ul{list-style:none;padding:0}li{border-top:1px solid #ddd8cc;padding:.8rem 0}h3{margin:0;font-size:1.05rem}h3 span{font-weight:400;color:#6b6659;font-size:.85rem}.m{color:#6b6659;margin:.2rem 0}.band{background:#ffb300;padding:1rem 1.25rem;display:flex;gap:2rem;margin:1rem -1.25rem}.band b{display:block;font:700 2rem system-ui,sans-serif}a{color:#2b50ff;word-break:break-all}</style></head><body>
<p class="m">${t('record.eyebrow')}</p><h1>${escapeHtml(v.name)}</h1><ul>${courses}</ul>
<div class="band"><div><b>${v.shipped.length}</b>${t('record.shippedCount')}</div><div><b>${v.reviews}</b>${t('record.reviewsCount')}</div>${v.average !== null ? `<div><b>${v.average}</b>${t('record.averageOf4')}</div>` : ''}</div>
<h2>${t('record.shipped')}</h2><ul>${shipped || `<li>${t('record.nothingYet')}</li>`}</ul>
${link ? `<p class="m">${t('record.fileFrom')} <a href="${escapeHtml(link)}" dir="ltr">${escapeHtml(link)}</a></p>` : ''}</body></html>`;
}
