import { defineConfig } from 'vitest/config';

// Unit tests run without SvelteKit or Firebase. Emulator tests (rules, and the command
// runner) need the Firebase emulators: `npm run test:emulator`.
export default defineConfig({
	test: {
		projects: [
			{
				test: {
					name: 'unit',
					include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
					exclude: ['src/**/*.rules.test.ts', 'src/**/*.emulator.test.ts'],
					environment: 'node'
				}
			},
			{
				test: {
					name: 'emulator',
					include: ['src/**/*.rules.test.ts', 'src/**/*.emulator.test.ts'],
					environment: 'node',
					testTimeout: 20_000,
					hookTimeout: 30_000
				}
			}
		]
	}
});
