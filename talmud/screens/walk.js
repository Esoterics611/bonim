// What makes the screens a demo you can walk through: each main button leads on, time runs, and the
// name and colour you choose for your book stay with you. Nothing is saved after the tab closes.
(() => {
if (/[?&](day|night)\b/.test(location.search)) return; // a still picture of the screen (render.mjs)
const here = location.pathname.split('/').pop().replace('.html', '');
const $ = (s, r = document) => r.querySelector(s);
const wait = (ms) => new Promise((r) => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms));
const go = (id) => (location.href = `${id}.html${location.hash}`);
const mine = JSON.parse(sessionStorage.getItem('mine') ?? 'null');

/* ---------- a button that says what happens next in the story ---------- */
const css = document.createElement('style');
css.textContent = `.onward { position: fixed; z-index: 60; inset-inline: 0; margin-inline: auto; width: fit-content; max-width: calc(100vw - 32px); inset-block-end: 22px; min-height: 48px; padding: 0 22px; border: 0; border-radius: 999px; background: #ffce1f; color: #14161a; font: 600 17px/1.2 var(--font-ui, sans-serif); box-shadow: 0 6px 24px rgb(0 0 0 / .28); cursor: pointer; }
@media (max-width: 859px) { .onward.over-nav { inset-block-end: 84px; } }
.onward.over-controls { inset-block-end: 96px; }`;
document.head.append(css);
function onward(text, id) {
	$('.onward')?.remove();
	const b = Object.assign(document.createElement('button'), { className: 'onward', textContent: text, onclick: () => go(id) });
	if ($('.controls')) b.classList.add('over-controls');
	else if ($('.bar-nav')) b.classList.add('over-nav');
	document.body.append(b);
	return b;
}
const on = (sel, f) => $(sel)?.addEventListener('click', (e) => (e.preventDefault(), f(e)));

/* ---------- time that really runs ---------- */
function countdown(tape, out, seconds, whole, done) {
	const end = performance.now() + seconds * 1000;
	const id = setInterval(() => {
		const left = Math.max(0, (end - performance.now()) / 1000), s = Math.ceil(left);
		tape.dataset.left = left / whole;
		window.bonim.tape(tape);
		out.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
		if (!left) { clearInterval(id); try { window.bonim.knock(); } catch {} done?.(); }
	}, 250);
	return () => clearInterval(id);
}

/* ---------- your name and your book's colour ---------- */
if (mine && here !== 'join') {
	const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
	for (let n; (n = walker.nextNode()); ) if (n.data.includes('נעם') && !n.parentElement.closest('script, style')) n.data = n.data.replaceAll('נעם', mine.name);
	for (const el of document.querySelectorAll('.seat, .wax')) if (el.textContent.trim() === 'נ') el.textContent = mine.name[0];
	for (const el of document.querySelectorAll('.book .cover, .band, .mini .up')) { el.className = el.className.replace(/\bc-(night|pine|wine|earth|plum|olive|slate|clay)\b/, mine.cloth); }
}

const pages = {
	front() { on('a.btn', () => go('join')); document.querySelectorAll('a.btn')[1]?.addEventListener('click', (e) => (e.preventDefault(), go('join'))); on('a.txt[href="#"]', () => go('today')); },
	join() {
		const spine = $('.spine'), name = $('#n');
		const cloth = () => $('.cloths input:checked + .cloth').className.match(/c-\w+/)[0];
		name.addEventListener('input', () => ($('b', spine).textContent = name.value || ' '));
		document.querySelectorAll('.cloths input').forEach((i) => i.addEventListener('change', () => (spine.className = `spine cloth ${cloth()}`)));
		on('.btn.wide', () => { sessionStorage.setItem('mine', JSON.stringify({ name: name.value.trim() || 'נעם', cloth: cloth() })); go('today'); });
	},
	today() { onward('לקרוא את הדף לפני המפגש', 'lesson'); },
	learn() { onward('להמשיך לקרוא', 'lesson'); },
	lesson() {
		on('.mine .btn', async () => {
			const say = $('.mine textarea').value.trim();
			if (say) sessionStorage.setItem('line', say);
			$('.mine textarea').outerHTML = `<div class="slip sealed"><span>השורה שלכם סגורה.</span><span class="wax">${(mine?.name ?? 'נ')[0]}</span></div>`;
			$('.mine .acts').remove();
			$('.askbar')?.remove();
			onward('20:30. המפגש מתחיל', 'live');
		});
		on('.askbar .no', () => $('.askbar').remove());
	},
	live() { onward('המנחה שולח לזוגות', 'pair'); },
	pair() {
		const step = (n) => (document.body.dataset.step = n);
		const line = sessionStorage.getItem('line');
		if (line) { $('#mine').value = line; $('.lines .slip .say').textContent = line; }
		step(1);
		countdown($('.clock .tape'), $('.clock .left b'), 222, 360);
		on('.alone .btn', async () => {
			$('.lines .slip .say').textContent = $('#mine').value.trim() || 'כי אז היינו יודעים מתי, ולא היינו יודעים עם מי.';
			step(2);
			await wait(600);
			const b = onward('מה אומרים שניכם יחד?', 'daf');
			b.onclick = async () => {
				b.remove();
				step(3);
				await wait(1500);
				step(4);
				onward('חוזרים לכולם. הדף נסגר', 'daf');
			};
		});
		document.querySelectorAll('.pencil .acts > *').forEach((b) => b.addEventListener('click', () => ($('.pencil .acts').innerHTML = `<p class="small">נשמר: ${b.textContent}</p>`)));
	},
	daf() { onward('עכשיו כותבים על זה פרק', 'build'); },
	chapter() { onward('הגיעה שאלה אחת. להסביר', 'explain'); },
	explain() {
		const stop = countdown($('.rec .tape'), $('.count b'), 37, 90, () => finish());
		function finish() { stop(); sessionStorage.setItem('bound', '1'); $('.onair')?.remove(); $('.go').innerHTML = '<span><b>הסברתם. הפרק נכרך בספר.</b></span>'; onward('לראות את הספר', 'me'); }
		on('.stop', finish);
	},
	me() {
		const now = $('.toc .now .st');
		if (now && sessionStorage.getItem('bound')) now.innerHTML = '<span class="mk done"></span>נכרך עכשיו. קראו עדן ורוני';
		onward('הערב האחרון של המחזור', 'siyum'); },
	siyum() { countdown($('.three .tape'), $('.t b'), 76, 180, () => onward('הספר עומד על המדף', 'shelf')); onward('הספר עומד על המדף', 'shelf'); },
	shelf() { onward('להתחיל מחדש', 'front'); },
	hall() { onward('לשבת עם עדן', 'pair'); },
	desk() { onward('לפתוח את המפגש', 'guide-live'); },
	'guide-live'() { onward('להכין את השיעור הבא', 'studio'); },
	studio() { onward('חזרה לשולחן', 'desk'); }
};
pages[here]?.();
// What the demo has nothing behind says so, and does not jump to the top of the page.
document.addEventListener('click', (e) => { const a = e.target.closest('a[href="#"]'); if (a && !e.defaultPrevented) e.preventDefault(); });
})();
