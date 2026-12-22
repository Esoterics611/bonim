// Svelte's `enhance`, with an answer on the button (press.ts): it works until the screen shows the result,
// and a second press sends nothing. Every form uses this one, never $app/forms directly.
import { enhance as plain } from '$app/forms';
import { isWorking, workingOn } from './press.ts';

type Submit = NonNullable<Parameters<typeof plain>[1]>;

export function enhance(form: HTMLFormElement, submit?: Submit): ReturnType<typeof plain> {
	return plain(form, async (input) => {
		if (isWorking(form)) return input.cancel();
		const marks = [workingOn(form), ...(input.submitter ? [workingOn(input.submitter)] : [])];
		const done = () => marks.forEach((m) => m());
		let cancelled = false;
		try {
			const after = await submit?.({ ...input, cancel: () => ((cancelled = true), input.cancel()) });
			if (cancelled) done();
			return async (result) => {
				try {
					await (after ? after(result) : result.update());
				} finally {
					done();
				}
			};
		} catch (e) {
			done();
			throw e;
		}
	});
}
