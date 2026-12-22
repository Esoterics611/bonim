// Things to handle beside a lesson's text. Each paragraph can set the scene.
// First one, for the owner to judge (2026-12-22). If it stays, the scene moves into the lesson file
// and the course studio can offer it (courses/STRUCTURE.md).
import type { Component } from 'svelte';
import Plank from './Plank.svelte';
import Wheel from './Wheel.svelte';

/** Each tool names its own modes. */
export type Scene = { mode: string; s?: number };
export type Play = { tool: Component<{ scene: Scene; key: string; ondone?: (key: string) => void }>; scenes: Record<string, Scene>; /** Blocks the tool stands in for. */ replaces: string[]; /** Paragraphs that would give the answer away wait for the guess: paragraph → the scene that opens it. */ waits: Record<string, string> };

const PLAYS: Record<string, Play> = {
	'statistics/one-person-moves-the-average': {
		tool: Plank,
		replaces: [],
		waits: { jump: 'jump', pull: 'jump' },
		scenes: {
			'ten-people': { mode: 'look' },
			balance: { mode: 'even' },
			jump: { mode: 'jump' },
			pull: { mode: 'pull' },
			median: { mode: 'middle' },
			order: { mode: 'order' },
			total: { mode: 'free' },
			ship: { mode: 'free' }
		}
	},
	'chochmat-hatzeruf/the-231-gates': {
		tool: Wheel,
		replaces: ['figure'],
		waits: { 'two-letters': 'two-letters', rows: 'two-letters' },
		scenes: {
			'the-book': { mode: 'look' },
			'two-letters': { mode: 'count' },
			rows: { mode: 'row', s: 11 },
			'the-rule': { mode: 'sums', s: 11 },
			'd-gates': { mode: 'sums' },
			'the-fold': { mode: 'fold', s: 7 },
			'odd-even': { mode: 'alone', s: 4 },
			'every-pair': { mode: 'all' },
			'program-intro': { mode: 'code', s: 0 },
			'gates-output': { mode: 'code' },
			beyond: { mode: 'all' },
			ship: { mode: 'mine' }
		}
	}
};

/** On the laptop only, until the owner approves it: the live site keeps the lesson page it has. */
export const playFor = (courseId: string, lessonId: string): Play | null => (import.meta.env.DEV ? (PLAYS[`${courseId}/${lessonId}`] ?? null) : null);

/** The scene of a paragraph: its own, or the last one before it. */
export function sceneAt(play: Play, ids: string[], id: string): { scene: Scene; key: string } {
	for (let i = ids.indexOf(id); i >= 0; i--) if (play.scenes[ids[i]]) return { scene: play.scenes[ids[i]], key: ids[i] };
	return { scene: { mode: 'look' }, key: '' };
}
