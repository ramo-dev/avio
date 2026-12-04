import { jidLocalPart } from "#/lib/xmpp/jid";

const segmenter =
	typeof Intl.Segmenter === "function"
		? new Intl.Segmenter(undefined, { granularity: "grapheme" })
		: null;

function graphemes(value: string): string[] {
	if (segmenter) {
		return [...segmenter.segment(value)].map((part) => part.segment);
	}
	return Array.from(value);
}

function firstGrapheme(value: string): string {
	return graphemes(value)[0] ?? "";
}

/**
 * Initials come from name parts that actually contain letters or digits, so a
 * leading emoji cannot combine with a real initial into a broken glyph pair.
 */
export function avatarInitials(name: string | undefined, jid: string): string {
	const source = name?.trim() || jidLocalPart(jid);
	const parts = source.split(/[\s._-]+/).filter(Boolean);
	const named = parts.filter((part) => /[\p{L}\p{N}]/u.test(part));
	const usable = named.length > 0 ? named : parts;
	if (usable.length === 0) return "?";

	const first = usable[0] as string;
	if (usable.length === 1) {
		return graphemes(first).slice(0, 2).join("").toUpperCase();
	}
	return `${firstGrapheme(first)}${firstGrapheme(
		usable.at(-1) as string,
	)}`.toUpperCase();
}
