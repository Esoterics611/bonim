// Making courses at the desk: save an outline, publish a lesson, add a course to a cohort.
// The owner pastes text; the server parses it (with the YAML parser) into a Course or a Lesson,
// and these commands write it through the one writer. They are never read from a browser's
// JSON: parseCommand does not know them, so only the desk's form actions can build them.

import { planPublish } from './lesson.ts';
import { Refused } from './types.ts';
import type { Cohort, Course, Lesson } from './types.ts';
import type { Actor, Docs, Result } from './commands.ts';

export type AuthoringCommand =
	| { type: 'saveCourse'; course: Course; outline: string }
	| { type: 'publishLesson'; lesson: Lesson; source: string }
	| { type: 'addCourseToCohort'; cohortId: string; courseId: string };

export const AUTHORING_TYPES = new Set<string>(['saveCourse', 'publishLesson', 'addCourseToCohort']);

export const lessonDoc = (l: Pick<Lesson, 'courseId' | 'id' | 'locale'>) => `courses/${l.courseId}/lessons/${l.id}_${l.locale}`;
/** The text the lesson was published from, for the owner to copy back out. Only the server reads it. */
export const sourceDoc = (l: Pick<Lesson, 'courseId' | 'id' | 'locale'>) => `courses/${l.courseId}/sources/${l.id}_${l.locale}`;

/** A course as stored: the outline, plus the text it came from. */
export interface StoredCourse extends Course {
	outline?: string;
}

export interface LessonSource {
	courseId: string;
	lessonId: string;
	locale: string;
	source: string;
	at: string;
	by: string;
}

export function authoringNeeds(cmd: AuthoringCommand): string[] {
	switch (cmd.type) {
		case 'saveCourse':
			return [`courses/${cmd.course.id}`];
		case 'publishLesson':
			return [`courses/${cmd.lesson.courseId}`, lessonDoc(cmd.lesson), sourceDoc(cmd.lesson)];
		case 'addCourseToCohort':
			return [`cohorts/${cmd.cohortId}`, `courses/${cmd.courseId}`];
	}
}

export function applyAuthoring(state: Docs, actor: Actor, cmd: AuthoringCommand, now: string): Result {
	if (!actor.owner) throw new Refused('refused.notOwner');
	switch (cmd.type) {
		case 'saveCourse': {
			const path = `courses/${cmd.course.id}`;
			const before = state[path] as StoredCourse | null;
			// A published lesson keeps its page: it cannot leave the outline or move to another number.
			const lessons = cmd.course.lessons.map((l) => {
				const was = before?.lessons.find((b) => b.n === l.n);
				return was?.id ? { ...l, id: was.id } : l;
			});
			const lost = (before?.lessons ?? []).find((b) => b.id && !lessons.some((l) => l.n === b.n));
			if (lost) throw new Refused('refused.lessonPublished', { n: lost.n });
			return { docs: { [path]: { ...cmd.course, lessons, outline: cmd.outline } }, events: [] };
		}
		case 'publishLesson': {
			const { lesson } = cmd;
			const coursePath = `courses/${lesson.courseId}`;
			const course = state[coursePath] as StoredCourse | null;
			if (!course) throw new Refused('refused.notFound');
			const listed = course.lessons.find((l) => l.n === lesson.n);
			if (!listed) throw new Refused('refused.lessonNotListed', { n: lesson.n });
			if (listed.week !== lesson.week) throw new Refused('refused.lessonWeek', { n: lesson.n, week: listed.week });
			if (listed.id && listed.id !== lesson.id) throw new Refused('refused.lessonIdKept', { id: listed.id });
			const other = course.lessons.find((l) => l.id === lesson.id && l.n !== lesson.n);
			if (other) throw new Refused('refused.lessonIdTaken', { id: lesson.id, n: other.n });

			const previous = state[lessonDoc(lesson)] as Lesson | null;
			const plan = planPublish(previous ?? undefined, lesson, []);
			const source: LessonSource = { courseId: lesson.courseId, lessonId: lesson.id, locale: lesson.locale, source: cmd.source, at: now, by: actor.uid };
			const linked = course.lessons.map((l) => (l.n === lesson.n ? { ...l, id: lesson.id, ...(lesson.locale === 'he' ? { title: lesson.title } : {}) } : l));
			return {
				docs: {
					...(plan.changed ? { [lessonDoc(lesson)]: plan.lesson } : {}),
					[sourceDoc(lesson)]: source,
					[coursePath]: { ...course, lessons: linked }
				},
				events: []
			};
		}
		case 'addCourseToCohort': {
			const cohort = state[`cohorts/${cmd.cohortId}`] as Cohort | null;
			if (!cohort || !state[`courses/${cmd.courseId}`]) throw new Refused('refused.notFound');
			if (cohort.courseIds.includes(cmd.courseId)) return { docs: {}, events: [] };
			return { docs: { [`cohorts/${cmd.cohortId}`]: { ...cohort, courseIds: [...cohort.courseIds, cmd.courseId] } }, events: [] };
		}
	}
}
