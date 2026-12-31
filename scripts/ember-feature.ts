// The EmberOS flavour follows FEATURES.ember (src/lib/features.ts): on unless PUBLIC_FEATURE_EMBER=false.
// Its pages live in src/ember, outside Astro's file router, so a build with the flag off never writes
// them. With the flag on this integration injects the routes; with it off it removes the Ember-only files that public/ would otherwise copy into dist/.
import { rename, rm } from "node:fs/promises"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import type { AstroIntegration } from "astro"
import { FEATURES } from "../src/lib/features"

/** Every route of the /ember flavour, as Astro file-router patterns. */
const routes = [
	{ pattern: "/ember", entrypoint: "./src/ember/index.astro" },
	{ pattern: "/ember/404", entrypoint: "./src/ember/404.astro" },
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
	"og/download-ember.png",
	"og/ember.png",
	"photos/ember",
	"screenshots/ember",
]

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
		},
	},
}
