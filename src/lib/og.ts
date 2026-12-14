// The link-preview cards in public/og, drawn by scripts/og-images.ts, and what each shows.
import { DEFAULT_DISTRO, type DistroId } from "./flavor"

export type OgCard =
	| "levitate"
	| "acorn"
	| "acorn-container"
	| "ember"
	| "recipe"
	| "recipe-acorn"
	| "recipe-ember"
	| "download"
	| "download-acorn"
	| "download-ember"
	| "docs"
	| "docs-acorn"
	| "docs-ember"

export const OG_ALT: Record<OgCard, string> = {
	levitate:
		"LevitateOS over a full-width dark green photograph: Let your agent build. Keep your system intact. Independent Linux with Recipe, Ginux build isolation, and two A/B roots.",
	acorn:
		"AcornOS over a full-width dark brown photograph: Minimal base, real walls. Independent musl, OpenRC, and busybox Linux with Recipe, Ginux build isolation, and two A/B roots.",
	"acorn-container":
		"AcornOS over a full-width dark brown photograph of an acorn cup: AcornOS, in a container. The base of AcornOS as an OCI image, with musl, busybox and Recipe.",
	ember:
		"EmberOS over a full-width dark red photograph: A server that boots quietly, locks fast, changes safely. Independent headless Linux built from Rocky Linux 10 packages, with Recipe and two A/B roots.",
	recipe:
		"Recipe over a full-width dark green photograph: Read the recipe. Isolate the build. Personal package manager for you and your coding agent.",
	"recipe-acorn":
		"Recipe over a full-width dark brown photograph: Read the recipe. Isolate the build. Personal package manager for you and your coding agent.",
	"recipe-ember":
		"Recipe over a full-width dark red photograph: Read the recipe. Isolate the build. Personal package manager for you and your coding agent.",
	download:
		"Download LevitateOS over a full-width dark green photograph: the current preview release number and publication date.",
	"download-acorn":
		"Download AcornOS over a full-width dark brown photograph: the current preview release number and publication date.",
	"download-ember":
		"Download EmberOS over a full-width dark red photograph: EmberOS is coming soon, a live x86_64 UEFI ISO that is not released yet.",
	docs: "The LevitateOS docs over a full-width dark green photograph: install the system, manage software with Recipe, and work across two A/B roots.",
	"docs-acorn": "The AcornOS docs over a full-width dark brown photograph: install the system, manage software with Recipe, and work across two A/B roots.",
	"docs-ember": "The EmberOS docs over a full-width dark red photograph: install the headless server, manage software with Recipe, and work across two A/B roots.",
}

/** The card of a kind of page in a flavour. Pages without a card of their own use "home". */
export function ogCardOf(kind: "home" | "recipe" | "download" | "docs" | "container", distro: DistroId): OgCard {
	if (kind === "home") return distro
	if (kind === "container") return `${distro}-container` as OgCard
	return (distro === DEFAULT_DISTRO ? kind : `${kind}-${distro}`) as OgCard
}
