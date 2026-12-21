// Screens, at 390 px and 1440 px, in Hebrew and English (CLAUDE.md, Testing).
// `npm run e2e` starts the emulators, builds the app, and runs it as production would.

import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
const computer = { viewport: { width: 1440, height: 900 } };

export default defineConfig({
	testDir: 'e2e',
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
	use: {
		baseURL: `http://localhost:${PORT}`,
		...devices['Desktop Chrome'],
		trace: 'off'
	},
	projects: [
		{ name: 'phone-en', use: { ...phone, locale: 'en-US' } },
		{ name: 'phone-he', use: { ...phone, locale: 'he-IL' } },
		{ name: 'computer-en', use: { ...computer, locale: 'en-US' } },
		{ name: 'computer-he', use: { ...computer, locale: 'he-IL' } }
	],
	webServer: {
		command: 'npm run build && node build',
		url: `http://127.0.0.1:${PORT}/today`,
		reuseExistingServer: !process.env.CI,
		timeout: 180_000,
		// Only this machine may reach it: the laptop stage signs anyone in.
		env: { HOST: '127.0.0.1', PORT: String(PORT), ORIGIN: `http://localhost:${PORT}`, BODY_SIZE_LIMIT: '17M' }
	}
});
