// A workshop's buttons: send the command, say what went wrong, and show the page as it is now.
import { invalidateAll } from '$app/navigation';
import { t } from '#lib/app/i18n.ts';
import { send } from '#lib/app/send.ts';
import { toast } from '#lib/app/toast.svelte.ts';
import type { Command } from '#lib/domain/commands.ts';

export async function act(command: Command): Promise<boolean> {
	const sent = await send(command, t('app.offline'));
	if (!sent.ok) {
		if ('message' in sent) toast(sent.message, 'refused');
		return false;
	}
	await invalidateAll();
	return true;
}
