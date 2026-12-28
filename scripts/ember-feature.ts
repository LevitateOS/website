// The EmberOS flavour follows FEATURES.ember (src/lib/features.ts): on unless PUBLIC_FEATURE_EMBER=false.
// Its pages live in src/ember, outside Astro's file router, so a build with the flag off never writes
// them. With the flag on this integration injects the routes and adds the /ember redirects; with
// it off it removes the Ember-only files that public/ would otherwise copy into dist/.
import { appendFile, rename, rm } from "node:fs/promises"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import type { AstroIntegration } from "astro"
import { FEATURES } from "../src/lib/features"

/** Every route of the /ember flavour, as Astro file-router patterns. */
const routes = [
	{ pattern: "/ember", entrypoint: "./src/ember/index.astro" },
	{ pattern: "/ember/404", entrypoint: "./src/ember/404.astro" },
	{ pattern: "/ember/docs", entrypoint: "./src/ember/docs/index.astro" },
	{ pattern: "/ember/docs/[slug]", entrypoint: "./src/ember/docs/[slug].astro" },
	{ pattern: "/ember/download", entrypoint: "./src/ember/download.astro" },
	{ pattern: "/ember/licenses", entrypoint: "./src/ember/licenses.astro" },
	{ pattern: "/ember/privacy", entrypoint: "./src/ember/privacy.astro" },
	{ pattern: "/ember/recipe", entrypoint: "./src/ember/recipe.astro" },
	{ pattern: "/ember/releases/emberos/[version]", entrypoint: "./src/ember/releases/emberos/[version].astro" },
	{ pattern: "/ember/security/channel", entrypoint: "./src/ember/security/channel.astro" },
	{ pattern: "/ember/systems", entrypoint: "./src/ember/systems.astro" },
	{ pattern: "/ember/tools", entrypoint: "./src/ember/tools/index.astro" },
	{ pattern: "/ember/tools/[tool]", entrypoint: "./src/ember/tools/[tool].astro" },
]

/** Files under public/ that only the EmberOS flavour uses. */
const assets = [
	"apple-touch-icon-ember.png",
	"brand/ember-ink.svg",
	"brand/ember-lockup-ink.svg",
	"brand/ember-lockup-paper.svg",
	"brand/ember-micro-ink.svg",
	"brand/ember-micro-paper.svg",
	"brand/ember-paper.svg",
	"favicon-ember.ico",
	"favicon-ember.svg",
	"og/docs-ember.png",
	"og/download-ember.png",
	"og/ember.png",
	"og/recipe-ember.png",
	"og/tools-ember.png",
	"photos/ember",
	"screenshots/ember",
]

/** The redirects that only make sense while /ember exists. */
const redirects = [
	"/ember/docs /ember/docs/getting-started/ 301",
	"/ember/docs/ /ember/docs/getting-started/ 301",
	"/ember/docs/acornos-container /ember/docs/acornoci/ 301",
	"/ember/docs/acornos-container/ /ember/docs/acornoci/ 301",
	"/ember/docs/acornos-container.md /ember/docs/acornoci.md 301",
	"/ember/docs/acornos-container.txt /ember/docs/acornoci.txt 301",
	"/docs/ember/* /ember/docs/:splat 301",
].join("\n")

export const emberFeature: AstroIntegration = {
	name: "ember-feature",
	hooks: {
		"astro:config:setup": ({ injectRoute }) => {
			if (!FEATURES.ember) return
			for (const route of routes) injectRoute(route)
		},
		"astro:build:done": async ({ dir }) => {
			const root = fileURLToPath(dir)
			if (!FEATURES.ember) {
				await rm(join(root, "ember"), { recursive: true, force: true })
				await Promise.all(assets.map((path) => rm(join(root, path), { recursive: true, force: true })))
				return
			}
			// Astro writes the flavour 404 as ember/404/index.html; Cloudflare Pages serves
			// the nearest ember/404.html up the directory tree.
			await rename(join(root, "ember/404/index.html"), join(root, "ember/404.html"))
			await rm(join(root, "ember/404"), { recursive: true })
			await appendFile(join(root, "_redirects"), `${redirects}\n`)
		},
	},
}
