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
		"LevitateOS over a full-width dark green photograph: Let your agent build. Keep your system intact. Independent Linux with Recipe, Ginux build isolation, and two A/B roots.",
	acorn:
		"AcornOS over a full-width dark brown photograph: Minimal base, real walls. Independent musl, OpenRC, and busybox Linux with Recipe, Ginux build isolation, and two A/B roots.",
	recipe:
		"Recipe over a full-width dark green photograph: Read the recipe. Isolate the build. Personal package manager for you and your coding agent.",
	"recipe-acorn":
		"Recipe over a full-width dark brown photograph: Read the recipe. Isolate the build. Personal package manager for you and your coding agent.",
	download:
		"Download LevitateOS over a full-width dark green photograph: the current preview release number and publication date.",
	"download-acorn":
		"Download AcornOS over a full-width dark brown photograph: the current preview release number and publication date.",
	docs: "The LevitateOS docs over a full-width dark green photograph: install the system, manage software with Recipe, and work across two A/B roots.",
	"docs-acorn": "The AcornOS docs over a full-width dark brown photograph: install the system, manage software with Recipe, and work across two A/B roots.",
}

/** The card of a kind of page in a flavour. Pages without a card of their own use "home". */
export function ogCardOf(kind: "home" | "recipe" | "download" | "docs", distro: DistroId): OgCard {
	const base = kind === "home" ? distro : kind
	return (distro === "acorn" && kind !== "home" ? `${base}-acorn` : base) as OgCard
}
