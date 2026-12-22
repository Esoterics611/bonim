// The demo on your own computer: node serve.mjs, then open the address it prints. Nothing to install.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.md': 'text/plain', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };

const server = createServer(async (q, r) => {
	try {
		let path = normalize(join(here, decodeURIComponent(new URL(q.url, 'http://x').pathname)));
		if (path !== here && !path.startsWith(here + sep)) throw 0;
		if ((await stat(path)).isDirectory()) {
			if (!q.url.split(/[?#]/)[0].endsWith('/')) return r.writeHead(302, { location: q.url + '/' }).end();
			path = join(path, 'index.html');
		}
		const type = types[extname(path)] ?? 'application/octet-stream';
		r.writeHead(200, { 'content-type': type.startsWith('text/') ? `${type}; charset=utf-8` : type, 'cache-control': 'no-store' }).end(await readFile(path));
	} catch {
		r.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
	}
});
let port = +(process.env.PORT ?? 4321);
server.on('error', (e) => (e.code === 'EADDRINUSE' ? server.listen(++port, '127.0.0.1') : console.error(e.message)));
server.on('listening', () => console.log(`HaDaf is open at http://localhost:${port}/   (stop it with Ctrl+C)`));
server.listen(port, '127.0.0.1');
