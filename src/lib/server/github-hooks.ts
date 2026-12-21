// GitHub's webhooks, turned into commands from "system". Signed with GITHUB_WEBHOOK_SECRET:
// anything without a good signature is refused before it is read.
//
//   create (branch) / push (new branch)      → githubBranch      BON-14-… moves to Building
//   pull_request opened, edited, closed…     → githubPullRequest  naming BON-14 moves to Show
//   pull_request_review submitted, approved  → githubApproved     moves to Explain
//   check_suite completed                    → githubChecks
//   issues opened                            → githubIssue        a card in Next
//
// The delivery id is the request id, so the same delivery twice does nothing the second time.
// Events that arrive late only move cards forward (src/lib/domain/board.ts).

import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Firestore } from 'firebase-admin/firestore';
import { keyIn, SYSTEM, type GithubCommand, type PullRequestFacts } from '#lib/domain/board.ts';
import type { Cohort, PullRequest, User } from '#lib/domain/types.ts';
import { runCommand } from './commands.ts';

/** The laptop stage signs its replayed examples with this. Never used anywhere else. */
export const LAPTOP_SECRET = 'laptop-webhook-secret';

export function signatureOk(secret: string, body: string, header: string | null): boolean {
	if (!secret || !header?.startsWith('sha256=')) return false;
	const want = Buffer.from(`sha256=${createHmac('sha256', secret).update(body).digest('hex')}`);
	const got = Buffer.from(header);
	return want.length === got.length && timingSafeEqual(want, got);
}

export const sign = (secret: string, body: string) => `sha256=${createHmac('sha256', secret).update(body).digest('hex')}`;

type Payload = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

/** The crew whose repository this is, in any cohort. */
async function crewOfRepo(db: Firestore, fullName: string): Promise<{ cohort: Cohort; crewId: string } | null> {
	const want = fullName.toLowerCase();
	const cohorts = await db.collection('cohorts').where('status', 'in', ['forming', 'running']).get();
	for (const d of cohorts.docs) {
		const cohort = d.data() as Cohort;
		const crew = cohort.crews.find((c) => c.repo?.toLowerCase() === want);
		if (crew) return { cohort, crewId: crew.id };
	}
	return null;
}

/** A member's id from their GitHub login, kept on their user document when they connected GitHub. */
async function uidOfLogin(db: Firestore, login: unknown): Promise<string | undefined> {
	if (typeof login !== 'string' || !/^[A-Za-z0-9-]{1,39}$/.test(login)) return undefined;
	const found = await db.collection('users').where('githubLogin', '==', login).limit(1).get();
	return found.empty ? undefined : (found.docs[0].data() as User).id;
}

function pullFacts(pr: Payload): PullRequestFacts {
	const state: PullRequest['state'] = pr.merged || pr.merged_at ? 'merged' : pr.state === 'closed' ? 'closed' : 'open';
	return {
		number: Number(pr.number),
		url: String(pr.html_url ?? ''),
		lines: Number(pr.additions ?? 0) + Number(pr.deletions ?? 0),
		state
	};
}

/** The card a pull request names: its branch, then its title, then its text. */
const keyOfPull = (pr: Payload, prefix: string) => keyIn(String(pr.head?.ref ?? ''), prefix) ?? keyIn(String(pr.title ?? ''), prefix) ?? keyIn(String(pr.body ?? ''), prefix);

/** The commands one delivery means. Empty when it is about nothing on our boards. */
export async function commandsOf(db: Firestore, event: string, p: Payload): Promise<GithubCommand[]> {
	const repo = p.repository?.full_name;
	if (typeof repo !== 'string') return [];
	const found = await crewOfRepo(db, repo);
	if (!found) return [];
	const { cohort, crewId } = found;
	const base = { cohortId: cohort.id, crewId };
	const prefix = cohort.cardPrefix;

	switch (event) {
		case 'create':
		case 'push': {
			const branch = event === 'create' ? (p.ref_type === 'branch' ? String(p.ref) : '') : p.created && String(p.ref).startsWith('refs/heads/') ? String(p.ref).slice(11) : '';
			const key = branch && keyIn(branch, prefix);
			if (!key) return [];
			return [{ type: 'githubBranch', ...base, key, branch, ownerId: await uidOfLogin(db, p.sender?.login) }];
		}
		case 'pull_request': {
			if (!['opened', 'reopened', 'edited', 'synchronize', 'ready_for_review', 'closed'].includes(p.action)) return [];
			const key = keyOfPull(p.pull_request ?? {}, prefix);
			return key ? [{ type: 'githubPullRequest', ...base, key, pr: pullFacts(p.pull_request) }] : [];
		}
		case 'pull_request_review': {
			if (p.action !== 'submitted' || String(p.review?.state).toLowerCase() !== 'approved') return [];
			const key = keyOfPull(p.pull_request ?? {}, prefix);
			if (!key) return [];
			const login = p.review?.user?.login;
			const by = (await uidOfLogin(db, login)) ?? `github:${String(login ?? '').slice(0, 39)}`;
			return [{ type: 'githubApproved', ...base, key, pr: pullFacts(p.pull_request), by }];
		}
		case 'check_suite': {
			const s = p.check_suite ?? {};
			const checks: PullRequest['checks'] = s.status !== 'completed' ? 'running' : s.conclusion === 'success' || s.conclusion === 'neutral' || s.conclusion === 'skipped' ? 'passed' : 'failed';
			return (s.pull_requests ?? []).flatMap((pr: Payload) => {
				const key = keyIn(String(pr.head?.ref ?? ''), prefix);
				return key ? [{ type: 'githubChecks' as const, ...base, key, number: Number(pr.number), checks }] : [];
			});
		}
		case 'issues': {
			if (p.action !== 'opened' || !p.issue || p.issue.pull_request) return [];
			return [{ type: 'githubIssue', ...base, title: String(p.issue.title ?? ''), number: Number(p.issue.number), url: String(p.issue.html_url ?? '') }];
		}
	}
	return [];
}

/** Run a delivery. Its id makes the request id, so a second delivery of it changes nothing. */
export async function runDelivery(db: Firestore, delivery: string, event: string, payload: Payload): Promise<number> {
	const id = delivery.replace(/[^A-Za-z0-9-]/g, '').slice(0, 56);
	if (id.length < 6) throw new Error('Bad delivery id');
	const commands = await commandsOf(db, event, payload);
	let i = 0;
	for (const cmd of commands) await runCommand(db, { uid: SYSTEM, owner: false }, `gh-${id}-${i++}`, cmd);
	return commands.length;
}

/**
 * Laptop and demo only: GitHub's saved sample deliveries (scripts/webhooks), run as if GitHub sent
 * them now, with new delivery ids. Crew Aleph's BON-7 walks from Next to Explain, and an issue
 * becomes a card. The desk's button does this; `npm run webhook:replay` does it over HTTP.
 */
export async function replaySamples(db: Firestore): Promise<{ file: string; ran: number | string }[]> {
	const { readdir, readFile } = await import('node:fs/promises');
	const { join } = await import('node:path');
	const { randomUUID } = await import('node:crypto');
	const dir = join(process.cwd(), 'scripts', 'webhooks');
	const out: { file: string; ran: number | string }[] = [];
	for (const file of (await readdir(dir)).filter((f) => f.endsWith('.json')).sort()) {
		const { event, payload } = JSON.parse(await readFile(join(dir, file), 'utf8'));
		try {
			out.push({ file, ran: await runDelivery(db, randomUUID(), event, payload) });
		} catch (e) {
			if ((e as Error).name !== 'Refused') throw e;
			out.push({ file, ran: (e as Error).message });
		}
	}
	return out;
}
