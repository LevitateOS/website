// Where the pages of the old site went. Two readers: functions/_middleware.ts redirects the old addresses,
// and src/lib/docs.ts points the links inside the docs texts, which still name the pages of
// @levitate/docs-content (the install guide on the ISOs shows those), at the pages of this site.
// Installed systems open some of these addresses, so none of them may stop working.
// It runs in a Pages Function: keep it free of imports.

const SOURCE = "https://github.com/LevitateOS"

/** A tool's place: its old page was /tools/<id>/, and for some /docs/<id>/ too. */
const TOOLS: Record<string, string> = {
	recmcp: "/docs/agent/#recmcp",
	recagent: "/docs/agent/#recagent",
	recab: "/docs/atomic-updates/",
	recupdate: "/docs/tools/#recupdate",
	recboot: "/docs/tools/#recboot",
	recweb: "/docs/tools/#recweb",
	reclogin: "/docs/tools/#reclogin",
	recpart: "/docs/install-tools/#recpart",
	recstrap: "/docs/install-tools/#recstrap",
	recfstab: "/docs/install-tools/#recfstab",
	recsetup: "/docs/install-tools/#recsetup",
	recchroot: "/docs/install-tools/#recchroot",
}

/** The tools with a page of their own now. */
export const TOOL_PAGE = /^(recipe|recab|recmcp|recagent)$/

/** Docs pages that became part of another page, by slug. */
const DOCS: Record<string, string> = {
	...TOOLS,
	"getting-started": "/docs/installation/",
	"installation-disk": "/docs/installation-steps/#1-boot-the-live-environment",
	"installation-base": "/docs/installation-steps/#6-verify-installation-media",
	"installation-config": "/docs/installation-steps/#10-inspect-available-choices",
	"installation-boot": "/docs/installation-steps/#15-review-services",
	"helpers-overview": "/docs/helpers/",
	"helpers-acquire": "/docs/helpers/#acquire",
	"helpers-build": "/docs/helpers/#build",
	"helpers-install": "/docs/helpers/#install",
	"helpers-filesystem": "/docs/helpers/#filesystem",
	"helpers-environment": "/docs/helpers/#environment",
	"helpers-commands": "/docs/helpers/#commands",
	"helpers-http": "/docs/helpers/#http",
	"helpers-paths": "/docs/helpers/#paths",
	"how-we-compare": "/systems/#others",
	"rec-tooling-overview": "/docs/tools/",
	"installation-tools-overview": "/docs/install-tools/",
	"acornos-container": "/docs/acornoci/",
	faq: `${SOURCE}/LevitateOS/blob/master/docs/design-faq.md`,
	recinit: `${SOURCE}/recinit`,
	reciso: `${SOURCE}/reciso`,
	recqemu: `${SOURCE}/recqemu`,
}

/** The systems whose pages used to stand under their own prefix. */
const PREFIX = /^\/(ember|acornoci|acorn)(?=\/|$)/

/** Pages every system had a copy of; there is one now. */
const SHARED = /^\/(recipe|systems|privacy|licenses|security\/channel)$/

/** The page a docs slug is on now, or undefined when it has its own page still. */
export const movedDoc = (slug: string): string | undefined => DOCS[slug]

/** The new address of a page of the old site (no trailing slash), or undefined when it has not moved. */
function movedPage(path: string): string | undefined {
	const prefix = path.match(PREFIX)?.[0] ?? ""
	const rest = path.slice(prefix.length)
	if (rest === "/download") return `${prefix}/#download`
	if (prefix === "/acorn" && rest === "/container") return "/acornoci/"
	if (rest === "/tools") return "/docs/tools/"
	const tool = rest.match(/^\/tools\/([^/]+)$/)?.[1]
	if (tool && TOOL_PAGE.test(tool)) return `/${tool}/`
	if (tool) return TOOLS[tool] ?? "/docs/tools/"
	if (rest === "/docs") return prefix === "/acornoci" ? "/docs/acornoci/" : "/docs/installation/"
	// Even older: /docs/acorn/installation.
	const doc = rest.match(/^\/docs\/(?:(?:levitate|acorn|ember)\/)?([^/]+)$/)?.[1]
	if (doc) {
		const moved = DOCS[doc] ?? `/docs/${doc}/`
		return moved === `${path}/` ? undefined : moved
	}
	if (prefix && SHARED.test(rest)) return `${rest}/`
	if (prefix && rest.startsWith("/releases/")) return prefix === "/acornoci" && !rest.startsWith("/releases/acornoci") ? undefined : `${rest}/`
	const system = path.match(/^\/releases\/(levitateos|emberos|acornoci|acornos)$/)?.[1]
	if (system) return `/releases/#${system}`
	return undefined
}

/**
 * Where an old address leads. Every page also has a Markdown form, `/x.md` and `/x.txt`; those lead to
 * the Markdown form of the new page.
 */
export function movedTo(pathname: string): string | undefined {
	const form = pathname.match(/^(.+)\.(md|txt)$/)
	if (!form) return movedPage(pathname.replace(/(\/index\.html|\/)$/, ""))
	const target = movedPage(form[1]!.replace(/\/index$/, ""))
	if (!target || target.startsWith("https:")) return target
	const page = target.replace(/#.*$/, "").replace(/\/$/, "")
	return `${page || "/index"}.${form[2]}`
}
