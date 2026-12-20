// The made-up people of the demo cohort (src/lib/server/demo.ts).
// Each test project signs in as its own people, so projects running at once never share one.

import type { TestInfo } from '@playwright/test';

export const uidOf = (name: string) => `demo-${name.toLowerCase()}`;

const PEOPLE_BY_PROJECT: Record<string, string[]> = {
	'phone-en': ['Noam', 'Dani', 'Uri'],
	'phone-he': ['Eden', 'Maya', 'Gal'],
	'computer-en': ['Yael', 'Sam', 'Lior'],
	'computer-he': ['Alex', 'Tal', 'Ben']
};

/** A member this project may change: the first, second or third of its own. */
export function memberFor(info: TestInfo, n: 0 | 1 | 2 = 0): string {
	return PEOPLE_BY_PROJECT[info.project.name][n];
}

export const OWNER = 'Ronnie';
