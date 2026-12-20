// Check every lesson of one course, or of all of them, against courses/FORMAT.md.
// Prints each problem as file:line. Exits 1 if there is any.
//
//   npm run course:check              every course
//   npm run course:check -- playwright one course
import { existsSync, readdirSync } from 'node:fs';
import { readCourseDir } from '#lib/server/courses.ts';

const only = process.argv[2];
const ids = only ? [only] : readdirSync('courses').filter((d) => existsSync(`courses/${d}/course.yaml`));
let bad = 0;
for (const id of ids) {
	const { course, lessons, problems, drafts } = readCourseDir(id);
	for (const p of problems) console.error(`${p.file}:${p.line || 1}  ${p.message}`);
	bad += problems.length;
	const pages = course.lessons.filter((l) => l.id).length;
	const he = lessons.filter((l) => l.locale === 'he').length;
	console.log(`${id}: ${course.lessons.length} lessons listed, ${pages} written, ${he} in Hebrew, ${drafts.length} still draft, ${problems.length} problems.`);
}
process.exit(bad ? 1 : 0);
