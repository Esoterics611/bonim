// Every press answers at once. While the server works on it, the thing pressed says so and takes no
// second press. One place for the whole app: saves, forms, and moving between pages.
// The look is in layout.css, under [data-working].

/** A press belongs to the work that starts right after it, not to something sent in the background later. */
const SOON = 400;
/** A sign never outlives this, whatever happened to the answer. */
const LONGEST = 20_000;

const counts = new Map<Element, number>();
let last: { el: Element; at: number } | null = null;

export const isWorking = (el: Element) => counts.has(el);

/** Mark this one as working. Returns how to end it. */
export function workingOn(el: Element): () => void {
	counts.set(el, (counts.get(el) ?? 0) + 1);
	// A button turns a circle in place of its words. A whole card keeps its words, and turns it in a corner.
	el.setAttribute('data-working', el.getBoundingClientRect().height > 84 ? 'corner' : 'fill');
	el.setAttribute('aria-busy', 'true');
	let over = false;
	const done = () => {
		if (over) return;
		over = true;
		clearTimeout(timer);
		const n = (counts.get(el) ?? 1) - 1;
		if (n > 0) return void counts.set(el, n);
		counts.delete(el);
		el.removeAttribute('data-working');
		el.removeAttribute('aria-busy');
	};
	const timer = setTimeout(done, LONGEST);
	return done;
}

/** Show the button just pressed as working until this is over. */
export function working<T>(work: Promise<T>): Promise<T> {
	if (typeof document === 'undefined' || !last || performance.now() - last.at > SOON) return work;
	const done = workingOn(last.el);
	work.then(done, done);
	return work;
}

/** Listen on the whole page. Returns the way to stop. */
export function presses(): () => void {
	const click = (e: MouseEvent) => {
		const el = e.target instanceof Element ? e.target.closest('button, a[href], [role="button"]') : null;
		if (!el) return;
		if (counts.has(el)) {
			e.preventDefault();
			e.stopImmediatePropagation();
			return;
		}
		last = { el, at: performance.now() };
	};
	// A form that goes to the server as a page: its button works until the next page is here.
	const submit = (e: SubmitEvent) => {
		const form = e.target as HTMLFormElement;
		if (e.defaultPrevented || form.target === '_blank' || form.method === 'dialog') return;
		if (counts.has(form)) return e.preventDefault();
		workingOn(form);
		// The next page is on its way: the layout shows it, as when a link is pressed.
		window.dispatchEvent(new Event('bonim:leaving'));
		if (e.submitter) workingOn(e.submitter);
	};
	// Back to a page the browser kept: nothing is working there any more.
	const back = (e: PageTransitionEvent) => {
		if (!e.persisted) return;
		for (const el of counts.keys()) (el.removeAttribute('data-working'), el.removeAttribute('aria-busy'));
		counts.clear();
	};
	// Safari shows :active only when the page listens for touches.
	const touch = () => {};
	Object.assign(window, { bonimReady: true });
	window.addEventListener('click', click, true);
	window.addEventListener('submit', submit);
	window.addEventListener('pageshow', back);
	document.addEventListener('touchstart', touch, { passive: true });
	return () => {
		window.removeEventListener('click', click, true);
		window.removeEventListener('submit', submit);
		window.removeEventListener('pageshow', back);
		document.removeEventListener('touchstart', touch);
	};
}
