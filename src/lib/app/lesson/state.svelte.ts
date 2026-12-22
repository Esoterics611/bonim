// The lesson page's live state: the server's first answer, then new questions and notes
// as they arrive, and what this person is writing. Shared by the page's parts through context.

import { getContext, setContext } from 'svelte';
import type { Command } from '#lib/domain/commands.ts';
import type { Question } from '#lib/domain/types.ts';
import { toast } from '../toast.svelte.ts';
import { send, waiting } from '../send.ts';
import type { LessonNote, PageData, PairLineView } from './types.ts';

export interface Pending {
	key: string;
	blockId: string;
	body: string;
	waiting: boolean;
}

export class LessonState {
	page: PageData;
	me: string;
	myName: string;
	offline: string;
	questions: Question[] = $state([]);
	pageNotes: LessonNote[] = $state([]);
	pending: Pending[] = $state([]);
	/** The block whose ask form is open, and the question being answered. */
	asking: string | null = $state(null);
	answering: string | null = $state(null);
	/** The guide writing a note: on which block, and which note when changing one. */
	noting: { blockId: string; noteId?: string } | null = $state(null);
	live: 'connecting' | 'on' | 'lost' = $state('connecting');
	/** What pairs said after each portion (phase 16). */
	lines: PairLineView[] = $state([]);

	constructor(page: PageData, me: string, myName: string, offline: string) {
		this.page = page;
		this.me = me;
		this.myName = myName;
		this.offline = offline;
		this.questions = page.questions;
		this.lines = page.pairLines;
		this.pageNotes = page.notes.filter((n) => n.page);
		this.pending = waiting()
			.filter((w) => w.command.type === 'askQuestion' && w.command.lessonId === page.lesson.id && w.command.cohortId === page.cohort.id)
			.map((w) => ({ key: w.requestId, blockId: (w.command as { blockId: string }).blockId, body: (w.command as { body: string }).body, waiting: true }));
	}

	get lessonNotes() {
		return this.page.notes.filter((n) => !n.page);
	}
	notesFor(blockId: string): LessonNote[] {
		return [...this.lessonNotes, ...this.pageNotes].filter((n) => n.blockId === blockId);
	}
	questionsFor(blockId: string): Question[] {
		return this.questions.filter((q) => q.blockId === blockId);
	}
	keptFor(blockId: string) {
		return this.page.kept.filter((k) => k.blockId === blockId);
	}
	pendingFor(blockId: string) {
		return this.pending.filter((p) => p.blockId === blockId);
	}
	countQuestions(blockId: string): number {
		return this.questionsFor(blockId).length + this.keptFor(blockId).length + this.pendingFor(blockId).length;
	}

	/** A new set from the server's live updates. */
	update(questions: Question[], notes: LessonNote[], lines?: PairLineView[]) {
		this.questions = questions;
		this.pageNotes = notes;
		if (lines) this.lines = lines;
		// Sent questions now come back from the server; only those still waiting stay.
		this.pending = this.pending.filter((p) => p.waiting);
	}

	/** Run a command. Says what went wrong in a toast; returns whether it went through. */
	async run(command: Command, queue = false): Promise<boolean> {
		const sent = await send(command, this.offline, queue);
		if (sent.ok) return true;
		if (sent.queued) return true;
		toast(sent.message, 'refused');
		return false;
	}

}

const KEY = Symbol('lesson');
export const provideLesson = (s: LessonState) => setContext(KEY, s);
export const useLesson = () => getContext<LessonState>(KEY);
