// What an evening's page is told, besides the session itself.
export interface Someone {
	uid: string;
	name: string;
	/** Their seat, for their colour. -1: not seated (a guide). */
	i: number;
}
export interface Evening {
	n: number;
	of: number;
	people: Someone[];
	guide: Someone;
	parts: { id: string; title: string; holder: Someone | null; told: boolean }[];
	/** Who has this page open now. */
	here: string[];
	table: { key: string; title: string; owner: Someone; until: string; pick: number | null; html: string; pr: string; notes: { id: string; kind: 'works' | 'question' | 'idea'; text: string; name: string; i: number }[] } | null;
	/** For the guide: drafts that can go on the table. */
	works: { key: string; title: string; name: string }[];
}
