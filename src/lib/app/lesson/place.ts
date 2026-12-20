// Notes beside the text, in one measured pass: each group starts level with its
// paragraph, or just below the group before it if that one runs longer. Never a loop
// that measures, moves and measures again.

/** Tops for groups, given where their paragraphs start and how tall each group is. */
export function placeGroups(anchors: number[], heights: number[], gap: number): number[] {
	let bottom = -Infinity;
	return anchors.map((anchor, i) => {
		const top = Math.max(anchor, bottom + gap);
		bottom = top + heights[i];
		return top;
	});
}
