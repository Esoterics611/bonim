// What a browser needs to sign in with Firebase. None of it is secret.
export interface WebConfig {
	apiKey: string;
	authDomain: string;
	projectId: string;
	appId?: string;
	/** The Auth emulator's address, on the laptop stage only. */
	emulator?: string;
	/** The Firestore emulator's host:port, on the laptop stage only. */
	firestoreEmulator?: string;
	/** The public demo: the database is reached through the app's own address. */
	firestoreHost?: { host: string; ssl: boolean };
}
