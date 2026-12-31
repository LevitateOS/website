// The link-preview cards in public/og and what each shows. scripts/og-images.ts draws them, all but
// bloodloss-share, which is supplied as a picture.
import { DEFAULT_DISTRO, type SystemId } from "./flavor"

export type OgCard =
	| "levitate"
	| "acorn"
	| "acornoci"
	| "ember"
	| "recipe"
	| "recab"
	| "recmcp"
	| "recagent"
	| "download"
	| "download-acornoci"
	| "download-acorn"
	| "download-ember"
	| "docs"
	| "bloodloss-share"

export const OG_ALT: Record<OgCard, string> = {
	levitate:
		"LevitateOS over a full-width dark green photograph: Your AI is the package maintainer. A/B roots are the safety net. Daily Linux workstation. Booted root locked, other root unlocked.",
	acornoci:
		"AcornOCI over a full-width dark brown photograph: A disposable Linux container. Recipe inside, nothing at risk. Small Podman container. Throw it away when your agent breaks it.",
	acorn:
		"AcornOS over a full-width dark brown photograph: A minimal desktop for your AI. A/B roots for when it breaks. OpenRC, BusyBox, musl and LXQt. Recipe packages and A/B roots.",
	ember:
		"EmberOS over a full-width dark red photograph: Let your AI maintain the server. A/B roots keep it running. Headless Linux server. Recipe packages, locked booted root, unlocked other root.",
	recipe: "Recipe over a full-width dark green photograph: The package manager where your AI is the maintainer. Your coding agent writes or updates the recipe. You read it. Recipe builds and installs it.",
	recab: "recab over a photograph of two lanterns, one of them lit: Your agent will make a mistake. You can undo it. Two copies of your system. One is locked, your agent changes the other.",
	recmcp: "recmcp over a photograph of a key on a hook: Your agent knows your computer. You decide what it changes. It connects the AI you already use to your system.",
	recagent: "recagent over a photograph of a desk in the evening with the lamp on: Give your agent root. Stop it with one command. See which agents run, and end them at any moment.",
	download:
		"Download LevitateOS over a full-width dark green photograph: the current release number and its publication date.",
	"download-acornoci":
		"Download AcornOCI over a full-width dark brown photograph: the current release number and its publication date.",
	"download-acorn":
		"Download AcornOS over a full-width dark brown photograph: the current release number and its publication date.",
	"download-ember":
		"Download EmberOS over a full-width dark red photograph: the current release number and its publication date.",
	docs: "The docs over a full-width dark green photograph: install the system, manage packages with Recipe, and work across A/B roots.",
	"bloodloss-share": "BLOODLOSS, in tall red letters that bleed, on black",
}

/** The card with a system's newest release. */
export const downloadCardOf = (distro: SystemId): OgCard => (distro === DEFAULT_DISTRO ? "download" : `download-${distro}`)
