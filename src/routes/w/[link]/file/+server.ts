import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '#lib/server/firebase.ts';
import { escapeHtml } from '#lib/server/render.ts';
import { workByLink, workView } from '#lib/server/work.ts';

// The חיבור as one HTML file that opens anywhere, for its author to keep (or anyone, while published).
export const GET: RequestHandler = async ({ params, locals }) => {
	const w = await workByLink(db, params.link);
	if (!w || (!w.on && w.userId !== locals.actor?.uid)) error(404, 'not found');
	const v = await workView(db, w);
	const chapters = v.chapters
		.map((c, i) => `<section><h2><span>${i + 1}</span> ${escapeHtml(c.title)}</h2>${c.html ?? `<p>${escapeHtml(c.why)}</p>`}${c.url ? `<p><a href="${escapeHtml(c.url)}" dir="ltr">${escapeHtml(c.url)}</a></p>` : ''}</section>`)
		.join('');
	const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(v.title)}</title>
<style>body{font:19px/1.65 Georgia,'Times New Roman',serif;color:#16150f;max-width:38rem;margin:2rem auto;padding:0 1.25rem}h1{font-size:2.4rem;line-height:1.1;margin:.2rem 0}.by{font-family:system-ui,sans-serif;color:#5c594d}h2{margin-top:2.5rem;font-size:1.5rem}h2 span{color:#5c594d}blockquote{border-inline-start:3px solid #ddd;margin:0;padding-inline-start:1rem;color:#5c594d}pre{direction:ltr;background:#f6f5ef;padding:.75rem;overflow:auto;font-size:14px}a{color:#2437d6}</style></head><body>
<h1>${escapeHtml(v.title)}</h1><p class="by">${escapeHtml(v.author)} · ${escapeHtml(v.course)}</p>${v.opening}${chapters}</body></html>`;
	return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'content-disposition': 'attachment; filename="chibur.html"', 'cache-control': 'private, no-store' } });
};
