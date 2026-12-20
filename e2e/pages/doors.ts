// Page objects for phase 2: the guide desk, sign-in, joining. Selectors live only here.
import { createHash } from 'node:crypto';
import type { Browser, Locator, Page, TestInfo } from '@playwright/test';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const PROJECT = 'demo-bonim';

/** A new person for this test, in this project: a name and an address nobody else uses. */
export function newPerson(info: TestInfo, label: string) {
	const tag = `${label}-${info.project.name}-${Date.now().toString(36)}`;
	return { name: `Person ${tag}`, email: `${tag}@example.test` };
}

/** A second device, the way this project's browser is set up. */
export async function anotherDevice(browser: Browser, info: TestInfo): Promise<Page> {
	const { viewport, locale, hasTouch, isMobile } = info.project.use;
	const context = await browser.newContext({ viewport, locale, hasTouch, isMobile });
	return context.newPage();
}

export const hashOf = (code: string) => createHash('sha256').update(code).digest('hex');
export const codeOf = (link: string) => new URL(link).pathname.split('/').pop()!;

/** The emulators, read directly: what is in the database, and the sign-in emails Firebase "sent". */
export const emulator = {
	admin() {
		const app = getApps()[0] ?? initializeApp({ projectId: PROJECT });
		return { auth: getAuth(app), db: getFirestore(app) };
	},

	/** The link from the newest sign-in email to this address, as the person would open it. */
	async emailLink(email: string): Promise<string> {
		const host = process.env.FIREBASE_AUTH_EMULATOR_HOST;
		const answer = await fetch(`http://${host}/emulator/v1/projects/${PROJECT}/oobCodes`);
		const { oobCodes } = (await answer.json()) as { oobCodes: { email: string; oobCode: string; oobLink: string }[] };
		const sent = oobCodes.filter((c) => c.email === email).pop();
		if (!sent) throw new Error(`No sign-in email to ${email}`);
		const link = new URL(new URL(sent.oobLink).searchParams.get('continueUrl')!);
		link.searchParams.set('mode', 'signIn');
		link.searchParams.set('oobCode', sent.oobCode);
		link.searchParams.set('apiKey', 'demo-key');
		return link.href;
	},

	/** Whether anything about this address is kept: an account, or a user document. */
	async traceOf(email: string): Promise<string[]> {
		const { auth, db } = this.admin();
		const found: string[] = [];
		if (await auth.getUserByEmail(email).catch(() => null)) found.push('account');
		if (!(await db.collection('users').where('email', '==', email).get()).empty) found.push('user document');
		return found;
	}
};

export class DeskPage {
	constructor(readonly page: Page) {}

	async goto() {
		await this.page.goto('/desk');
	}

	async makeInvite(options: { many?: boolean } = {}): Promise<string> {
		const form = this.page.locator('form[action="?/invite"]');
		if (options.many) await form.locator('input[name="many"]').check();
		await form.locator('button[type="submit"]').click();
		const link = this.page.locator('.desk .link input');
		await link.waitFor();
		return link.inputValue();
	}

	invite(link: string): Locator {
		return this.page.locator(`.invites li[data-invite="${hashOf(codeOf(link))}"]`);
	}

	async revoke(link: string) {
		await this.invite(link).locator('form[action="?/revoke"] button').click();
		await this.page.locator(`.invites li[data-invite="${hashOf(codeOf(link))}"][data-state="invite.revoked"]`).waitFor();
	}

	person(name: string): Locator {
		return this.page.locator('.people li', { hasText: name });
	}

	async remove(name: string) {
		const row = this.person(name);
		await row.locator('details.remove summary').click();
		await row.locator('form[action="?/remove"] button').click();
		await row.waitFor({ state: 'detached' });
	}
}

export class JoinPage {
	readonly problem: Locator;

	constructor(readonly page: Page) {
		this.problem = page.locator('.join[data-step="problem"] [role="alert"]');
	}

	step(name: 'signIn' | 'about' | 'rules' | 'github'): Locator {
		return this.page.locator(`.join[data-step="${name}"]`);
	}

	async signInByEmail(email: string) {
		await this.step('signIn').locator('a').click();
		await new SignInPage(this.page).sendLink(email);
	}

	async about(name: string) {
		const step = this.step('about');
		await step.locator('input[name="name"]').fill(name);
		await step.locator('button[type="submit"]').click();
	}

	async rules(answers: { adult: boolean; voice: boolean }) {
		const step = this.step('rules');
		await step.locator('input[name="agree"]').check();
		await step.locator(`input[name="adult"][value="${answers.adult ? 'yes' : 'no'}"]`).check();
		await step.locator(`input[name="voice"][value="${answers.voice ? 'yes' : 'no'}"]`).check();
		await step.locator('button[type="submit"]').click();
	}

	async later() {
		await this.step('github').locator('a[href="/today"]').click();
		await this.page.waitForURL('**/today');
	}
}

export class SignInPage {
	readonly sent: Locator;
	readonly askEmail: Locator;

	constructor(readonly page: Page) {
		this.sent = page.locator('.sign-in [role="status"]');
		this.askEmail = page.locator('.finish input[type="email"]');
	}

	async sendLink(email: string) {
		const form = this.page.locator('.sign-in form');
		await form.locator('input[type="email"]').fill(email);
		await form.locator('button[type="submit"]').click();
		await this.sent.waitFor();
	}

	/** On a device that did not ask for the link, the page asks which address. */
	async giveEmail(email: string) {
		await this.askEmail.fill(email);
		await this.page.locator('.finish form button[type="submit"]').click();
	}
}

export class NotYetPage {
	readonly body: Locator;
	constructor(readonly page: Page) {
		this.body = page.locator('.not-yet');
	}
}

/** On Me, a visitor is offered sign-in. */
export const signInOffer = (page: Page) => page.locator('main a[href="/sign-in?next=/me"]');
