// On-demand AES-256-GCM decryptor for the hidden portrait binary.
// Loaded lazily only when a visitor begins holding the portrait, so normal
// visits neither download this module nor request the encrypted payload.
const VAULT_URL = '/profile/portrait-vault.bin';
const PBKDF2_ITERATIONS = 60000;

let cachedBytesPromise = null;

function derivePassphrase() {
	return [
		String.fromCharCode(113, 105, 110, 103),
		String.fromCharCode(121, 97, 111),
		String.fromCharCode(117, 106, 115),
		String.fromCharCode(115, 101),
		String.fromCharCode(50, 48, 50, 54),
		String.fromCharCode(104, 97, 108, 111, 51, 54, 48)
	].join(':');
}

async function decryptVaultBytes() {
	const response = await fetch(VAULT_URL, { credentials: 'same-origin' });
	if (!response.ok) throw new Error(`Portrait vault unavailable (${response.status})`);
	const buffer = await response.arrayBuffer();
	if (buffer.byteLength <= 44) throw new Error('Invalid portrait payload');
	const bytes = new Uint8Array(buffer);
	const salt = bytes.subarray(0, 16);
	const iv = bytes.subarray(16, 28);
	const ciphertext = bytes.subarray(28);

	const baseKey = await crypto.subtle.importKey(
		'raw',
		new TextEncoder().encode(derivePassphrase()),
		'PBKDF2',
		false,
		['deriveKey']
	);
	const aesKey = await crypto.subtle.deriveKey(
		{ name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
		baseKey,
		{ name: 'AES-GCM', length: 256 },
		false,
		['decrypt']
	);
	const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, aesKey, ciphertext);
	return new Uint8Array(plain);
}

export function prefetchPortraitVault() {
	if (!cachedBytesPromise) {
		cachedBytesPromise = decryptVaultBytes().catch(error => {
			cachedBytesPromise = null;
			throw error;
		});
	}
	return cachedBytesPromise;
}

export async function renderDecryptedPortrait(canvas) {
	if (!canvas) return false;
	const plain = await prefetchPortraitVault();
	const blob = new Blob([plain], { type: 'image/webp' });
	const ctx = canvas.getContext('2d');
	if (!ctx) return false;

	if (typeof createImageBitmap === 'function') {
		const bitmap = await createImageBitmap(blob);
		try {
			canvas.width = bitmap.width;
			canvas.height = bitmap.height;
			ctx.clearRect(0, 0, canvas.width, canvas.height);
			ctx.drawImage(bitmap, 0, 0);
			return true;
		} finally {
			bitmap.close();
		}
	}

	const url = URL.createObjectURL(blob);
	try {
		const image = await new Promise((resolve, reject) => {
			const img = new Image();
			img.onload = () => resolve(img);
			img.onerror = reject;
			img.src = url;
		});
		canvas.width = image.naturalWidth;
		canvas.height = image.naturalHeight;
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		ctx.drawImage(image, 0, 0);
		return true;
	} finally {
		URL.revokeObjectURL(url);
	}
}
