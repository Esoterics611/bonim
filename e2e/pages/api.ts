// Commands sent the way the app sends them: JSON to /api/command, with the browser's cookie.
import type { APIRequestContext } from '@playwright/test';

export function sendCommand(
	request: APIRequestContext,
	requestId: string,
	command: object,
	contentType = 'application/json',
	headers: Record<string, string> = {}
) {
	return request.post('/api/command', {
		headers: { ...headers, 'content-type': contentType },
		data: contentType === 'application/json' ? { requestId, command } : JSON.stringify({ requestId, command })
	});
}
