import type { Field } from '#lib/domain/types.ts';
import './tone.css';

/** The classes and colours of a course, for its poster, its page and its row. */
export const toneOf = (c: { field: Field; tone: string }) => ({
	class: `tone tone-${c.tone}${c.field === 'code' && c.tone === 'full' ? ' tone-code' : ''}`,
	style: `--f:var(--f-${c.field});--on:var(--f-${c.field}-on);--pale:var(--f-${c.field}-pale);--soft:var(--f-${c.field}-soft);--f-ink:var(--f-${c.field}-ink)`
});
