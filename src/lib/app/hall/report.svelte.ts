// The one report sheet, opened from a message, a question, a room or a person.
import type { Report } from '#lib/domain/types.ts';

export const reporting = $state<{ open: boolean; cohortId: string; kind: Report['kind']; ref: string; title: string }>({ open: false, cohortId: '', kind: 'message', ref: '', title: '' });

export function report(cohortId: string, kind: Report['kind'], ref: string, title: string) {
	Object.assign(reporting, { open: true, cohortId, kind, ref, title });
}
