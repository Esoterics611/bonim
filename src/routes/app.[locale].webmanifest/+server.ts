// The home-screen install file, one per language. Made from src/lib/config/brand.ts.

import { error } from '@sveltejs/kit';
import type { EntryGenerator, RequestHandler } from './$types';
import { brand } from '#lib/config/brand.ts';
import { dirOf, isLocale } from '#lib/i18n/index.ts';

export const prerender = true;
export const entries: EntryGenerator = () => [{ locale: 'en' }, { locale: 'he' }];

export const GET: RequestHandler = ({ params }) => {
	if (!isLocale(params.locale)) error(404, 'Not found');
	const name = brand.name[params.locale];
	return new Response(
		JSON.stringify({
			name,
			short_name: name,
			lang: params.locale,
			dir: dirOf(params.locale),
			start_url: '/today',
			scope: '/',
			display: 'standalone',
			background_color: '#FFFFFF',
			theme_color: brand.themeColor,
			icons: [
				{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
				{ src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
				{ src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
			]
		}),
		{ headers: { 'content-type': 'application/manifest+json' } }
	);
};
