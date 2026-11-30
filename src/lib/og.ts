// The link-preview cards in public/og, drawn by scripts/og-images.ts, and what each shows.
import type { DistroId } from "./flavor"

export type OgCard =
	| "levitate"
	| "acorn"
	| "recipe"
	| "recipe-acorn"
	| "download"
	| "download-acorn"
	| "docs"
	| "docs-acorn"

export const OG_ALT: Record<OgCard, string> = {
	levitate:
		"LevitateOS in a dark green botanical frame: Know what you run. A Linux distribution built around readable recipes, with two A/B roots, next to the Recipe app window.",
	acorn:
		"AcornOS in a carved wooden frame: The fewest parts that do the job. The small, strict sibling of LevitateOS, next to the Recipe app window.",
	recipe:
		"Recipe in a dark green botanical frame: Read it, then trust it. The software manager of LevitateOS and AcornOS, beside an excerpt of the ripgrep recipe.",
	"recipe-acorn":
		"Recipe in a carved wooden frame: Read it, then trust it. The software manager of LevitateOS and AcornOS, beside an excerpt of the ripgrep recipe.",
	download:
		"Download LevitateOS, in a dark green botanical frame, with the current release and a list of its facts: release date, kernel, desktop and init.",
	"download-acorn":
		"Download AcornOS, in a carved wooden frame, with the current release and a list of its facts: release date, kernel, desktop and init.",
	docs: "The LevitateOS docs, in a dark green botanical frame, with the list of documentation sections.",
	"docs-acorn": "The AcornOS docs, in a carved wooden frame, with the list of documentation sections.",
}

/** The card of a kind of page in a flavour. Pages without a card of their own use "home". */
export function ogCardOf(kind: "home" | "recipe" | "download" | "docs", distro: DistroId): OgCard {
	const base = kind === "home" ? distro : kind
	return (distro === "acorn" && kind !== "home" ? `${base}-acorn` : base) as OgCard
}
