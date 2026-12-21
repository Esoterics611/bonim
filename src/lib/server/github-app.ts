// The GitHub App on the members' organization: it makes a crew's repository from the crew
// template and invites the crew. Smallest permissions that work (atlas/DEPLOY.md, "GitHub App"):
// Administration: write (make repositories, invite), Contents: read, Pull requests: read,
// Issues: read, Checks: read; events: create, push, pull_request, pull_request_review,
// check_suite, issues. Settings: GITHUB_APP_ID, GITHUB_APP_PRIVATE_KEY, GITHUB_ORG,
// GITHUB_TEMPLATE ("org/crew-template"). Without them the desk links a repository by name.

import { createSign } from 'node:crypto';

const env = () => ({
	appId: process.env.GITHUB_APP_ID ?? '',
	key: (process.env.GITHUB_APP_PRIVATE_KEY ?? '').replace(/\\n/g, '\n'),
	org: process.env.GITHUB_ORG ?? '',
	template: process.env.GITHUB_TEMPLATE ?? ''
});

export const githubAppReady = () => {
	const e = env();
	return Boolean(e.appId && e.key && e.org && /^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/.test(e.template));
};

const b64 = (s: string | Buffer) => Buffer.from(s).toString('base64url');

/** A JSON Web Token for the App itself, good for nine minutes. */
function appJwt(): string {
	const { appId, key } = env();
	const now = Math.floor(Date.now() / 1000);
	const head = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
	const body = b64(JSON.stringify({ iat: now - 60, exp: now + 540, iss: appId }));
	const sig = createSign('RSA-SHA256').update(`${head}.${body}`).sign(key);
	return `${head}.${body}.${b64(sig)}`;
}

async function call(path: string, token: string, init: { method?: string; body?: unknown } = {}): Promise<Record<string, unknown>> {
	const res = await fetch(`https://api.github.com${path}`, {
		method: init.method ?? 'GET',
		headers: { accept: 'application/vnd.github+json', authorization: `Bearer ${token}`, 'user-agent': 'bonim', 'x-github-api-version': '2022-11-28' },
		body: init.body === undefined ? undefined : JSON.stringify(init.body),
		signal: AbortSignal.timeout(15_000)
	});
	if (!res.ok) throw new Error(`GitHub ${init.method ?? 'GET'} ${path}: ${res.status} ${(await res.text()).slice(0, 200)}`);
	return res.status === 204 ? {} : ((await res.json()) as Record<string, unknown>);
}

/** A token for the App on the organization, good for an hour. */
async function orgToken(): Promise<string> {
	const { org } = env();
	const jwt = appJwt();
	const install = await call(`/orgs/${org}/installation`, jwt);
	const made = await call(`/app/installations/${install.id}/access_tokens`, jwt, { method: 'POST' });
	return String(made.token);
}

/** A repository name from the cohort and crew: lowercase letters, digits and dashes. */
export const repoName = (cohort: string, crew: string) =>
	`${cohort}-${crew}`
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 90) || 'crew';

/**
 * Make the crew's repository from the template (public: owner, 2026-12-20) and invite each
 * member who connected GitHub. Returns "org/name" and who could not be invited.
 */
export async function makeCrewRepo(name: string, logins: string[]): Promise<{ repo: string; notInvited: string[] }> {
	const { org, template } = env();
	const token = await orgToken();
	const made = await call(`/repos/${template}/generate`, token, { method: 'POST', body: { owner: org, name, private: false, description: 'A Bonim crew' } });
	const repo = String(made.full_name);
	const notInvited: string[] = [];
	for (const login of logins) {
		try {
			await call(`/repos/${repo}/collaborators/${login}`, token, { method: 'PUT', body: { permission: 'push' } });
		} catch {
			notInvited.push(login);
		}
	}
	return { repo, notInvited };
}
