// What was typed or chosen before the app's own code arrived. On a slow connection the page is there to
// read and fill long before its script; when the script comes, each field is set to what the server knew,
// and the words are gone. src/app.html remembers them from the first byte, and this gives them back, once,
// for every form there is.

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
interface Early {
	/** The last thing each field held by a person's hand, in the order they touched them. */
	fields: Map<Field, string | boolean>;
	stop: () => void;
}

const isBox = (el: Field): el is HTMLInputElement => el.type === 'checkbox' || el.type === 'radio';

/** Run when the page is awake: after everything on it is. */
export function giveBackTyped(): void {
	const w = window as Window & { bonimTyped?: Early };
	const early = w.bonimTyped;
	if (!early) return;
	delete w.bonimTyped;
	early.stop();
	for (const [el, held] of early.fields) {
		if (!el.isConnected) continue;
		if (isBox(el)) el.checked = held === true;
		// A chosen file stays where it is: a page may not set it.
		else if (el.type !== 'file' && el.value !== held) el.value = String(held);
		// The page hears of it as if it happened now: what it keeps follows, and a switch that acts at once acts.
		el.dispatchEvent(new Event('input', { bubbles: true }));
		if (isBox(el) || el.type === 'file' || el.tagName === 'SELECT') el.dispatchEvent(new Event('change', { bubbles: true }));
	}
}
