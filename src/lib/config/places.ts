// The five places, in the order of the rail and the bottom bar.
export const PLACES = ['today', 'learn', 'build', 'hall', 'me'] as const;
export type Place = (typeof PLACES)[number];
