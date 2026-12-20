// The GitHub login of a person, read from GitHub by the numeric id Firebase keeps.
// Never taken from the browser, which could send any name.

import type { Auth } from 'firebase-admin/auth';

export async function githubLoginOf(auth: Auth, uid: string): Promise<string | undefined> {
	const github = (await auth.getUser(uid)).providerData.find((p) => p.providerId === 'github.com');
	if (!github || !/^\d{1,20}$/.test(github.uid)) return undefined;
	try {
		const answer = await fetch(`https://api.github.com/user/${github.uid}`, {
			headers: { accept: 'application/vnd.github+json', 'user-agent': 'bonim' },
			signal: AbortSignal.timeout(5000)
		});
		if (!answer.ok) return undefined;
		const login = ((await answer.json()) as { login?: unknown }).login;
		return typeof login === 'string' && /^[A-Za-z0-9-]{1,39}$/.test(login) ? login : undefined;
	} catch {
		return undefined;
	}
}
