export type StagedKind = "image" | "video" | "audio" | "file";

export interface StagedFile {
	id: string;
	file: File;
	kind: StagedKind;
	previewUrl: string | null;
	progress?: number;
	uploading?: boolean;
}

/**
 * XEP-0454 media encryption metadata.
 *
 * `url` on the attachment points at the encrypted HTTPS object. The AES key
 * and IV travel only in the OMEMO-encrypted message body, never in the URL
 * that the file host or network can see.
 */
export interface AttachmentEncryption {
	scheme: "aesgcm";
	/** 24 lowercase hex characters (12 bytes). */
	iv: string;
	/** 64 lowercase hex characters (32 bytes). */
	key: string;
	/** Full `aesgcm://` URL recovered from the encrypted message body. */
	sourceUrl: string;
}

export interface MessageAttachment {
	id: string;
	url: string;
	name: string;
	kind: StagedKind;
	mimeType?: string;
	size?: number;
	encryption?: AttachmentEncryption;
}

/** Raw output of a media cipher. Implementations may be WebCrypto or native. */
export interface EncryptedMediaPayload {
	bytes: ArrayBuffer;
	keyHex: string;
	ivHex: string;
}

/**
 * Platform boundary for media encryption.
 *
 * The browser build uses WebCrypto. A future Tauri build can provide the same
 * interface through a Rust command so plaintext file bytes never enter the
 * webview.
 */
export interface MediaCipher {
	encrypt(data: ArrayBuffer): Promise<EncryptedMediaPayload>;
	decrypt(
		data: ArrayBuffer,
		keyHex: string,
		ivHex: string,
	): Promise<ArrayBuffer>;
}

export interface EncryptedAttachmentUpload {
	attachment: MessageAttachment;
	/** AES-GCM URL that becomes the OMEMO message body. */
	body: string;
}

export interface UploadService {
	jid: string;
	maxSize?: number;
}

export interface UploadSlot {
	download: string;
	upload: {
		url: string;
		headers?: Array<{ name: string; value: string }>;
	};
}

/**
 * HTTP PUT implementation for XEP-0363 slots.
 *
 * The browser build uses XHR for upload progress. A native build or a Node
 * integration test can pass a fetch-based implementation instead.
 */
export type AttachmentPut = (
	file: Blob,
	slot: UploadSlot,
	onProgress?: (percent: number) => void,
) => Promise<void>;

export interface AttachmentUploader {
	upload(
		file: File,
		onProgress?: (percent: number) => void,
	): Promise<MessageAttachment>;
	uploadEncrypted(
		file: File,
		onProgress?: (percent: number) => void,
	): Promise<EncryptedAttachmentUpload>;
}
