import { redirect } from '@sveltejs/kit';

// The list of lessons moved to the courses (atlas/ONBOARDING.md). Old links and bookmarks still lead there.
export const load = () => redirect(308, '/courses');
