// The network rules everyone agrees to when joining. The owner writes them, here,
// in both languages. Keep each rule one short sentence.
import type { Locale } from '#lib/domain/types.ts';

export const NETWORK_RULES: Record<Locale, string[]> = {
	en: [
		'Build your own work, and say where you had help.',
		'Be kind about people and honest about work.',
		'What is said in a crew stays in the crew, unless everyone agrees.',
		'Live sessions may be recorded for the cohort. You choose whether your voice is.',
		'A guide may remove anyone who puts others at risk.'
	],
	he: [
		'בונים עבודה משלנו, ואומרים איפה קיבלנו עזרה.',
		'עדינות כלפי אנשים, כנות לגבי עבודה.',
		'מה שנאמר בצוות נשאר בצוות, אלא אם כולם מסכימים.',
		'מפגשים חיים עשויים להיות מוקלטים בשביל המחזור. הבחירה אם הקול שלך יוקלט היא שלך.',
		'מי שמנחה רשאי להוציא כל מי שמסכן אחרים.'
	]
};
