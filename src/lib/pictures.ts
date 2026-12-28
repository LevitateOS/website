import { existsSync } from "node:fs";
import { join } from "node:path";

/** `srcset` of a picture in public/: the file itself, then every larger one that lies beside it as
 * `<name>-<width>.webp`. Undefined when there is no larger one, so the page keeps the plain `src`. */
export function srcset(src: string, width: number, larger: readonly number[]): string | undefined {
	const files = larger
		.map((w) => ({ w, file: src.replace(/\.webp$/, `-${w}.webp`) }))
		.filter(({ file }) => existsSync(join(process.cwd(), "public", file)));
	if (files.length === 0) return undefined;
	return [`${src} ${width}w`, ...files.map(({ w, file }) => `${file} ${w}w`)].join(", ");
}

/** The widths a photograph can have; the plain file is 1920 wide. */
export const photoSrcset = (src: string) => srcset(src, 1920, [2880, 3840]);

/** Where the strip above a docs page looks in its photograph: its object-position from the top, 0 to 1. */
export const STRIP_POSITION = 0.62;

/**
 * The parts of `photos/<system>/quiet.webp` the strip above a docs page needs, made by scripts/docs-strips.ts.
 * `share` is how much of the photograph's height a cut keeps: enough for a strip of 72 px from a window of
 * 320 px, of 120 px from one of 641 px, and in the wide cut of 120 px from one of `from` px.
 */
export const STRIP_CUTS = [
	{ name: "docs-strip-wide", from: 1100, share: 0.2, widths: [1920, 2880, 3840] },
	{ name: "docs-strip", from: 0, share: 0.4, widths: [1320, 1920, 2880] },
] as const;

/** The strip's sources for one system, the widest window first; only sizes that lie in public/. */
export function stripSources(system: string) {
	return STRIP_CUTS.map(({ name, from, widths }) => {
		const files = widths
			.map((w) => ({ w, file: `/photos/${system}/${name}-${w}.webp` }))
			.filter(({ file }) => existsSync(join(process.cwd(), "public", file)));
		if (files.length === 0) throw new Error(`photos/${system} has no ${name}: run bun scripts/docs-strips.ts`);
		return { from, src: files[0]!.file, srcset: files.map(({ w, file }) => `${file} ${w}w`).join(", ") };
	});
}
