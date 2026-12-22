// Names in the hall: channels, partners and tables, in the reader's language.
import { locale, t } from '#lib/app/i18n.ts';
import { tryOfTable } from '#lib/domain/hall.ts';
import type { HallView } from '#lib/server/hall.ts';

export const list = (names: string[]) => new Intl.ListFormat(locale(), { type: 'conjunction' }).format(names);
export const nameOf = (h: HallView, uid: string) => h.people.find((p) => p.uid === uid)?.name ?? '';

export function channelLabel(h: HallView, ch: string): string {
	if (ch === 'cohort') return h.cohort.name;
	if (ch.startsWith('crew-')) return t('hall.crewTable', { name: h.cohort.crews.find((c) => `crew-${c.id}` === ch)?.name ?? '' });
	if (ch.startsWith('pair-')) {
		const pair = h.pair?.id === ch.slice(5) ? h.pair : h.pairs.find((p) => `pair-${p.id}` === ch);
		const others = (pair?.memberIds ?? []).filter((id) => id !== h.me.uid).map((id) => nameOf(h, id));
		return pair?.memberIds.includes(h.me.uid) ? t('talk.pairMine', { names: list(others) }) : list(others);
	}
	if (ch === `guides-${h.me.uid}`) return t('talk.guidesMine');
	return t('talk.guides', { name: nameOf(h, ch.slice('guides-'.length)) });
}

export function tableLabel(h: HallView, room: string): string {
	if (room === 'quiet') return t('hall.quiet');
	if (room.startsWith('crew-')) return channelLabel(h, room);
	if (room.startsWith('office-')) return t('hall.office', { name: nameOf(h, room.slice('office-'.length)) });
	if (room.startsWith('pair-')) return channelLabel(h, room);
	const at = tryOfTable(room);
	if (at) return h.tries[at]?.title ?? t('hall.openTable');
	return t('hall.openTable');
}
