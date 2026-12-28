import { rename, rm } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { defineConfig } from "astro/config"
import type { AstroIntegration } from "astro"
import tailwindcss from "@tailwindcss/vite"
import sitemap from "@astrojs/sitemap"
import { markdownPages } from "./scripts/markdown-integration"
import { emberFeature } from "./scripts/ember-feature"
import { docsNav } from "@levitate/docs-content"

const site = "https://levitateos.org"

/** Docs pages that are shared by every flavour (their nav item is not a distro page). */
const sharedSlugs = new Set(docsNav.flatMap((section) => section.items.filter((item) => !item.distro).map((item) => item.slug)))

/** The non-default flavours whose 404 has to move from `<flavor>/404/index.html` to `<flavor>/404.html`.
 * EmberOS's copy is moved by scripts/ember-feature.ts, which builds it unless PUBLIC_FEATURE_EMBER=false. */
const secondaryFlavors = ["acornoci", "acorn"] as const

/** Whether the sitemap should list a page: only canonical, indexable URLs, not stubs or secondary copies of shared pages. */
function listed(page: string): boolean {
	const { pathname } = new URL(page)
	if (pathname === "/docs/") return false
	const secondary = /^\/(acornoci|acorn|ember)(\/.*)$/.exec(pathname)
	if (!secondary) return true
	const rest = secondary[2]!
	if (["/404/", "/docs/", "/privacy/", "/licenses/", "/recipe/", "/security/channel/", "/systems/"].includes(rest)) return false
	// AcornOCI's notes have no copy at the root, so its pages are the canonical ones.
	if (rest.startsWith("/releases/")) return rest.startsWith("/releases/acornoci/")
	const slug = /^\/docs\/([^/]+)\/$/.exec(rest)?.[1]
	return !(slug && sharedSlugs.has(slug))
}

/** Astro writes only the root 404 as `404.html`; Cloudflare Pages serves the nearest `404.html`
 * up the directory tree, so each secondary flavour's 404 has to move from `<flavor>/404/index.html`. */
const flavorNotFound: AstroIntegration = {
	name: "flavor-404",
	hooks: {
		"astro:build:done": async ({ dir }) => {
			const root = fileURLToPath(dir)
			for (const flavor of secondaryFlavors) {
				await rename(`${root}${flavor}/404/index.html`, `${root}${flavor}/404.html`)
				await rm(`${root}${flavor}/404`, { recursive: true })
			}
		},
	},
}

export default defineConfig({
	site,
	output: "static",

	integrations: [sitemap({ filter: listed }), flavorNotFound, emberFeature, markdownPages(site)],

	vite: {
		// Tailwind resolves its own copy of vite, so its plugin type differs from Astro's.
		plugins: [tailwindcss() as never],
		// Workspace package resolution
		ssr: {
			noExternal: ["@levitate/docs-content"],
		},
	},
})
