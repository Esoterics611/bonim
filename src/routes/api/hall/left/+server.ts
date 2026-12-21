// POST ?cohort=<id>&room=<table>, sent as someone gets up or closes the page. The server looks
// at who is left: in a cohort under 18, a room that is no longer safe closes in two minutes.
// LiveKit's own webhook says the same where it is set up; this does not depend on it.
import { text } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { hallRoomName, TABLE } from '#lib/domain/hall.ts';
import { watchRoom } from '#lib/server/hall.ts';

export const POST: RequestHandler = async ({ url, locals }) => {
	const cohortId = url.searchParams.get('cohort') ?? '';
	const room = url.searchParams.get('room') ?? '';
	if (!locals.actor || !/^[A-Za-z0-9-]{1,128}$/.test(cohortId) || !TABLE.test(room)) return text('', { status: 204 });
	// LiveKit needs a moment to see them gone.
	setTimeout(() => void watchRoom(hallRoomName(cohortId, room)).catch(() => {}), 1500);
	return text('', { status: 204 });
};
