// English. Every key here must also be in he.ts (src/lib/i18n/i18n.test.ts).
// Placeholders are {name}. Sentence case, no exclamation marks.

export const en = {
	// The shell
	'app.skip': 'Skip to the page',
	'app.offline': 'You are offline. Pages you opened before still work.',
	'app.close': 'Close',
	'nav.label': 'Places',
	'nav.today': 'Today',
	'nav.learn': 'Learn',
	'nav.build': 'Build',
	'nav.hall': 'Hall',
	'nav.me': 'Me',

	// Today
	'today.eyebrow': 'Today',
	'today.title': 'Nothing is planned yet',
	'today.empty':
		'When your cohort starts, this place shows the next live session and the one thing to do next.',

	// Learn
	'learn.eyebrow': 'Courses and lessons',
	'learn.title': 'No lessons are open yet',
	'learn.empty':
		'When your cohort starts, each lesson opens here as a page you can read on a slow connection.',

	// Build
	'build.eyebrow': 'Your crew',
	'build.title': 'There is no crew yet',
	'build.empty':
		'Once crews are formed, your crew’s cards are here, from the first idea to shipped.',

	// Hall
	'hall.eyebrow': 'Between live sessions',
	'hall.title': 'The hall',
	'hall.empty':
		'The hall opens when your cohort starts. Members meet here at a table, with a partner, or with the whole crew.',

	// Me
	'me.eyebrow': 'Your record',
	'me.visitor': 'Not signed in',
	'me.visitorHint': 'Signing in comes in a later version. On the laptop stage, use the demo bar.',
	'me.empty': 'Your record starts with your first shipped card.',
	'me.language': 'Language',
	'me.languageHint': 'The language of the app. A lesson follows it when it is written in both.',
	'me.languageSaved': 'The app is now in English.',
	'me.languageChange': 'Change language',

	// Names of the languages, each in itself
	'lang.en': 'English',
	'lang.he': 'עברית',

	// Roles
	'role.owner': 'Owner',
	'role.guide': 'Guide',
	'role.member': 'Member',

	// The demo bar, laptop stage only
	'demo.badge': 'Demo',
	'demo.label': 'Demo people. Laptop stage only.',
	'demo.who': 'Signed in as',
	'demo.nobody': 'Nobody',
	'demo.switch': 'Switch',
	'demo.crew': 'Crew {name}',

	// The four states
	'state.loading': 'Loading',
	'state.working': 'Saving',
	'state.failed': 'This did not load. Check your connection, then try again.',
	'state.retry': 'Try again',

	// Errors
	'error.notFound': 'There is no page at this address.',
	'error.generic': 'Something failed on our side. Try again in a minute.',
	'error.busy': 'Too many changes at the same moment. Try again.',
	'error.backToToday': 'Go to Today',

	// Refusals from commands. Keys match `new Refused('…')` in src/lib/domain.
	'refused.signIn': 'Sign in first.',
	'refused.badInput': 'The request was not understood. Reload the page and try again.',
	'refused.notOwner': 'Only the owner can do this.',
	'refused.noUser': 'Your account is not set up yet. Sign out, then sign in again.',
	'refused.badName': 'Write a name of 1 to {max} characters.',
	'refused.unknownCourse': 'There is no course called {id}.',
	'refused.badDate': 'Write the date as year-month-day, for example 2027-02-07.',
	'refused.badTimeZone': 'That time zone is not known. Use a name like Asia/Jerusalem.',
	'refused.badCardPrefix': 'Use 2 to 5 capital letters, like BON.',
	'refused.notGuide': 'Only a guide of this cohort can do this.',
	'refused.noCohort': 'That cohort is not there any more.',
	'refused.badDays': 'Choose 1 to {max} days.',
	'refused.badEmail': 'That does not look like an email address.',
	'refused.noMember': 'That person is not in this cohort.',
	'refused.notSelf': 'You cannot do this to yourself.',
	'refused.tooManyCrews': 'A cohort has at most {max} crews.',
	'refused.crewExists': 'There is already a crew with that name.',
	'refused.noCrew': 'That crew is not there any more.',
	'invite.unknown': 'This link does not lead anywhere. Check that it was copied whole, or ask for a new one.',
	'invite.revoked': 'This link was taken back by the guide who made it. Ask them for a new one.',
	'invite.expired': 'This link has ended. Ask the guide for a new one.',
	'invite.used': 'Someone has already joined with this link. Each one is for one person: ask the guide for your own.',
	'invite.otherEmail': 'This link is for a different email address. Sign in with the address it was sent to, or ask the guide.',
	'join.notYet': 'Joining under 18 is not open yet.',
	'join.mustAgree': 'To join, agree to the network rules.',
	'join.removed': 'You are no longer in this cohort. If that is a mistake, talk to the guide.',
	'apply.tooMany': 'This has been sent a few times today. Try again tomorrow.',
	'apply.badContact': 'Write an email address or a phone number we can reach you on.',
	'apply.badLink': 'Write a full link starting with https://',
	'apply.tooLong': 'Keep it to {max} words.',
	'apply.needWork': 'Add a link to something you made, or a few words about what you want to build.',
	'apply.unknown': 'That application is not there any more.',
	'apply.decided': 'That application has already been answered.',

	// Parts, shown on /dev/parts on the laptop stage
	'parts.eyebrow': 'Laptop stage only',
	'parts.title': 'Parts',
	'parts.buttons': 'Buttons',
	'parts.inputs': 'Inputs',
	'parts.avatars': 'Avatars',
	'parts.chips': 'Chips',
	'parts.sheet': 'Sheet',
	'parts.toast': 'Toast',
	'parts.states': 'The four states',
	'parts.stateEmpty': 'Empty',
	'parts.stateLoading': 'Loading',
	'parts.stateWorking': 'Working',
	'parts.stateFailed': 'Failed',
	'parts.openSheet': 'Open the sheet',
	'parts.showToast': 'Show a message',
	'parts.showErrorToast': 'Show a refusal',
	'parts.toastDone': 'Card BON-14 moved to Explain.',
	'parts.toastRefused': 'Push refused. Pull first, then push again.',
	'parts.sheetBody':
		'A sheet opens from the bottom on a phone and from the side on a computer. It never hides the paragraph it is about.',
	'parts.inputLabel': 'Name of the cohort',
	'parts.inputHint': 'Up to 80 characters.',
	'parts.disabled': 'Not open yet',

	// Sample words used to show the parts
	'sample.joinLive': 'Join live',
	'sample.ask': 'Ask about this paragraph',
	'sample.sitWith': 'Sit down with {name}',
	'sample.cancel': 'Cancel',

	// Chips. Colour is never the only signal: the word is always there.
	'chip.live': 'Live',
	'chip.recording': 'Recording',
	'chip.guide': 'Guide',
	'chip.partner': 'Partner',
	'chip.shipped': 'Shipped',
	'chip.away': 'Away'
} as const;

export type Key = keyof typeof en;
