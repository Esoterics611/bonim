// A course's lessons, kept in memory. They are long, seldom change, and the path, the desk and "what I made"
// need all of them at every visit. Dropped at once when a command on this server writes a course; checked
// against the database at most a minute later for anything written elsewhere (`npm run course:publish`).
import type { Firestore } from 'firebase-admin/firestore';
import type { Lesson } from '#lib/domain/types.ts';

const CHECK_AFTER = 60_000;
interface Kept {
	lessons: Promise<{ list: readonly Lesson[]; stamp: string }>;
	checkedAt: number;
}
const kept = new WeakMap<Firestore, Map<string, Kept>>();
const stampOf = (docs: FirebaseFirestore.QueryDocumentSnapshot[]) => docs.map((d) => `${d.id}@${d.updateTime.valueOf()}`).sort().join();

/** All of a course's lessons, in every language. Shared: never change what this returns. */
export async function lessonsOf(db: Firestore, courseId: string): Promise<readonly Lesson[]> {
	const mine = kept.get(db) ?? new Map<string, Kept>();
	kept.set(db, mine);
	const at = db.collection(`courses/${courseId}/lessons`);
	const read = () => {
		const lessons = at.get().then((s) => ({ list: s.docs.map((d) => d.data() as Lesson), stamp: stampOf(s.docs) }));
		const entry = { lessons, checkedAt: Date.now() };
		mine.set(courseId, entry);
		// A failed read is not kept.
		lessons.catch(() => mine.get(courseId) === entry && mine.delete(courseId));
		return lessons;
	};
	const was = mine.get(courseId);
	if (!was) return (await read()).list;
	if (Date.now() - was.checkedAt < CHECK_AFTER) return (await was.lessons).list;
	was.checkedAt = Date.now();
	// Only the names and times of the pages: small, whatever is written in them.
	const [now, before] = await Promise.all([at.select().get(), was.lessons]);
	return (stampOf(now.docs) === before.stamp ? before : await read()).list;
}

/** After a write: forget the courses it touched. */
export function forgetLessons(db: Firestore, paths: string[]): void {
	for (const p of paths) {
		const course = /^courses\/([^/]+)/.exec(p)?.[1];
		if (course) kept.get(db)?.delete(course);
	}
}
