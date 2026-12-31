// One description of each system, used by its home page and the comparison.
// The init, privilege tool, desktop and kernel come from the generated DISTROS
// (`cargo xtask gen`), the base and the kernel from what the published release shipped.
import { CONTAINER } from "./container"
import { desktopOn, INIT_NAME, KERNEL_LINE_NAME } from "@levitate/docs-content/pages"
import { FLAVORS, sourceOf, systemOf, type DistroId, type SystemId } from "./flavor"
import { notesFor, osKey, releaseOf } from "./releases"

export interface Supplier {
	name: string
	href: string
	packages: string
}

export interface Variant {
	id: SystemId
	name: string
	/** One line under the name, in the footer. */
	tagline: string
	/** The homepage's meta tags; the title is also the default of a page that names none. */
	meta: { title: string; description: string }
	/** The homepage's opening: the headline in two lines (the second is in the accent colour) and the first paragraph. */
	hero: { title: [string, string]; lead: string }
	/** Who supplies the packages its userland is built from. */
	supplier: Supplier
	base: string
	libc: string
	init: string
	admin: string
	desktop: string
	kernel: string
}

/** How the packages of a system's base are described. */
const PACKAGES: Record<DistroId, string> = {
	levitate: "RPM packages, signed and locked",
	acorn: "APK packages",
	ember: "RPM packages, signed and locked",
}

/** The base and the kernel a system is shown with: what its published release shipped. The kernel keeps its line name in brackets. */
function shownFacts(id: SystemId): { base: string; kernel: string } {
	const d = sourceOf(id)
	const { version } = releaseOf(id)
	const shipped = notesFor(osKey(d.id), version)?.shipped
	if (!shipped) throw new Error(`the release ${version} of ${id} has no notes with "shipped"; add them to src/releases`)
	return {
		base: `${shipped.base} ${PACKAGES[d.id]}`,
		kernel: `${shipped.kernel} (${KERNEL_LINE_NAME[d.profile.kernel_line]})`,
	}
}

const derived = (id: SystemId) => {
	const d = sourceOf(id)
	return {
		name: systemOf(id).name,
		libc: d.profile.libc,
		init: INIT_NAME[d.profile.init],
		admin: d.profile.privilege,
		desktop: desktopOn(d.profile.desktop),
		...shownFacts(id),
	}
}

const ALPINE: Supplier = {
	name: "Alpine Linux",
	href: "https://alpinelinux.org",
	packages: "Alpine Linux APK packages",
}

const allVariants: Variant[] = [
	{
		id: "levitate",
		tagline: "Your AI is the package maintainer. A/B roots are the safety net.",
		meta: {
			title: "LevitateOS: a Linux workstation built around Recipe and A/B roots",
			description: "A daily Linux workstation with Recipe, where your AI is the package maintainer, and A/B roots so system changes never touch the root you're booted into.",
		},
		hero: {
			title: ["Your AI is the package maintainer.", "A/B roots are the safety net."],
			lead: "LevitateOS is a daily Linux workstation built around two tools: Recipe, a package manager whose packages your AI can write and update, and A/B roots, so it can change the system without touching the root you're booted into.",
		},
		supplier: { name: "Fedora", href: "https://fedoraproject.org", packages: "signed Fedora 45 RPM packages" },
		...derived("levitate"),
	},
	{
		id: "ember",
		tagline: "Let your AI maintain the server. A/B roots keep it running.",
		meta: {
			title: "EmberOS: a Linux server built around Recipe and A/B roots",
			description: "A headless Linux server with Recipe, where your AI maintains the packages, and A/B roots so changes happen off the running root.",
		},
		hero: {
			title: ["Let your AI maintain the server.", "A/B roots keep it running."],
			lead: "EmberOS is a headless Linux server built around Recipe and A/B roots. Your AI installs and updates software in the unlocked root while your services keep running on the locked one.",
		},
		supplier: { name: "Rocky Linux", href: "https://rockylinux.org", packages: "signed Rocky Linux 10 RPM packages" },
		...derived("ember"),
	},
	{
		id: "acornoci",
		tagline: "A disposable Linux container. Recipe inside, nothing at risk.",
		meta: {
			title: "AcornOCI: a disposable Linux container with Recipe inside",
			description: "A small Linux container with Recipe built in. Put your coding agent inside, let it install tools and break things there, and throw the container away.",
		},
		hero: {
			title: ["A disposable Linux container.", "Recipe inside, nothing at risk."],
			lead: "AcornOCI is a small Linux system in a container, with Recipe built in. Put your coding agent inside, let it install what it needs and break things there, and throw the container away when you're done.",
		},
		supplier: ALPINE,
		...derived("acornoci"),
		init: "None is started",
		admin: "None: the shell starts as root",
		desktop: CONTAINER.command,
		kernel: "The host's",
	},
	{
		id: "acorn",
		tagline: "A minimal desktop for your AI. A/B roots for when it breaks.",
		meta: {
			title: "AcornOS: a minimal Linux desktop built around Recipe and A/B roots",
			description: "A minimal Linux desktop made of few, readable parts, with Recipe for AI-maintained packages and A/B roots so mistakes never touch the booted system.",
		},
		hero: {
			title: ["A minimal desktop for your AI.", "A/B roots for when it breaks."],
			lead: "AcornOS is a minimal Linux desktop made of few, readable parts. Your AI maintains packages with Recipe and writes system changes to the unlocked A/B root, leaving the booted root alone.",
		},
		supplier: ALPINE,
		...derived("acorn"),
	},
]

export const variantOf = (id: SystemId) => allVariants.find((v) => v.id === id)!

/** The variants the site shows, in its order: a flavour whose feature flag is off is left out. */
export const variants: Variant[] = FLAVORS.map(({ id }) => variantOf(id))

/** Who supplies the packages, once each, with the systems built from them. */
export const SUPPLIERS: readonly { supplier: Supplier; systems: string[] }[] = [...new Set(variants.map((v) => v.supplier))].map(
	(supplier) => ({ supplier, systems: variants.filter((v) => v.supplier === supplier).map((v) => v.name) }),
)
