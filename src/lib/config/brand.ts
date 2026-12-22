// The network's name lives here and nowhere else.

import type { Locale } from '#lib/domain/types.ts';

export const brand = {
	/** In running text and the page title. */
	name: { en: 'Bonim', he: 'בונים' } satisfies Record<Locale, string>,
	/** The word on the yellow rail and the home-screen icon, the same in both languages. */
	mark: 'בונים',
	/** The colour of the browser bar and the installed app's frame. */
	themeColor: '#ffb300'
} as const;
