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
