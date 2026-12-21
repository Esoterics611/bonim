// A member's חיבור (phase 12) as pages: the same view draws the web page, the printed book and the file.
import type { Firestore } from 'firebase-admin/firestore';
import type { Card, Cohort, Course, Member } from '#lib/domain/types.ts';
import type { Work } from '#lib/domain/work.ts';
import { renderMarkdown } from './render.ts';

export interface WorkView {
	link: string;
	title: string;
	author: string;
	opening: string;
	course: string;
	cohort: string;
	publishedAt: string | null;
	on: boolean;
	chapters: { key: string; title: string; why: string; html: string | null; url: string | null; readBy: string | null }[];
}

export async function workByLink(db: Firestore, link: string): Promise<Work | null> {
	if (!/^[A-Za-z0-9-]{6,64}$/.test(link)) return null;
	const found = await db.collection('works').where('link', '==', link).limit(1).get();
	return (found.docs[0]?.data() as Work | undefined) ?? null;
}

export async function workView(db: Firestore, w: Work): Promise<WorkView> {
	const [co, cs, people, ...cards] = await Promise.all([
		db.doc(`cohorts/${w.cohortId}`).get(),
		db.doc(`courses/${w.courseId}`).get(),
		db.collection(`cohorts/${w.cohortId}/members`).get(),
		...w.chapters.map((k) => db.doc(`cohorts/${w.cohortId}/cards/${k}`).get())
	]);
	const first = new Map(people.docs.map((d) => [d.id, String((d.data() as Member).name ?? '').split(/\s+/)[0]]));
	const course = cs.data() as Course | undefined;
	return {
		link: w.link,
		title: w.title,
		author: w.authorName,
		opening: w.opening ? renderMarkdown(w.opening) : '',
		course: course?.title.he ?? course?.title.en ?? '',
		cohort: (co.data() as Cohort | undefined)?.name ?? '',
		publishedAt: w.publishedAt ?? null,
		on: w.on,
		chapters: cards
			.map((d) => d.data() as Card | undefined)
			// Only what is still theirs and shipped, whatever was saved.
			.filter((c): c is Card => !!c && c.ownerId === w.userId && c.stage === 'shipped')
			.map((c) => {
				const reader = c.reviewerId ?? c.pr?.approvedBy;
				return { key: c.key, title: c.title, why: c.why, html: c.piece ? renderMarkdown(c.piece.md) : null, url: c.pr?.url && /^https:\/\//.test(c.pr.url) ? c.pr.url : null, readBy: reader ? (first.get(reader) ?? null) : null };
			})
	};
}
