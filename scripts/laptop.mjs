#!/usr/bin/env node
// Run a command on the laptop stage: inside the Firebase emulators (Auth, Firestore,
// Storage), with the settings the server needs. No cloud account is involved.
//
//   node scripts/laptop.mjs vite dev        (npm run dev)
//   node scripts/laptop.mjs playwright test (npm run e2e)

import { spawn, spawnSync } from 'node:child_process';
import { delimiter, resolve } from 'node:path';

const PROJECT = 'demo-bonim';
const command = process.argv.slice(2).join(' ');
if (!command) {
	console.error('Usage: node scripts/laptop.mjs <command>');
	process.exit(2);
}

// The emulators need Java 25 or newer (firebase-tools 16).
const java = spawnSync('java', ['-version'], { encoding: 'utf8' });
const major = Number(/version "(\d+)/.exec(`${java.stderr}${java.stdout}`)?.[1] ?? 0);
if (java.error || major < 25) {
	console.error(
		java.error
			? 'Java is not installed. The Firebase emulators need Java 25 or newer: see START_HERE.md.'
			: `Java ${major} is installed. The Firebase emulators need Java 25 or newer: see START_HERE.md.`
	);
	process.exit(1);
}

// LiveKit for live sessions: `livekit-server --dev` if it is installed (START_HERE.md).
// Without it the app runs and the page works; only pictures and sound in a live session are missing.
const lkPath = process.env.LIVEKIT_SERVER ?? 'livekit-server';
const lk = !process.env.LIVEKIT_URL && spawnSync(lkPath, ['--version'], { encoding: 'utf8' }).status === 0 ? spawn(lkPath, ['--dev', '--bind', '127.0.0.1'], { stdio: 'ignore' }) : null;
const cloud = !!process.env.LIVEKIT_URL;
if (!lk && !cloud) console.warn('livekit-server is not installed: live sessions will have no pictures or sound. See START_HERE.md.');
process.on('exit', () => lk?.kill());

const child = spawn(
	'firebase',
	// On Windows the shell joins the words, so the command goes in quotes to stay one argument.
	['emulators:exec', '--only', process.env.EMULATORS ?? 'auth,firestore,storage', '--project', PROJECT, process.platform === 'win32' ? `"${command}"` : command],
	{
		stdio: 'inherit',
		shell: process.platform === 'win32',
		env: {
			...process.env,
			// So it also works when run with node directly, not through npm.
			PATH: `${resolve('node_modules/.bin')}${delimiter}${process.env.PATH ?? ''}`,
			// No voice server here and no keys to one elsewhere: the app says so instead of trying.
			...(lk || cloud ? {} : { NO_LIVEKIT: '1' }),
			STAGE: 'laptop',
			FIREBASE_PROJECT_ID: PROJECT
		}
	}
);
child.on('error', (e) => {
	console.error(`Could not start the Firebase emulators (${e.message}). Run npm install first.`);
	process.exit(1);
});
child.on('exit', (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => child.kill(sig));
