import type { Actor } from '#lib/domain/commands.ts';
import type { Locale, User } from '#lib/domain/types.ts';
import type { Stage } from './env.ts';

declare global {
	namespace App {
		interface Locals {
			stage: Stage;
			/** Who is asking, from the session cookie. Null for a visitor. */
			actor: Actor | null;
			/** Their user document, when signed in and set up. */
			user: User | null;
			locale: Locale;
		}
		interface Error {
			message: string;
		}
	}
}

export {};
