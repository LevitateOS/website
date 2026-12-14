// One description of each variant, used by the homepage entries and the downloads page.
// Keep status honest: a variant is released only when src/data/releases.json has its entry.
// The init, privilege tool, desktop and kernel come from the generated DISTROS
// (`cargo xtask gen`); the base release is typed here until the generator emits it.
import { CONTAINER } from "./container"
import { desktopOn, INIT_NAME, KERNEL_LINE_NAME } from "@levitate/docs-content/pages"
import { FLAVORS, sourceOf, systemOf, type DistroId, type SystemId } from "./flavor"
import { notesFor, osKey, releaseOf, RELEASE_LABEL } from "./releases"

export interface Supplier {
	name: string
	href: string
	packages: string
	thanks: string
}

export interface Variant {
	id: SystemId
	name: string
	/** One line under the name, in the footer. */
	tagline: string
	/** The homepage's meta tags; the title is also the default of a page that names none. */
	meta: { title: string; description: string }
	/** The homepage's opening: the headline in two spans (the second ends in an emphasised phrase) and the deck. */
	hero: { title: { first: string; second: string; emphasis: string }; deck: string }
	/** What the system looks like to the person who runs it: its desktop, or a server's web console. A container has neither. */
	desktopStory?: { title: string; text: string }
	/** Who supplies the packages its userland is built from. */
	supplier: Supplier
	base: string
	libc: string
	init: string
	admin: string
	desktop: string
	kernel: string
	/** "1.0 preview", "Coming soon". */
	release: string
	strengths: string[]
	tradeoffs: string[]
}

// The package base of each distro in the current source, with how its packages are described.
// Typed here until the generator emits it.
const SOURCE_BASE: Record<DistroId, { name: string; packages: string }> = {
	levitate: { name: "Fedora 45", packages: "RPM packages, signed and locked" },
	acorn: { name: "Alpine Linux 3.25", packages: "APK packages" },
	ember: { name: "Rocky Linux 10", packages: "RPM packages, signed and locked" },
}

/**
 * The base and the kernel a system is shown with. The one place that chooses: when the system has a
 * published release, what that release shipped (from its notes); otherwise what the current source has.
 * The kernel keeps its line name in brackets.
 */
function shownFacts(id: SystemId): { base: string; kernel: string } {
	const d = sourceOf(id)
	const release = releaseOf(id)
	const shipped = release ? notesFor(osKey(d.id), release.version)?.shipped : undefined
	if (release && !shipped) throw new Error(`the release ${release.version} of ${id} has no notes with "shipped"; add them to src/releases`)
	const base = shipped?.base ?? SOURCE_BASE[d.id].name
	const kernel = shipped?.kernel ?? d.kernel.version
	return {
		base: `${base} ${SOURCE_BASE[d.id].packages}`,
		kernel: `${kernel} (${KERNEL_LINE_NAME[d.profile.kernel_line]})`,
	}
}

const derived = (id: SystemId) => {
	const d = sourceOf(id)
	const release = releaseOf(id)
	return {
		name: systemOf(id).name,
		libc: d.profile.libc,
		init: INIT_NAME[d.profile.init],
		admin: d.profile.privilege,
		desktop: desktopOn(d.profile.desktop),
		...shownFacts(id),
		release: release ? `${release.version} ${RELEASE_LABEL}` : "Coming soon",
	}
}

const ALPINE: Supplier = {
	name: "Alpine Linux",
	href: "https://alpinelinux.org",
	packages: "Alpine Linux APK packages",
	thanks: "For the signed APK packages, musl, and busybox that supply the AcornOCI and AcornOS userlands.",
}

const allVariants: Variant[] = [
	{
		id: "levitate",
		tagline: "Let your agent build. Keep your system intact.",
		meta: {
			title: "LevitateOS, let your agent build and keep your system intact",
			description:
				"An independent x86_64 Linux system built from signed Fedora 45 packages, with Recipe, Ginux build isolation, and locked/unlocked A/B roots.",
		},
		hero: {
			title: { first: "Let your agent build.", second: "Keep your system", emphasis: "intact." },
			deck: "Your own coding agent (Claude Code, Codex, Antigravity, OpenCode, or whatever you run) can now maintain your personal package manager. It will also break things. LevitateOS isolates agent-written builds in Ginux domains and keeps your booted root locked while system changes land in the other root.",
		},
		desktopStory: {
			title: "A standard KDE Plasma desktop that is not burned into the image.",
			text: "KDE Plasma, Firefox, audio, networking, printing, and fonts are installed as Recipe packages rather than baked permanently into the base image. The minimal base only needs enough to boot and run Recipe and Recab. If you or your agent want to strip out the desktop, swap it for another session, or replace individual pieces, Recipe tracks every receipt cleanly.",
		},
		supplier: {
			name: "Fedora",
			href: "https://fedoraproject.org",
			packages: "signed Fedora 45 RPM packages",
			thanks: "For the signed, maintained RPM packages that supply the LevitateOS userland.",
		},
		...derived("levitate"),
		strengths: [
			"glibc userland that runs most upstream Linux binaries; 32-bit libraries are an optional Recipe package, written and not yet run",
			"Userland built from signed Fedora 45 RPM packages",
			"Standard systemd service management",
			"GNU userland and KDE Plasma installed as swappable Recipe groups",
		],
		tradeoffs: ["Larger rootfs footprint", "Higher idle memory use than musl", "Slower cold boot than OpenRC"],
	},
	{
		id: "ember",
		tagline: "Headless server, locked boots, unlocked changes.",
		meta: {
			title: "EmberOS, a headless server with locked boots and unlocked changes",
			description:
				"An independent headless x86_64 Linux server built from signed Rocky Linux 10 packages, with systemd, Recipe, SSH access, and locked A/B roots.",
		},
		hero: {
			title: { first: "A server that boots", second: "quietly, locks fast,", emphasis: "changes safely." },
			deck: "No desktop, no login screen, no graphical apps: EmberOS boots to a text login and is administered over SSH. Its userland is built from signed Rocky Linux 10 packages (a parts supplier, nothing more), software comes through Recipe with receipts, and system changes land in the unlocked other root while the booted root stays locked.",
		},
		desktopStory: {
			title: "Run it over SSH, or from a browser.",
			text: "EmberOS comes with recweb, a web console with pages for Recipe, the two roots, updates, services, logs, disks, the network and the firewall, and a terminal. It starts with the first connection to port 9090 and stops again when nobody uses it. Everything it shows is also a command, so SSH and the shell are enough on their own.",
		},
		supplier: {
			name: "Rocky Linux",
			href: "https://rockylinux.org",
			packages: "signed Rocky Linux 10 RPM packages",
			thanks: "For the signed RPM packages that supply the EmberOS userland.",
		},
		...derived("ember"),
		strengths: [
			"No desktop, login screen or graphical stack to patch or remove",
			"recweb, a web console: Recipe, recab, recupdate, services, logs and disks in a browser, on port 9090",
			"Userland built from signed Rocky Linux 10 RPM packages",
			"System changes land in the unlocked other root; a failed boot returns to the last working boot",
			"glibc userland: the generic command-line Recipe catalog runs here as on LevitateOS",
		],
		tradeoffs: [
			"No graphical applications at all; administration is SSH, the shell and recweb",
			"Rocky Linux 10 has no htop or ntfs-3g package, so those come from Recipe source builds or not at all",
			"First release not yet published; updates are unproven until a recorded run proves them",
		],
	},
	{
		id: "acornoci",
		tagline: "One system, carried in a container.",
		meta: {
			title: "AcornOCI, a system you carry into a container engine",
			description:
				"An independent x86_64 Linux system packed as an OCI image: a shell, busybox, musl and Recipe, built from Alpine Linux packages. Coming soon.",
		},
		hero: {
			title: { first: "A whole system", second: "in one", emphasis: "container image." },
			deck: "AcornOCI is an operating system packed as an OCI image. It holds a shell, busybox, musl and Recipe, and nothing that boots: it starts inside the container engine you already run, on the kernel you already have.",
		},
		supplier: ALPINE,
		...derived("acornoci"),
		init: "None is started",
		admin: "None: the shell starts as root",
		desktop: CONTAINER.command,
		kernel: "The host's",
		strengths: [
			"Runs on the computer you already have, beside its system, with no disk to partition",
			"No kernel, firmware or boot files to keep up to date",
			"Recipe and its catalog are in the image, without the compiler image",
			"Userland built from Alpine Linux APK packages",
		],
		tradeoffs: [
			`The image is ${CONTAINER.size.replace(/^A/, "a")}. Recipe downloads its ${CONTAINER.compilerSize} compiler image when a recipe needs it`,
			"Upstream glibc-only binaries do not run natively",
			"We have not run it under Docker or Podman, and Recipe's builds are untested in a container",
			"Not published: no registry has it, so today you build it yourself",
		],
	},
	{
		id: "acorn",
		tagline: "Minimal base, real walls.",
		meta: {
			title: "AcornOS, minimal base with real walls",
			description:
				"An independent x86_64 musl, OpenRC, and busybox Linux system built from Alpine Linux packages, with Recipe, Ginux isolation, and A/B roots.",
		},
		hero: {
			title: { first: "Minimal base,", second: "real", emphasis: "walls." },
			deck: "A lean musl, OpenRC, and busybox system with the same containment model as LevitateOS. Point your own coding agent (Claude Code, Codex, Antigravity, OpenCode) at your Recipe folder, isolate its builds inside Ginux, and let system changes land in the unlocked other root while your running system stays locked.",
		},
		desktopStory: {
			title: "LXQt over musl, OpenRC, and busybox, removable like any other package.",
			text: "AcornOS keeps the base image minimal: kernel, OpenRC, busybox, Recipe, and Recab. LXQt, Firefox, audio, networking, and fonts are installed through Recipe with full receipts. You keep a small memory and disk footprint, and you or your agent can replace the desktop or drop to a bare text login without fighting baked-in image layers.",
		},
		supplier: ALPINE,
		...derived("acorn"),
		strengths: [
			"Fast boot and low idle memory under musl and OpenRC",
			"Small rootfs footprint on disk",
			"Simple, readable OpenRC init scripts",
			"Userland built from Alpine Linux APK packages",
		],
		tradeoffs: [
			"Upstream glibc-only binaries (such as Steam) do not run natively",
			"Some source builds require musl compatibility patches",
			"Smaller compatible prebuilt catalog than glibc",
		],
	},
]

export const variantOf = (id: SystemId) => allVariants.find((v) => v.id === id)!

/** The variants the site shows, in its order: a flavour whose feature flag is off is left out. */
export const variants: Variant[] = FLAVORS.map(({ id }) => variantOf(id))

/** Who supplies the packages, once each, with the systems built from them. */
export const SUPPLIERS: readonly { supplier: Supplier; systems: string[] }[] = [...new Set(variants.map((v) => v.supplier))].map(
	(supplier) => ({ supplier, systems: variants.filter((v) => v.supplier === supplier).map((v) => v.name) }),
)
