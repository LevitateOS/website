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
		"LevitateOS over a full-width dark green photograph: Know what you run. A Linux distribution built around readable recipes, with two A/B roots.",
	acorn:
		"AcornOS over a full-width dark brown photograph: The fewest parts that do the job. The small, strict sibling of LevitateOS.",
	recipe:
		"Recipe over a full-width dark green photograph: Read it, then trust it. The software manager of LevitateOS and AcornOS.",
	"recipe-acorn":
		"Recipe over a full-width dark brown photograph: Read it, then trust it. The software manager of LevitateOS and AcornOS.",
	download:
		"Download LevitateOS over a full-width dark green photograph: the current release number and the word preview, with its release date.",
	"download-acorn":
		"Download AcornOS over a full-width dark brown photograph: the current release number and the word preview, with its release date.",
	docs: "The LevitateOS docs over a full-width dark green photograph: install it, use Recipe, and change your system in the other root.",
	"docs-acorn": "The AcornOS docs over a full-width dark brown photograph: install it, use Recipe, and change your system in the other root.",
}

/** The card of a kind of page in a flavour. Pages without a card of their own use "home". */
export function ogCardOf(kind: "home" | "recipe" | "download" | "docs", distro: DistroId): OgCard {
	const base = kind === "home" ? distro : kind
	return (distro === "acorn" && kind !== "home" ? `${base}-acorn` : base) as OgCard
}
