// What the lesson page receives from the server. Shared by the server and the page.
import type { Attendance, Field, KeptQuestion, Lesson, LiveSession, PairLine, Question, Recording } from '#lib/domain/types.ts';

/** What a pair said after a portion (phase 16). A member gets their own pairs' lines; a guide gets every pair's. */
export type PairLineView = Pick<PairLine, 'blockId' | 'pairId' | 'memberIds' | 'text' | 'by' | 'at'>;

import type { Play } from '#lib/domain/play.ts';

/** How a group split on a guess: counts, my own choice (0 for a guide who made none), and the right one. */
export interface Split {
	mine: number;
	counts: number[];
	right?: number;
	/** What the answer is, in words. Not sent before answering. */
	still: string;
}

export interface PageBlock {
	id: string;
	kind: Lesson['blocks'][number]['kind'];
	html: string;
	/** A tool (phase 20): `html` is what it shows, in words. */
	play?: Play;
	/** A guess I have made: how the group split. */
	split?: Split;
}

export interface LessonNote {
	id: string;
	blockId: string;
	body: string;
	/** Notes written on this cohort's page. Lesson notes have no author. */
	authorName?: string;
	page?: boolean;
	/** The same note as Markdown for the lesson file. Guides only. */
	md?: string;
}

export interface PageData {
	cohort: { id: string; name: string };
	/** My crew in this cohort, for "Go to your tables". */
	crew: { id: string; name: string } | null;
	course: { id: string; title: string };
	guide: boolean;
	field: Field;
	/** The lesson as stops on the path, and which of them I finished. */
	tries: { at: string; title: string; minutes: number; done: boolean }[];
	lesson: Pick<Lesson, 'id' | 'n' | 'week' | 'title' | 'minutes' | 'version' | 'home' | 'explain'>;
	fallback: boolean;
	/** The Hebrew copy is still missing. Never of a course that is taught in English. */
	notYet: boolean;
	opensOn: string;
	open: boolean;
	blocks: PageBlock[];
	notes: LessonNote[];
	questions: Question[];
	kept: KeptQuestion[];
	place: string | null;
	/** The latest live session of this lesson with a recording: ready, or being made. */
	replay: ReplayView | null;
	/** My pair today, if any: its id and my partners' names. */
	pair: { id: string; partners: string[] } | null;
	pairLines: PairLineView[];
	/** Names of the people in those lines. */
	names: Record<string, string>;
	/** What I said about this lesson (phase 17); members only. */
	feedback: { unclear: string; worth: 'yes' | 'partly' | 'no' | null } | null;
}

/** What the page is told about a session's replay. Members never see the worker's errors or claims. */
export interface ReplayView {
	live: Pick<LiveSession, 'id' | 'startedAt' | 'endedAt' | 'marks' | 'floors' | 'guideId'> & { recording: Omit<Recording, 'claim' | 'error' | 'cuts'> };
	me: Pick<Attendance, 'heardAt' | 'wroteAt' | 'caughtUpAt' | 'liveSeconds'> | null;
}
