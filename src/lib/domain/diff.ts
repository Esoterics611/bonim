// Which documents a command really changed, so the server writes only those.

/** JSON with keys in a fixed order and undefined left out, so equal documents give equal text. */
export function stableJson(value: unknown): string {
	return JSON.stringify(value, (_key, v: unknown) =>
		v && typeof v === 'object' && !Array.isArray(v)
			? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
			: v
	);
}

/**
 * The paths in `after` whose document differs from `before`.
 * `null` is a document that does not exist; a path missing from `before` was not read.
 */
export function changedPaths(before: Record<string, unknown>, after: Record<string, object | null>): string[] {
	return Object.keys(after).filter((path) => {
		const was = before[path] ?? null;
		const now = after[path];
		if (was === null || now === null) return was !== now;
		return stableJson(was) !== stableJson(now);
	});
}
