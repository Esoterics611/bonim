// Publish a course's listing from courses/<id>/course.yaml, so a cohort can take it.
// Phase 3 adds the lesson pages.
//
//   FIREBASE_PROJECT_ID=bonim-staging GOOGLE_APPLICATION_CREDENTIALS=key.json \
//     npm run course:publish -- build-with-ai
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readCourse } from '#lib/server/demo.ts';

const id = process.argv[2];
const projectId = process.env.FIREBASE_PROJECT_ID;
if (!id || !/^[a-z0-9-]+$/.test(id) || !projectId) {
	console.error('Usage: FIREBASE_PROJECT_ID=<project> npm run course:publish -- <course-id>');
	process.exit(2);
}
const course = await readCourse(id);
await getFirestore(initializeApp({ projectId })).doc(`courses/${id}`).set(course);
console.log(`Published ${course.title.en} (${course.lessons.length} lessons) to ${projectId}.`);
