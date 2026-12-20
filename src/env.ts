// Settings the server reads when it starts. None of them is a secret.
// `npm run dev` and `npm run e2e` set them for the laptop stage (scripts/laptop.mjs).
// The server checks them when it starts (src/hooks.server.ts), not when it is built.

import { defineEnvVars } from '@sveltejs/kit/env';

const STAGES = ['laptop', 'staging', 'production'] as const;
export type Stage = (typeof STAGES)[number];

export const variables = defineEnvVars({
	STAGE: {
		description: 'laptop, staging or production. Only laptop shows the demo bar and the dev pages.',
		// Missing is allowed so `vite build` needs no settings; the server refuses to start without it.
		schema: (value) => {
			if (value === undefined || value === '') return undefined;
			if (!STAGES.includes(value as Stage)) {
				throw new Error(`STAGE must be one of ${STAGES.join(', ')}. Got "${value}".`);
			}
			return value as Stage;
		}
	},
	FIREBASE_PROJECT_ID: {
		description: 'The Firebase project. demo-bonim on the laptop stage.',
		schema: (value) => value || undefined
	},
	FIREBASE_AUTH_EMULATOR_HOST: {
		description: 'Set by the Firebase emulators. Laptop stage only.',
		schema: (value) => value || undefined
	}
});
