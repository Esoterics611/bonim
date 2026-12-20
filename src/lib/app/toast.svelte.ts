// Short messages that say what happened. Only shown in the browser, after something the person did.

export interface Toast {
	id: number;
	text: string;
	tone: 'done' | 'refused';
}

let next = 0;
export const toasts: Toast[] = $state([]);

export function toast(text: string, tone: Toast['tone'] = 'done', ms = 5000): void {
	const id = ++next;
	toasts.push({ id, text, tone });
	setTimeout(() => dismiss(id), ms);
}

export function dismiss(id: number): void {
	const i = toasts.findIndex((t) => t.id === id);
	if (i >= 0) toasts.splice(i, 1);
}
