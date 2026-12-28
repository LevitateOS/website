// Cuts the strip above every docs page out of each system's public/photos/<system>/quiet.webp.
//
//   bun scripts/docs-strips.ts
//
// The strip is 72 or 120 px high, so a docs page needs only a small part of the photograph. The cuts are in
// src/lib/pictures.ts (STRIP_CUTS); each is made from the largest size of the photograph that public/ has.
// Run it again after replacing a quiet.webp, or after changing the strip's height or position in
// src/components/layout/DocsLayout.astro.
import { spawnSync } from "node:child_process"
import { existsSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { STRIP_CUTS, STRIP_POSITION } from "../src/lib/pictures"

const photos = join(import.meta.dir, "..", "public", "photos")

function magick(...argv: string[]): string {
	const run = spawnSync("magick", argv, { encoding: "utf8" })
	if (run.status !== 0) throw new Error(`magick failed: ${(run.stderr || run.error?.message || "").trim()}`)
	return run.stdout
}

for (const system of readdirSync(photos).filter((name) => existsSync(join(photos, name, "quiet.webp")))) {
	const large = join(photos, system, "quiet-3840.webp")
	const source = existsSync(large) ? large : join(photos, system, "quiet.webp")
	const [width, height] = magick("identify", "-format", "%w %h", source).split(" ").map(Number) as [number, number]
	for (const { name, share, widths } of STRIP_CUTS) {
		const tall = Math.round(height * share)
		// Cut at the strip's own object-position, so the same CSS shows the same part of the photograph.
		const top = Math.round((height - tall) * STRIP_POSITION)
		for (const w of widths.filter((w) => w <= width)) {
			const file = join(photos, system, `${name}-${w}.webp`)
			magick(source, "-crop", `${width}x${tall}+0+${top}`, "+repage", "-resize", `${w}x`, "-quality", "82", "-define", "webp:method=6", file)
			console.log(file)
		}
	}
}
