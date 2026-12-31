// The addresses of the old site lead to their new place (src/lib/moved.ts). Content negotiation: `Accept: text/markdown`
// gets the page's generated Markdown. The home pages get their sponsors (src/lib/sponsors.ts); everything else is untouched.
// Pages Functions run before static assets are served; `public/_routes.json` keeps asset paths out of it.
import { movedTo } from "../src/lib/moved"
import { sponsorItems, sponsorsNow } from "../src/lib/sponsors"

interface Context {
	request: Request
	env: { ASSETS: { fetch(input: Request | URL | string): Promise<Response> } }
	next(input?: Request): Promise<Response>
	waitUntil(work: Promise<unknown>): void
}

/** The pages whose footer has a place for the sponsors: the home page of each system (HomeLayout.astro). */
const HOME_PAGES = new Set(["/", "/ember/", "/acornoci/", "/acorn/"])

/** A home page with the sponsors of this moment in its footer, or without that part when there are none. */
async function homePage(context: Context): Promise<Response> {
	const sponsors = sponsorsNow((work) => context.waitUntil(work))
	// The file's ETag says nothing about the sponsors, so the browser's copy is never confirmed as current.
	const asked = new Headers(context.request.headers)
	asked.delete("If-None-Match")
	asked.delete("If-Modified-Since")
	const page = await context.next(new Request(context.request, { headers: asked }))
	const headers = new Headers(page.headers)
	headers.delete("ETag")
	// The page streams on: only its last part, the footer, waits for the list.
	return new HTMLRewriter()
		.on("[data-sponsors]", {
			async element(part) {
				if ((await sponsors).length) part.removeAttribute("hidden")
				else part.remove()
			},
		})
		.on("[data-sponsors] ul", {
			async element(list) {
				list.setInnerContent(sponsorItems(await sponsors), { html: true })
			},
		})
		.transform(new Response(page.body, { status: page.status, statusText: page.statusText, headers }))
}

/** The q-value of a media type in an Accept header, 0 when absent (wildcards are ignored). */
function quality(accept: string, type: string): number {
	for (const part of accept.split(",")) {
		const [name, ...params] = part.trim().split(";")
		if (name!.trim().toLowerCase() !== type) continue
		const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="))
		const value = q ? Number(q.slice(2)) : 1
		return Number.isFinite(value) ? value : 0
	}
	return 0
}

function wantsMarkdown(accept: string): boolean {
	const markdown = quality(accept, "text/markdown")
	return markdown > 0 && markdown >= quality(accept, "text/html")
}

/** The Markdown asset of a page path (`/` -> `/index.md`, `/x/` or `/x` -> `/x.md`), or undefined for anything that is not a page. */
function markdownPath(pathname: string): string | undefined {
	if (pathname.endsWith("/index.html")) pathname = pathname.slice(0, -"index.html".length)
	if (pathname === "/") return "/index.md"
	if (pathname.endsWith("/")) return `${pathname.slice(0, -1)}.md`
	const last = pathname.slice(pathname.lastIndexOf("/") + 1)
	return last.includes(".") ? undefined : `${pathname}.md`
}

export async function onRequest(context: Context): Promise<Response> {
	const { request } = context
	const url = new URL(request.url)
	// Redirect www to the canonical apex host so pages and /_a/t.js never duplicate or 404 on www.
	if (url.hostname === "www.levitateos.org") {
		url.hostname = "levitateos.org"
		return Response.redirect(url.toString(), 301)
	}
	// The EmberOS flavour is behind a build-time flag (src/lib/features.ts). A deployment
	// without it has no /ember pages; answer those paths here too, so a page from an earlier
	// deployment that Cloudflare still has cached cannot keep serving after the flag is off.
	if (url.pathname === "/ember" || url.pathname.startsWith("/ember/")) {
		const asset = await context.env.ASSETS.fetch(new URL("/ember/index.html", url))
		if (asset.status !== 200) {
			return new Response(request.method === "HEAD" ? null : "Not found", {
				status: 404,
				headers: { "Cache-Control": "no-store" },
			})
		}
	}
	if (request.method !== "GET" && request.method !== "HEAD") return context.next()
	const moved = movedTo(url.pathname)
	if (moved) {
		const target = new URL(moved, url)
		if (!target.search && target.origin === url.origin) target.search = url.search
		return Response.redirect(target.toString(), 301)
	}
	// The old form of a Markdown URL, `/x/index.md`, is served from `/x.md`; other `.md` files are plain static files.
	const old = url.pathname.endsWith("/index.md") && url.pathname !== "/index.md"
	const path = old ? `${url.pathname.slice(0, -"/index.md".length)}.md` : markdownPath(url.pathname)
	if (!path) return context.next()

	if (old || wantsMarkdown(request.headers.get("Accept") ?? "")) {
		const asset = await context.env.ASSETS.fetch(new URL(path, url))
		if (asset.status === 200) {
			const headers = new Headers(asset.headers)
			headers.set("Content-Type", "text/markdown; charset=utf-8")
			headers.set("Vary", "Accept")
			return new Response(request.method === "HEAD" ? null : asset.body, { status: 200, headers })
		}
	}

	const response = HOME_PAGES.has(url.pathname) && request.method === "GET" ? await homePage(context) : await context.next()
	// Caches must not mix the HTML and Markdown forms of one URL.
	const headers = new Headers(response.headers)
	headers.append("Vary", "Accept")
	return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
}
