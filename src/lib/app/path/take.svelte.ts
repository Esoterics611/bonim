// One take of an explanation: the recorder of phase 8, with a level for the drawing. A take stays
// in this browser until it is sent; starting again drops it.
export class Take {
	on = $state(false);
	seconds = $state(0);
	levels = $state<number[]>([]);
	blob = $state<Blob | null>(null);
	url = $state('');
	#recorder: MediaRecorder | null = null;
	#end = () => {};
	#limit: number;
	/** Each start gets a number, so an older take that ends late is not kept. */
	#n = 0;
	constructor(limit: number) {
		this.#limit = limit;
	}

	async start(): Promise<boolean> {
		this.drop();
		const n = this.#n;
		let stream: MediaStream;
		try {
			stream = await navigator.mediaDevices.getUserMedia({ audio: true });
		} catch {
			return false;
		}
		if (n !== this.#n) {
			stream.getTracks().forEach((x) => x.stop());
			return true;
		}
		// Safari records audio/mp4.
		const type = ['audio/webm', 'audio/mp4', 'audio/ogg'].find((x) => MediaRecorder.isTypeSupported(x)) ?? '';
		const recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
		const parts: Blob[] = [];
		const sound = new AudioContext();
		const ear = sound.createAnalyser();
		sound.createMediaStreamSource(stream).connect(ear);
		const wave = new Uint8Array(ear.fftSize);
		const began = performance.now();
		const tick = setInterval(() => {
			this.seconds = Math.min(this.#limit, (performance.now() - began) / 1000);
			ear.getByteTimeDomainData(wave);
			const loud = Math.min(1, (Math.max(...wave) - 128) / 60);
			// 54 bars over the whole time.
			if (this.levels.length < Math.ceil((this.seconds / this.#limit) * 54)) this.levels.push(Math.max(0, loud));
			if (this.seconds >= this.#limit) this.stop();
		}, 100);
		this.#end = () => {
			clearInterval(tick);
			stream.getTracks().forEach((x) => x.stop());
			void sound.close();
			this.#end = () => {};
		};
		recorder.ondataavailable = (e) => e.data.size && parts.push(e.data);
		recorder.onstop = () => {
			if (n !== this.#n) return;
			this.on = false;
			this.blob = new Blob(parts, { type: (recorder.mimeType || type || 'audio/webm').split(';')[0] });
			this.url = URL.createObjectURL(this.blob);
		};
		this.#recorder = recorder;
		recorder.start();
		this.on = true;
		return true;
	}
	stop() {
		if (this.#recorder?.state === 'recording') this.#recorder.stop();
		this.#end();
	}
	drop() {
		this.#n++;
		this.stop();
		if (this.url) URL.revokeObjectURL(this.url);
		this.on = false;
		this.seconds = 0;
		this.levels = [];
		this.blob = null;
		this.url = '';
	}
}
