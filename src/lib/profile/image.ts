const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const AVATAR_SIZE = 256;

/** Crops to a square and downscales before sending the avatar to the server. */
export async function fileToAvatarDataUrl(file: File): Promise<string> {
	if (!file.type.startsWith("image/")) {
		throw new Error("Choose an image file.");
	}
	if (file.size > MAX_UPLOAD_BYTES) {
		throw new Error("The image is larger than 5 MB.");
	}

	const bitmap = await createImageBitmap(file);
	try {
		const side = Math.min(bitmap.width, bitmap.height);
		const sx = (bitmap.width - side) / 2;
		const sy = (bitmap.height - side) / 2;
		const canvas = document.createElement("canvas");
		canvas.width = AVATAR_SIZE;
		canvas.height = AVATAR_SIZE;
		const context = canvas.getContext("2d");
		if (!context) throw new Error("Could not prepare the image.");
		context.drawImage(
			bitmap,
			sx,
			sy,
			side,
			side,
			0,
			0,
			AVATAR_SIZE,
			AVATAR_SIZE,
		);
		return canvas.toDataURL("image/jpeg", 0.85);
	} finally {
		bitmap.close();
	}
}
