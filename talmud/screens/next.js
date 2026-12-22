(() => {
// What the mockups share: the frame, the tape, the Talmud page, day and night, the knock.
// Pictures of the design. The app gets Svelte parts with the same markup (documents/design/NEXT_GENERATION.md).

// ?night, ?day, or #night and #day, which the gallery changes while the screen is open
const light = () => { const l = /[?&#](night|day)\b/.exec(location.search + location.hash)?.[1]; if (l) document.documentElement.dataset.theme = l; };
light();
addEventListener('hashchange', light);

/* ---------- the five places: one object each ---------- */
const PLACES = [
	// a piece of tape: the week
	['today', 'היום', '<path d="M2.5 8h19v8h-19z"/><path d="M6.3 8v3M10.1 8v4.6M13.9 8v3M17.7 8v4.6"/>'],
	// a page with its margins
	['learn', 'לומדים', '<path d="M4 3.5h16v17H4z"/><path d="M8.6 9.2h6.8M8.6 12h6.8M8.6 14.8h6.8M6.2 7v10M17.8 7v10M6.2 6.2h11.6" />'],
	// a folded sheet with its stitches: a chapter being bound
	['build', 'בנייה', '<path d="M12 5.2c2.6-1.6 5.6-1.6 8.5-.7v14c-2.9-.9-5.9-.9-8.5.7-2.6-1.6-5.6-1.6-8.5-.7v-14c2.9-.9 5.9-.9 8.5.7z"/><path d="M12 7.4v1.8M12 11.3v1.8M12 15.2v1.8"/>'],
	// a table from above, two seats
	['hall', 'אולם', '<rect x="4.5" y="8.5" width="15" height="7" rx="1.5"/><path d="M9 5.8a3 3 0 0 1 6 0M9 18.2a3 3 0 0 0 6 0"/>'],
	// a book, standing
	['me', 'אני', '<path d="M7 3.5h10v17H7z"/><path d="M7 7h10M7 17h10M12 9.6v4.8"/>']
];
const icon = (d) => `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const places = (at) => PLACES.map(([id, word, d]) => `<a href="${{ today: 'today', learn: 'learn', build: 'build', hall: 'hall', me: 'me' }[id]}.html"${id === at ? ' aria-current="page"' : ''}>${icon(d)}<span>${word}</span></a>`).join('');

function frame() {
	const main = document.querySelector('main');
	const at = document.body.dataset.place;
	if (!main || !at) return;
	const box = document.createElement('div');
	box.className = 'frame';
	const foot = document.body.dataset.foot ?? '<span class="here">עדן כאן</span><br>בפסקה 6';
	box.innerHTML = `<nav class="rail-nav" aria-label="מקומות"><div class="mark">הדף</div>${places(at)}<div class="foot">${foot}</div></nav>`;
	main.replaceWith(box);
	box.append(main);
	if (!document.querySelector('.controls') && !('focus' in document.body.dataset)) box.insertAdjacentHTML('afterend', `<nav class="bar-nav" aria-label="מקומות">${places(at)}</nav>`);
}

/* ---------- the tape ----------
   <div class="tape" data-n="7" data-sub="4" data-at="2.6" data-labels="א,ב,ג" data-say="…"></div>
   Runs right to left. What has passed is full yellow, what is to come is pale.
   data-cursor="2"  a window over one unit (today, this week) in place of the needle.
   data-left="0.6"  a countdown instead: the tape is out by that share and reels back into its case. */
const NS = 'http://www.w3.org/2000/svg';
function tape(el) {
	const W = Math.round(el.clientWidth), H = +(el.dataset.h ?? 44), n = +(el.dataset.n ?? 7), sub = +(el.dataset.sub ?? 4);
	const labels = (el.dataset.labels ?? '').split(',');
	const left = el.dataset.left === undefined ? null : +el.dataset.left;
	const caseW = left === null ? 0 : H;
	const span = W - caseW;
	const at = left === null ? +(el.dataset.at ?? 0) / n : left;
	// Where we are (days, weeks, the parts of a session) runs right to left, like a Hebrew calendar.
	// Time left is a tape in its case: an object with digits, so 1 2 3 run left to right, as on any tape
	// measure and as Hebrew readers prefer (Goldenberg and Tractinsky, CHI 2021). Its end still moves left.
	const x = left === null ? (f) => W - f * W : (f) => caseW + f * span;
	let s = '';
	const edge = x(at);
	if (left === null) {
		s += `<rect class="rest" x="0" y="0" width="${W}" height="${H}"/><rect class="band" x="${edge}" y="0" width="${W - edge}" height="${H}"/>`;
		s += `<path class="side" d="M0 .5H${W}M0 ${H - 0.5}H${W}"/>`;
	} else {
		s += `<path class="side" d="M${caseW} ${H - 0.5}H${W}" stroke-dasharray="2 5"/>`;
		s += `<rect class="band" x="${caseW - 1}" y="4" width="${span * at + 1}" height="${H - 8}"/><path class="side" d="M${caseW} 4.5H${edge}M${caseW} ${H - 4.5}H${edge}"/>`;
		s += `<rect class="hook" x="${edge - 1}" y="1" width="5" height="${H - 2}" rx="1"/>`;
	}
	const top = left === null ? 0 : 4;
	for (let i = 0; i <= n * sub; i++) {
		const f = i / (n * sub), px = Math.round(x(f)) + 0.5;
		if (left !== null && f > at) break;
		if (i === 0 && left === null) continue;
		if (el.dataset.parts && i % 5) continue;
		const major = !el.dataset.parts && i % sub === 0, mid = sub % 2 === 0 && i % sub === sub / 2;
		s += `<path class="tick${left === null && f > at ? ' later' : ''}" d="M${px} ${top}v${major ? H * 0.42 : mid ? H * 0.28 : H * 0.18}"/>`;
	}
	labels.forEach((word, i) => {
		if (!word) return;
		const mid = el.dataset.on === 'tick' ? (i + 1) / n : (i + 0.5) / n;
		if (left !== null && mid > at - 0.02) return;
		s += `<text class="${left === null && mid > at ? 'later' : ''}" x="${x(mid) - (left !== null ? 6 : el.dataset.on === 'tick' ? -6 : 0)}" y="${H - (left === null ? 9 : 12)}" direction="${left === null ? 'rtl' : 'ltr'}" text-anchor="${left !== null ? 'end' : el.dataset.on === 'tick' ? 'start' : 'middle'}" ${left === null && Math.floor(at * n) === i && el.dataset.on !== 'tick' ? 'font-weight="600"' : ''}>${word}</text>`;
	});
	if (el.dataset.parts) {
		const parts = JSON.parse(el.dataset.parts), small = W < 700;
		parts.forEach(([from, word], i) => {
			const to = parts[i + 1]?.[0] ?? n, a = x(from / n), wide = a - x(to / n), on = at * n >= from && at * n < to;
			if (from) s += `<path class="tick${from / n > at ? ' later' : ''}" d="M${Math.round(a) + 0.5} 0V${H}"/>`;
			if (small) return; // on a phone the words are under the tape
			if (wide > 44 || on) s += `<text class="${from / n > at ? 'later' : ''}" x="${a - 7}" y="${H - 9}" text-anchor="start" style="font-size:13px"${on ? ' font-weight="600"' : ''}>${word}</text>`;
		});
	}
	const cur = el.dataset.cursor;
	if (left === null && cur !== undefined) { const a = x((+cur + 1) / n), b = x(+cur / n); s += `<rect x="${Math.max(1.5, a)}" y="-4.5" width="${b - Math.max(1.5, a)}" height="${H + 9}" rx="3" fill="none" stroke="var(--ink)" stroke-width="3"/>`; }
	else if (left === null && el.dataset.needle !== 'no') s += `<path class="needle" d="M${edge} -5V${H + 5}"/><circle class="needle-dot" cx="${edge}" cy="-6" r="4.5"/>`;
	if (left !== null) s += `<rect class="hook" x="0" y="0" width="${caseW}" height="${H}" rx="9"/><circle cx="${caseW / 2}" cy="${H / 2}" r="${H * 0.2}" fill="var(--guide)"/>`;
	const svg = document.createElementNS(NS, 'svg');
	svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('role', 'img');
	svg.setAttribute('aria-label', el.dataset.say ?? '');
	svg.innerHTML = s;
	el.replaceChildren(svg);
}

/* ---------- the page of Talmud ----------
   Three texts lie over one another at full width; floats keep each off the others' places
   (the method of daf-renderer, MIT, github.com/GT-Jewish-DH/daf-renderer; measured here, not estimated). */
function daf(root) {
	const [main, inner, outer] = ['main', 'inner', 'outer'].map((c) => root.querySelector('.d-' + c));
	const W = root.clientWidth, gap = +(root.dataset.gap ?? 22), side = Math.round(W * +(root.dataset.side ?? 0.27)), half = Math.round((W - gap) / 2);
	const lh = parseFloat(getComputedStyle(inner).lineHeight), start = Math.round(lh * +(root.dataset.top ?? 4));
	const clear = (el) => el.querySelectorAll('.sp').forEach((s) => s.remove());
	const sp = (el, float, w, h, own) => { const d = document.createElement('div'); d.className = 'sp'; d.style.cssText = `float:${float};clear:${own ? 'none' : float};width:${w}px;height:${Math.max(0, h)}px`; el.prepend(d); return d; };
	const put = (el, float, list) => { clear(el); [...list].reverse().forEach(([w, h]) => sp(el, float, w, h)); };
	for (const el of [main, inner, outer]) { el.style.width = W + 'px'; clear(el); }
	// the text in the middle, between the two margins
	main.style.paddingInline = `${side + gap}px`; main.style.top = start + 'px';
	const mid = main.offsetHeight;
	const farIn = W - side, farOut = W - side;
	// each margin: half the width above, a strip beside the text, half the width below
	put(inner, 'left', [[W - half, start], [farIn, mid], [W - half, 4000]]);
	put(outer, 'right', [[W - half, start], [farOut, mid], [W - half, 4000]]);
	const tall = (el) => { const r = document.createRange(); r.selectNodeContents(el); let b = 0; const t = el.getBoundingClientRect().top; for (const k of el.querySelectorAll('.d-t')) for (const c of k.getClientRects()) b = Math.max(b, c.bottom - t); return b; };
	const hi = tall(inner), ho = tall(outer), low = Math.min(hi, ho);
	// when one margin ends, the other takes the whole width
	const end = Math.max(0, Math.ceil((low - start - mid) / lh) * lh);
	put(inner, 'left', [[W - half, start], [farIn, mid], [W - half, hi > ho ? end : 4000]]);
	put(outer, 'right', [[W - half, start], [farOut, mid], [W - half, ho > hi ? end : 4000]]);
	root.style.height = Math.ceil(Math.max(tall(inner), tall(outer), start + mid)) + 'px';
	root.style.overflow = 'hidden'; // the last spacers are longer than the page
}

/* ---------- one sound: a wooden double knock ---------- */
let sound;
function knock() {
	sound ??= new (window.AudioContext ?? window.webkitAudioContext)();
	sound.resume?.();
	for (const [when, f, loud] of [[0, 210, 0.9], [0.17, 185, 0.7]]) {
		const t = sound.currentTime + 0.02 + when, o = sound.createOscillator(), g = sound.createGain(), n = sound.createBufferSource(), ng = sound.createGain(), lp = sound.createBiquadFilter();
		o.type = 'triangle'; o.frequency.setValueAtTime(f * 1.7, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.03);
		g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5 * loud, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
		const b = sound.createBuffer(1, 2000, sound.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 4;
		n.buffer = b; lp.type = 'bandpass'; lp.frequency.value = 900; ng.gain.value = 0.35 * loud;
		o.connect(g).connect(sound.destination); n.connect(lp).connect(ng).connect(sound.destination);
		o.start(t); o.stop(t + 0.16); n.start(t);
	}
	navigator.vibrate?.([18, 120, 18]); // where the phone allows it; never the only sign
}

const PENCIL = '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M2 14l.9-3.4L11 2.5l2.5 2.5-8.1 8.1z"/><path d="M9.4 4.1l2.5 2.5"/></svg>';

window.bonim = { tape, daf, knock };
frame();
document.querySelectorAll('.pencil > .by').forEach((el) => el.insertAdjacentHTML('afterbegin', PENCIL));
// The tape and the page measure text, so they wait for the letters and measure again if letters come late.
const draw = () => { document.querySelectorAll('.tape').forEach(tape); document.querySelectorAll('.daf').forEach((d) => d.clientWidth && daf(d)); };
const LETTERS = ['400 16px "IBM Plex Sans Hebrew"', '600 16px "IBM Plex Sans Hebrew"', '430 20px "Frank Ruhl Libre"'];
Promise.all(LETTERS.map((f) => document.fonts.load(f, 'אa1'))).then(() => document.fonts.ready).then(() => {
	draw();
	requestAnimationFrame(() => { draw(); document.documentElement.dataset.ready = '1'; });
	document.fonts.addEventListener('loadingdone', draw);
	let w = innerWidth;
	addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; draw(); } });
});
})();
