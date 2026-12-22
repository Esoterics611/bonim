// How a group split on a guess. Names never leave this file.
import type { Firestore } from 'firebase-admin/firestore';
import type { Split } from '#lib/app/lesson/types.ts';
import { guessPath } from '#lib/domain/path.ts';
import type { Guess } from '#lib/domain/play.ts';
import type { Guesses } from '#lib/domain/types.ts';

/** The counts, for someone who answered or a guide; null for anyone else. */
export async function splitOf(db: Firestore, c: string, courseId: string, lessonId: string, blockId: string, play: Guess, uid: string, guide: boolean): Promise<Split | null> {
	const answers = ((await db.doc(guessPath(c, courseId, lessonId, blockId)).get()).data() as Guesses | undefined)?.answers ?? {};
	const mine = answers[uid];
	if (!mine && !guide) return null;
	return { mine: mine ?? 0, counts: play.choices.map((_, i) => Object.values(answers).filter((n) => n === i + 1).length), ...(play.right ? { right: play.right } : {}), still: play.still };
}
