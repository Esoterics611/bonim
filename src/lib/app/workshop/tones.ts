// A colour for each seat, in order, as in design/path/workshop.png. A guide is ink.
const TONES = ['code', 'econ', 'hist', 'write', 'phys', 'stat'] as const;
export const faceTone = (i: number) => (i < 0 ? { bg: '#15131f', on: '#ffffff' } : { bg: `var(--f-${TONES[i % TONES.length]})`, on: `var(--f-${TONES[i % TONES.length]}-on)` });
