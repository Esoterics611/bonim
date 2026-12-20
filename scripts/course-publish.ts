// Publish a course: its listing and every lesson page, in each language written.
// Refuses if course:check finds a problem. An edited lesson gets a new version; block ids
// stay, so notes and questions stay on their paragraphs. Questions whose block was
// removed are listed, and kept.
//
//   FIREBASE_PROJECT_ID=bonim-staging GOOGLE_APPLICATION_CREDENTIALS=key.json \
//     npm run course:publish -- build-with-ai
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { planPublish, type QuestionHome } from '#lib/domain/lesson.ts';
import type { Lesson } from '#lib/domain/types.ts';
import { lessonPath, readCourseDir } from '#lib/server/courses.ts';

const id = process.argv[2];
const projectId = process.env.FIREBASE_PROJECT_ID;
if (!id || !/^[a-z0-9-]+$/.test(id) || !projectId) {
	console.error('Usage: FIREBASE_PROJECT_ID=<project> npm run course:publish -- <course-id>');
	process.exit(2);
}
const { course, lessons, problems } = readCourseDir(id);
if (problems.length) {
	for (const p of problems) console.error(`${p.file}:${p.line || 1}  ${p.message}`);
	console.error(`Not published: ${problems.length} problems. Run npm run course:check -- ${id}.`);
	process.exit(1);
}

const db = getFirestore(initializeApp({ projectId }));
for (const next of lessons) {
	const ref = db.doc(lessonPath(next));
	const previous = (await ref.get()).data() as Lesson | undefined;
	const asked = await db.collectionGroup('questions').where('lessonId', '==', next.id).get();
	const questions: QuestionHome[] = asked.docs.map((d) => ({ id: d.ref.path, blockId: d.get('blockId') }));
	const plan = planPublish(previous, next, questions);
	if (plan.changed) await ref.set(plan.lesson);
	console.log(`${next.id} (${next.locale}): ${plan.changed ? `version ${plan.lesson.version}` : `unchanged at version ${plan.lesson.version}`}`);
	if (plan.removed.length) console.log(`  Blocks removed: ${plan.removed.join(', ')}`);
	for (const q of plan.homeless) console.log(`  Kept, but its block "${q.blockId}" is gone: ${q.id}`);
}
await db.doc(`courses/${id}`).set(course);
console.log(`Published ${course.title.en}: ${course.lessons.length} lessons listed, ${lessons.length} pages, to ${projectId}.`);
