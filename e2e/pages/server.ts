// A second copy of the built app, started as another stage would run it.
import { spawn, type ChildProcess } from 'node:child_process';

export class OtherStage {
	private child?: ChildProcess;
	readonly origin: string;

	constructor(readonly stage: 'staging' | 'production', readonly port: number) {
		this.origin = `http://127.0.0.1:${port}`;
	}

	async start() {
		// Playwright's own loader in NODE_OPTIONS must not reach the server.
		const { NODE_OPTIONS: _, ...env } = process.env;
		let said = '';
		this.child = spawn(process.execPath, ['build'], {
			env: { ...env, STAGE: this.stage, FIREBASE_PROJECT_ID: 'demo-bonim', HOST: '127.0.0.1', PORT: String(this.port), ORIGIN: this.origin },
			stdio: ['ignore', 'pipe', 'pipe']
		});
		this.child.stdout?.on('data', (d) => (said += d));
		this.child.stderr?.on('data', (d) => (said += d));
		this.child.on('error', (e) => (said += e.message));
		for (let i = 0; i < 100; i++) {
			try {
				if ((await fetch(`${this.origin}/today`)).ok) return;
			} catch (e) {
				said = said.includes('fetch:') ? said : `${said} fetch: ${(e as Error & { cause?: Error }).cause?.message ?? e}`;
			}
			await new Promise((r) => setTimeout(r, 100));
		}
		throw new Error(`The ${this.stage} copy did not start on ${this.origin}: ${said}`);
	}

	stop() {
		this.child?.kill();
	}
}
