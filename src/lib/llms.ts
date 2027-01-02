// llms.txt and llms-full.txt, generated from the docs at build time.
import { plainText } from "@levitate/docs-content"
import { HARDWARE, ramFor } from "@levitate/docs-content/pages"
import { CONTAINER } from "./container"
import { docsHref, docsNav, docsPages, pageText } from "./docs"
import { EDITIONS } from "./editions"
import { andList, FLAVORS, INSTALLED, INSTALLED_NAMES, SYSTEM_NAMES } from "./flavor"
import { containerReleaseOf, formatSize, isoFileName, isoReleaseOf, notesOf, notesPath } from "./releases"
import { SUPPLIERS } from "./variants"

// The canonical host is astro.config.ts's `site`.
const site = String(import.meta.env.SITE ?? "").replace(/\/$/, "")

function header(): string {
	return [
		"# LevitateOS",
		"",
		`> ${SYSTEM_NAMES} are independent x86_64 Linux operating systems. Their userlands are built from packages: ${SUPPLIERS.map(({ supplier, systems }) => `${andList(systems)} from ${supplier.packages}`).join("; ")}. Software is managed through Recipe, the package manager where your AI is the maintainer: short, readable Rhai files with pinned checksums and static NEEDS grants that you and your own coding agent (such as Claude Code, Codex, OpenCode or Antigravity) can maintain in a local folder or Git repo. Recipes that launch programs run inside isolated Ginux domains; recipes that do not are host-confined by Recipe. The systems that install from an ISO (${INSTALLED_NAMES}) default to A/B roots managed by recab: the booted root is locked read-only and system changes land in the unlocked other root so mistakes can break safely; mutable single-root mode is an explicit opt-in. AcornOCI is a small base image for any container, in place of Alpine's, with one root and Recipe as its package manager. It looks after itself: when its disk is nearly full, recagent starts the coding agent that is installed in it, which finds the cause and repairs it without anybody being asked.`,
		"",
		"Systems:",
		...EDITIONS.map(({ name, formLabel, summary, facts, compare }) => `- **${name}** (${formLabel.toLowerCase()}): ${summary} Good for: ${compare.goodFor.replace(/^./, (c) => c.toLowerCase())}; runs on: ${facts.runsOn}; C library: ${facts.libc}; init: ${facts.init}; interface: ${facts.interface}; kernel: ${facts.kernel}; system changes: ${facts.changes}; format: ${facts.format}; newest release: ${compare.status}.`),
		"",
		"Releases:",
		...FLAVORS.map((d) => {
			if (d.id === "acornoci") {
				const { version, date, container } = containerReleaseOf()
				return `- **${d.name}** ${version} (${date}): container image ${CONTAINER.tag} (also :stable and :latest, digest ${container.digest}); OCI archive ${container.url} (${formatSize(container.size)}), SHA-256 ${container.sha256}. It runs ${CONTAINER.command} in Podman; pull it with \`podman pull ${CONTAINER.tag}\`, or start an image of your own with \`FROM ${CONTAINER.tag}\`. recmcp for MCP clients is in it: \`podman exec -i NAME recmcp\`.`
			}
			const release = isoReleaseOf(d.source.id)
			return `- **${d.name}** ${release.version} (${release.date}): ISO ${isoFileName(release)} (${formatSize(release.iso.size)}), SHA-512 ${release.iso.sha512}, notes ${release.notes}`
		}),
		"",
		`Hardware for an ISO: ${HARDWARE.cpu}, ${HARDWARE.disk} disk, UEFI with Secure Boot disabled. Memory: ${INSTALLED.map((d) => `${d.name} ${ramFor(d.source.profile)}`).join("; ")}.`,
	].join("\n")
}

/** The canonical Markdown URL of a page on this site: `/docs/x/` is `/docs/x.md`, the root `/index.md`. Other URLs stay as they are. */
function markdownUrl(url: string): string {
	if (!url.startsWith(`${site}/`) && url !== site) return url
	const { pathname } = new URL(url)
	if (/\.[a-z][a-z0-9]*$/i.test(pathname)) return url
	return `${site}${pathname === "/" ? "/index" : pathname.replace(/\/$/, "")}.md`
}

/** Every site URL in a text, in its Markdown form. */
const withMarkdownLinks = (text: string) => text.replace(new RegExp(`${site.replace(/[.]/g, "\\.")}[^\\s)>]*`, "g"), (url) => markdownUrl(url.replace(/#.*$/, "")))

const link = (title: string, path: string) => `- [${title}](${site}${path})`

/** The page index: every page that has Markdown. */
export function llmsIndex(): string {
	const how = "Every page on this site is also available as Markdown: append `.md` or `.txt` to its URL (the root is `/index.md` or `/index.txt`), or request any page URL with `Accept: text/markdown`."
	const systems = [
		"## Systems",
		"",
		...EDITIONS.map((edition) => `${link(`${edition.name}: what it is, and the download`, edition.path)}: ${edition.summary}`),
		link(`${SYSTEM_NAMES} compared, and beside NixOS, Fedora and Arch`, "/systems/"),
		`${link("Recipe", "/recipe/")}: the package manager where your AI is the maintainer`,
		`${link("recab", "/recab/")}: two roots, A and B, so that an agent's mistake can be undone`,
		`${link("recmcp", "/recmcp/")}: connects your agent to the system, and you decide what it changes`,
		`${link("recagent", "/recagent/")}: starts your agent with root, records it and stops it`,
	]
	const docs = docsNav.map((group) => [`## Docs: ${group.title}`, "", ...group.pages.map((page) => `${link(page.title, docsHref(page.slug))}: ${plainText(page.intro)}`)].join("\n"))
	const releases = ["## Releases", "", ...FLAVORS.flatMap((d) => notesOf(d.id).map((notes) => link(`${d.name} ${notes.version} release notes`, notesPath(notes.os, notes.version))))]
	const project = ["## Project", "", link("Licenses", "/licenses/"), link("Privacy", "/privacy/"), link("Update channel", "/security/channel/")]
	return withMarkdownLinks([header(), how, systems.join("\n"), ...docs, releases.join("\n"), project.join("\n")].join("\n\n")) + "\n"
}

/** The text of all the docs. */
export const llmsFull = (): string => withMarkdownLinks([header(), ...docsPages.map(pageText)].join("\n\n---\n\n")) + "\n"
