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
		"LevitateOS over a photograph of a green leaf that floats above the grass: New software today, and always a way back. Daily Linux workstation. Booted root locked, other root unlocked.",
	acornoci:
		"AcornOCI over a photograph of a glass jar on a shelf with an acorn in it: The base image that repairs itself. Your agent fixes what goes wrong.",
	acorn:
		"AcornOS over a photograph of an acorn that floats above a woodland path: Small enough to understand. OpenRC, BusyBox, musl and LXQt. Recipe packages and A/B roots.",
	ember:
		"EmberOS over a photograph of a fire that floats above the sand in the evening: Your server's being looked after. Headless Linux server. Recipe packages, locked booted root, unlocked other root.",
	recipe: "Recipe over a photograph of a copper pan with vegetables floating above it: The package manager where your AI is the maintainer. Your coding agent writes or updates the recipe. You read it. Recipe builds and installs it.",
	recab: "recab over a photograph of two rowing boats, one with its lantern lit: Your agent will make a mistake. You can undo it. Two copies of your system. One is locked, your agent changes the other.",
	recmcp: "recmcp over a photograph of a front door that stands ajar: Your agent knows your computer. You decide what it changes. It connects the AI you already use to your system.",
	recagent: "recagent over a photograph of a lit lantern above a path in the evening: Give your agent root. Stop it with one command. See which agents run, and end them at any moment.",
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
