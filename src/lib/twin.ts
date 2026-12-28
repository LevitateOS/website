// The same page in another system: where the system tabs and the docs switch take a reader. Not every
// system has every page, so a page without a twin leads to the nearest one that exists.
import { docsStart, hasDocsPage } from "./docs"
import { href, unprefixed, type SystemId } from "./flavor"
import { hasToolPage } from "./tools"

/** The page at `pathname`, which is in `from`'s flavour, as it is in `to`'s flavour. */
export function pageIn(pathname: string, from: SystemId, to: SystemId): string {
	const path = unprefixed(pathname, from)
	if (/^\/404(\/|\.html|$)/.test(path)) return href("/", to)
	if (from === to) return pathname
	// Release notes belong to one system.
	if (path.startsWith("/releases/")) return href("/download/", to)
	// AcornOCI follows no update channel.
	if (path.startsWith("/security/channel") && to === "acornoci") return href("/download/", to)
	// A tool that system lacks leads to its list of tools.
	const tool = path.match(/^\/tools\/([^/]+)/)?.[1]
	if (tool && !hasToolPage(tool, to)) return href("/tools/", to)
	const slug = path.match(/^\/docs\/([^/]+)/)?.[1]
	if (slug && !hasDocsPage(slug, to)) return docsStart(to)
	return href(path, to)
}
