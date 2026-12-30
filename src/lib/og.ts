// The link-preview cards in public/og and what each shows. scripts/og-images.ts draws them, all but
// bloodloss-share, which is supplied as a picture.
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
	| "tools"
	| "tools-acornoci"
	| "tools-acorn"
	| "tools-ember"
	| "bloodloss-share"

const RECIPE_ALT = "The package manager where your AI is the maintainer. Your coding agent writes or updates the recipe. You read it. Recipe builds and installs it."

export const OG_ALT: Record<OgCard, string> = {
	levitate:
		"LevitateOS over a full-width dark green photograph: Your AI is the package maintainer. A/B roots are the safety net. Daily Linux workstation. Booted root locked, other root unlocked.",
	acornoci:
		"AcornOCI over a full-width dark brown photograph: A disposable Linux container. Recipe inside, nothing at risk. Small Podman container. Throw it away when your agent breaks it.",
	acorn:
		"AcornOS over a full-width dark brown photograph: A minimal desktop for your AI. A/B roots for when it breaks. OpenRC, BusyBox, musl and LXQt. Recipe packages and A/B roots.",
	ember:
		"EmberOS over a full-width dark red photograph: Let your AI maintain the server. A/B roots keep it running. Headless Linux server. Recipe packages, locked booted root, unlocked other root.",
	recipe: `Recipe over a full-width dark green photograph: ${RECIPE_ALT}`,
	"recipe-acornoci": `Recipe over a full-width dark brown photograph: ${RECIPE_ALT}`,
	"recipe-acorn": `Recipe over a full-width dark brown photograph: ${RECIPE_ALT}`,
	"recipe-ember": `Recipe over a full-width dark red photograph: ${RECIPE_ALT}`,
	download:
		"Download LevitateOS over a full-width dark green photograph: the current release number and its publication date.",
	"download-acornoci":
		"Download AcornOCI over a full-width dark brown photograph: the current release number and its publication date.",
	"download-acorn":
		"Download AcornOS over a full-width dark brown photograph: the current release number and its publication date.",
	"download-ember":
		"Download EmberOS over a full-width dark red photograph: the current release number and its publication date.",
	docs: "The LevitateOS docs over a full-width dark green photograph: install the system, manage packages with Recipe, and work across A/B roots.",
	"docs-acornoci": "The AcornOCI docs over a full-width dark brown photograph: pull the image or build it, run it in Podman, and manage packages with Recipe.",
	"docs-acorn": "The AcornOS docs over a full-width dark brown photograph: install the system, manage packages with Recipe, and work across A/B roots.",
	"docs-ember": "The EmberOS docs over a full-width dark red photograph: install the headless server, manage packages with Recipe, and work across A/B roots.",
	tools: "The tools that run LevitateOS, over a full-width dark green photograph.",
	"tools-acornoci": "The two tools inside AcornOCI, over a full-width dark brown photograph.",
	"tools-acorn": "The tools that run AcornOS, over a full-width dark brown photograph.",
	"tools-ember": "The tools that run EmberOS, over a full-width dark red photograph.",
	"bloodloss-share": "BLOODLOSS, in tall red letters that bleed, on black",
}

/** The card of a kind of page in a flavour. Pages without a card of their own use "home". */
export function ogCardOf(kind: "home" | "recipe" | "download" | "docs" | "tools", distro: SystemId): OgCard {
	if (kind === "home") return distro
	return (distro === DEFAULT_DISTRO ? kind : `${kind}-${distro}`) as OgCard
}
