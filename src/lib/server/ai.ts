// Claude on the server, with the owner's key (ANTHROPIC_API_KEY), for the desk's course studio:
// one prompt and the source in, one text out. The key never reaches the browser, and the answer
// is only ever a draft: the checker reads it and the owner publishes it (courses/PROMPTS.md).

import Anthropic from '@anthropic-ai/sdk';

export const AI_MODEL = 'claude-opus-5-6';
export const MAX_FILE = 16 * 1024 * 1024;

export type AiFailure = 'noKey' | 'badKey' | 'busy' | 'refused' | 'tooLong' | 'tooBig' | 'badFile' | 'unreachable' | 'failed';
export interface Material {
	text?: string;
	pdf?: Buffer;
	name?: string;
}

export const aiReady = (): boolean => Boolean(process.env.ANTHROPIC_API_KEY);
let client: Anthropic | null = null;

/** An answer wrapped whole in a code fence, unwrapped. */
export function unfence(text: string): string {
	const m = /^\s*```[a-z]*\n([\s\S]*?)\n```\s*$/.exec(text);
	return (m ? m[1] : text).trim() + '\n';
}

/** The source the owner gave in a form: pasted text, a PDF, or a text file. */
export async function materialOf(form: FormData): Promise<Material | AiFailure> {
	const text = String(form.get('material') ?? '').trim();
	const file = form.get('file');
	if (!(file instanceof File) || !file.size) return text ? { text } : {};
	if (file.size > MAX_FILE) return 'tooBig';
	const bytes = Buffer.from(await file.arrayBuffer());
	if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) return { pdf: bytes, name: file.name, ...(text ? { text } : {}) };
	if (file.type.startsWith('text/') || /\.(md|txt|ya?ml)$/i.test(file.name)) return { text: [text, bytes.toString('utf8')].filter(Boolean).join('\n\n'), name: file.name };
	return 'badFile';
}

export async function ask(prompt: string, material: Material = {}): Promise<{ text: string } | { failure: AiFailure }> {
	if (!aiReady()) return { failure: 'noKey' };
	client ??= new Anthropic();
	const content: Anthropic.Beta.BetaContentBlockParam[] = [];
	const title = material.name ?? 'source';
	if (material.pdf) content.push({ type: 'document', title, source: { type: 'base64', media_type: 'application/pdf', data: material.pdf.toString('base64') } });
	if (material.text) content.push({ type: 'document', title, source: { type: 'text', media_type: 'text/plain', data: material.text } });
	content.push({ type: 'text', text: prompt });
	try {
		// Streamed so a long lesson never meets a request timeout; one final message comes back.
		const message = await client.beta.messages
			.stream({
				model: AI_MODEL,
				max_tokens: 64000,
				thinking: { type: 'adaptive' },
				output_config: { effort: 'high' },
				// If a safety check declines, the API answers with another model in the same call.
				betas: ['server-side-fallback-2026-07-01'],
				fallbacks: 'default',
				messages: [{ role: 'user', content }]
			})
			.finalMessage();
		if (message.stop_reason === 'refusal') return { failure: 'refused' };
		if (message.stop_reason === 'max_tokens') return { failure: 'tooLong' };
		const text = message.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('');
		return text.trim() ? { text: unfence(text) } : { failure: 'failed' };
	} catch (e) {
		if (e instanceof Anthropic.APIConnectionError) return { failure: 'unreachable' };
		if (e instanceof Anthropic.APIError) {
			const status = e.status ?? 0;
			console.error('ai: the API answered', status);
			if (status === 401 || status === 403) return { failure: 'badKey' };
			if (status === 413) return { failure: 'tooBig' };
			if (status === 429 || status >= 500) return { failure: 'busy' };
			return { failure: 'failed' };
		}
		throw e;
	}
}
