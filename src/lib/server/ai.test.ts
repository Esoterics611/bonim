import { describe, expect, it } from 'vitest';
import { materialOf, unfence } from './ai.ts';

describe('the course studio', () => {
	it('unwraps an answer fenced whole, and leaves the rest', () => {
		expect(unfence('```yaml\nid: a\ntitle: b\n```')).toBe('id: a\ntitle: b\n');
		expect(unfence('---\nid: x\n---\n\n```python\nprint(1)\n```\n')).toBe('---\nid: x\n---\n\n```python\nprint(1)\n```\n');
	});

	it('takes pasted text, a PDF or a text file, and nothing else', async () => {
		const form = (file?: File, material = '') => {
			const f = new FormData();
			f.set('material', material);
			if (file) f.set('file', file);
			return f;
		};
		expect(await materialOf(form(undefined, ' שער א '))).toEqual({ text: 'שער א' });
		expect(await materialOf(form())).toEqual({});
		expect(await materialOf(form(new File(['%PDF-1.4'], 'ch1.pdf', { type: 'application/pdf' })))).toMatchObject({ name: 'ch1.pdf' });
		expect(await materialOf(form(new File(['פרק'], 'ch1.md', { type: '' }), 'הערה'))).toEqual({ text: 'הערה\n\nפרק', name: 'ch1.md' });
		expect(await materialOf(form(new File(['x'], 'pic.png', { type: 'image/png' })))).toBe('badFile');
	});
});
