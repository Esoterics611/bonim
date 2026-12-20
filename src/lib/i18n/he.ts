// עברית. Same keys as en.ts. Written in Hebrew, not translated word for word,
// in wording that speaks to everyone. The owner reads every string before cohort 1.

import type { Key } from './en.ts';

export const he: Record<Key, string> = {
	// The shell
	'app.skip': 'דילוג לתוכן הדף',
	'app.offline': 'אין חיבור. דפים שכבר נפתחו עדיין עובדים.',
	'app.close': 'סגירה',
	'nav.label': 'מקומות',
	'nav.today': 'היום',
	'nav.learn': 'לומדים',
	// Build and Hall: interim words until the owner chooses (DECISIONS.md, open 6).
	'nav.build': 'בנייה',
	'nav.hall': 'אולם',
	'nav.me': 'אני',

	// Today
	'today.eyebrow': 'היום',
	'today.title': 'עוד לא תוכנן כלום',
	'today.empty': 'כשהמחזור יתחיל, כאן יופיעו המפגש החי הבא והצעד הבא שלך.',

	// Learn
	'learn.eyebrow': 'קורסים ושיעורים',
	'learn.title': 'עוד אין שיעורים פתוחים',
	'learn.empty': 'כשהמחזור יתחיל, כל שיעור ייפתח כאן כדף שאפשר לקרוא גם בחיבור איטי.',

	// Build
	'build.eyebrow': 'הצוות שלך',
	'build.title': 'עוד אין צוות',
	'build.empty': 'כשהצוותים ייווצרו, הכרטיסים של הצוות יהיו כאן, מהרעיון הראשון ועד שעלו לאוויר.',

	// Hall
	'hall.eyebrow': 'בין המפגשים החיים',
	'hall.title': 'האולם',
	'hall.empty':
		'האולם נפתח כשהמחזור מתחיל. כאן נפגשים ליד שולחן, עם השותף או השותפה, או עם כל הצוות.',

	// Me
	'me.eyebrow': 'הרשומה שלך',
	'me.visitor': 'לא מחוברים',
	'me.visitorHint': 'הכניסה תגיע בגרסה הבאה. בשלב המחשב הנייד אפשר להשתמש בסרגל ההדגמה.',
	'me.empty': 'הרשומה שלך מתחילה בכרטיס הראשון שיעלה לאוויר.',
	'me.language': 'שפה',
	'me.languageHint': 'שפת האפליקציה. שיעור עובר אליה כשהוא כתוב בשתי השפות.',
	'me.languageSaved': 'האפליקציה עכשיו בעברית.',
	'me.languageChange': 'החלפת שפה',

	// Names of the languages, each in itself
	'lang.en': 'English',
	'lang.he': 'עברית',

	// Roles
	'role.owner': 'בעלים',
	'role.guide': 'מנחה',
	'role.member': 'חבר או חברה',

	// The demo bar, laptop stage only
	'demo.badge': 'הדגמה',
	'demo.label': 'אנשי הדגמה. רק בשלב המחשב הנייד.',
	'demo.who': 'מחוברים בתור',
	'demo.nobody': 'אף אחד',
	'demo.switch': 'החלפה',
	'demo.crew': 'צוות {name}',

	// The four states
	'state.loading': 'טוען',
	'state.working': 'שומר',
	'state.failed': 'זה לא נטען. כדאי לבדוק את החיבור ולנסות שוב.',
	'state.retry': 'לנסות שוב',

	// Errors
	'error.notFound': 'אין דף בכתובת הזאת.',
	'error.generic': 'משהו נכשל אצלנו. אפשר לנסות שוב בעוד דקה.',
	'error.busy': 'יותר מדי שינויים באותו רגע. אפשר לנסות שוב.',
	'error.backToToday': 'מעבר להיום',

	// Refusals from commands
	'refused.signIn': 'צריך להיכנס קודם.',
	'refused.badInput': 'הבקשה לא הובנה. כדאי לטעון את הדף מחדש ולנסות שוב.',
	'refused.notOwner': 'רק הבעלים יכולים לעשות את זה.',
	'refused.noUser': 'החשבון עוד לא מוכן. צריך לצאת ולהיכנס שוב.',
	'refused.badName': 'צריך שם באורך 1 עד {max} תווים.',
	'refused.unknownCourse': 'אין קורס בשם {id}.',
	'refused.badDate': 'צריך תאריך בצורה שנה-חודש-יום, למשל 2027-02-07.',
	'refused.badTimeZone': 'אזור הזמן הזה לא מוכר. צריך שם כמו Asia/Jerusalem.',
	'refused.badCardPrefix': 'צריך 2 עד 5 אותיות גדולות באנגלית, כמו BON.',
	'refused.notGuide': 'רק מי שמנחה את המחזור הזה יכול לעשות את זה.',
	'refused.noCohort': 'המחזור הזה כבר לא קיים.',
	'refused.badDays': 'צריך לבחור בין 1 ל-{max} ימים.',
	'refused.badEmail': 'זו לא נראית כתובת מייל.',
	'refused.noMember': 'האדם הזה לא נמצא במחזור.',
	'refused.notSelf': 'אי אפשר לעשות את זה לעצמך.',
	'refused.tooManyCrews': 'במחזור יש לכל היותר {max} צוותים.',
	'refused.crewExists': 'כבר יש צוות בשם הזה.',
	'refused.noCrew': 'הצוות הזה כבר לא קיים.',
	'invite.unknown': 'הקישור הזה לא מוביל לשום מקום. כדאי לבדוק שהועתק במלואו, או לבקש קישור חדש.',
	'invite.revoked': 'מי שיצר את הקישור ביטל אותו. אפשר לבקש קישור חדש.',
	'invite.expired': 'תוקף הקישור הסתיים. אפשר לבקש קישור חדש ממי שמנחה.',
	'invite.used': 'מישהו כבר הצטרף עם הקישור הזה. כל קישור הוא לאדם אחד, אז צריך לבקש קישור משלך.',
	'invite.otherEmail': 'הקישור הזה מיועד לכתובת מייל אחרת. צריך להיכנס עם הכתובת שאליה נשלח, או לפנות למי שמנחה.',
	'join.notYet': 'ההצטרפות מתחת לגיל 18 עוד לא פתוחה.',
	'join.mustAgree': 'כדי להצטרף צריך להסכים לכללי הרשת.',
	'join.removed': 'כבר אין לך מקום במחזור הזה. אם זו טעות, כדאי לדבר עם מי שמנחה.',
	'apply.tooMany': 'הטופס נשלח כבר כמה פעמים היום. אפשר לנסות שוב מחר.',
	'apply.badContact': 'צריך כתובת מייל או מספר טלפון שאפשר לחזור אליו.',
	'apply.badLink': 'צריך קישור מלא שמתחיל ב-https://',
	'apply.tooLong': 'עד {max} מילים.',
	'apply.needWork': 'צריך להוסיף קישור למשהו שבנית, או כמה מילים על מה שבא לך לבנות.',
	'apply.unknown': 'הבקשה הזו כבר לא קיימת.',
	'apply.decided': 'כבר ענו על הבקשה הזו.',

	// Parts
	'parts.eyebrow': 'רק בשלב המחשב הנייד',
	'parts.title': 'רכיבים',
	'parts.buttons': 'כפתורים',
	'parts.inputs': 'שדות',
	'parts.avatars': 'תמונות פרופיל',
	'parts.chips': 'תגיות',
	'parts.sheet': 'גיליון',
	'parts.toast': 'הודעה קופצת',
	'parts.states': 'ארבעת המצבים',
	'parts.stateEmpty': 'ריק',
	'parts.stateLoading': 'טוען',
	'parts.stateWorking': 'עובד',
	'parts.stateFailed': 'נכשל',
	'parts.openSheet': 'פתיחת הגיליון',
	'parts.showToast': 'הצגת הודעה',
	'parts.showErrorToast': 'הצגת סירוב',
	'parts.toastDone': 'הכרטיס BON-14 עבר להסבר.',
	'parts.toastRefused': 'הדחיפה נדחתה. קודם למשוך, ואז לדחוף שוב.',
	'parts.sheetBody':
		'גיליון נפתח מלמטה בטלפון ומהצד במחשב. הוא אף פעם לא מסתיר את הפסקה שהוא עוסק בה.',
	'parts.inputLabel': 'שם המחזור',
	'parts.inputHint': 'עד 80 תווים.',
	'parts.disabled': 'עוד לא פתוח',

	// Sample words
	'sample.joinLive': 'הצטרפות לשידור',
	'sample.ask': 'שאלה על הפסקה הזאת',
	'sample.sitWith': 'לשבת עם {name}',
	'sample.cancel': 'ביטול',

	// Chips
	'chip.live': 'בשידור',
	'chip.recording': 'מקליטים',
	'chip.guide': 'מנחה',
	'chip.partner': 'שותפות',
	'chip.shipped': 'עלה לאוויר',
	'chip.away': 'בהפסקה'
};
