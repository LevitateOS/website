// The link-preview cards in public/og, drawn by scripts/og-images.ts, and what each shows.
import { DEFAULT_DISTRO, type SystemId } from "./flavor"

export type OgCard =
	| "levitate"
	| "acorn"
	| "acornoci"
	| "ember"
	| "recipe"
	| "recipe-acornoci"
	| "recipe-acorn"
	| "recipe-ember"
	| "download"
	| "download-acornoci"
	| "download-acorn"
	| "download-ember"
	| "docs"
	| "docs-acornoci"
	| "docs-acorn"
	| "docs-ember"

const RECIPE_ALT = "Not packaged? Your agent can fix that. Recipe is a package manager for you and your coding agent."

export const OG_ALT: Record<OgCard, string> = {
	levitate:
		"LevitateOS over a full-width dark green photograph: Let your agent change your system. Keep the one that works. A Linux desktop that keeps two copies of itself.",
	acornoci:
		"AcornOCI over a full-width dark brown photograph: Give your agent a computer of its own. A small, complete Linux system in a container.",
	acorn:
		"AcornOS over a full-width dark brown photograph: A desktop small enough to get to know. A light Linux desktop made of few, simple parts.",
	ember:
		"EmberOS over a full-width dark red photograph: Update your server. Keep the one that works. A Linux server that keeps two copies of itself.",
	recipe: `Recipe over a full-width dark green photograph: ${RECIPE_ALT}`,
	"recipe-acornoci": `Recipe over a full-width dark brown photograph: ${RECIPE_ALT}`,
	"recipe-acorn": `Recipe over a full-width dark brown photograph: ${RECIPE_ALT}`,
	"recipe-ember": `Recipe over a full-width dark red photograph: ${RECIPE_ALT}`,
	download:
		"Try LevitateOS over a full-width dark green photograph: the current preview release number and its publication date.",
	"download-acornoci":
		"AcornOCI over a full-width dark brown photograph: the current preview release number and its publication date.",
	"download-acorn":
		"Try AcornOS over a full-width dark brown photograph: the current preview release number and its publication date.",
	"download-ember":
		"Try EmberOS over a full-width dark red photograph: the current preview release number and its publication date.",
	docs: "The LevitateOS docs over a full-width dark green photograph: install the system, manage software with Recipe, and work across two copies of the system.",
	"docs-acornoci": "The AcornOCI docs over a full-width dark brown photograph: build the image, load it into a container engine, and manage software with Recipe.",
	"docs-acorn": "The AcornOS docs over a full-width dark brown photograph: install the system, manage software with Recipe, and work across two copies of the system.",
	"docs-ember": "The EmberOS docs over a full-width dark red photograph: install the headless server, manage software with Recipe, and work across two copies of the system.",
}

/** The card of a kind of page in a flavour. Pages without a card of their own use "home". */
export function ogCardOf(kind: "home" | "recipe" | "download" | "docs", distro: SystemId): OgCard {
	if (kind === "home") return distro
	return (distro === DEFAULT_DISTRO ? kind : `${kind}-${distro}`) as OgCard
}
