import { afterEach, beforeEach, expect, mock, setSystemTime, spyOn, test } from "bun:test"
import { sponsorItems, sponsorsNow } from "./sponsors"

const real = globalThis.fetch
const one = { name: "Runsby", href: "https://runsby.app/?utm_source=levitateos", category: "Linux" }
const answers = (body: unknown, status = 200) => () => Promise.resolve(Response.json(body, { status }))
let now = Date.UTC(2026, 11, 25)

/** What the page shows after cmsfor.app gave this answer. The list is old again each time. */
async function after(answer: () => Promise<Response>) {
	setSystemTime((now += 6 * 60_000))
	const asked = mock(answer)
	globalThis.fetch = asked as unknown as typeof fetch
	const work: Promise<unknown>[] = []
	await sponsorsNow((promise) => void work.push(promise))
	await Promise.all(work)
	return { shown: await sponsorsNow(() => {}), asked: asked.mock.calls.length }
}

beforeEach(() => void spyOn(console, "error").mockImplementation(() => {}))
afterEach(() => {
	globalThis.fetch = real
	setSystemTime()
	mock.restore()
})

test("names and links are escaped", () => {
	const items = sponsorItems([{ name: 'A <b>&</b> "B"', href: 'https://a.example/?a=1&b="2"', category: "<i>x</i>" }])
	expect(items).toBe(
		'<li><a href="https://a.example/?a=1&amp;b=&quot;2&quot;" rel="noopener"><span>A &lt;b&gt;&amp;&lt;/b&gt; &quot;B&quot;</span> <small>&lt;i&gt;x&lt;/i&gt;</small></a></li>',
	)
	expect(sponsorItems([])).toBe("")
})

test("a wrong answer shows nothing, and never takes away a good list", async () => {
	const wrong = [
		answers({ sponsors: [{ ...one, href: "javascript:alert(1)" }] }),
		answers({ sponsors: [{ ...one, href: "http://runsby.app" }] }),
		answers({ sponsors: [{ ...one, name: " " }] }),
		answers({ sponsors: "none" }),
		answers({ sponsors: [one] }, 503),
		() => Promise.reject(new Error("too late")),
	]
	for (const answer of wrong) expect((await after(answer)).shown).toEqual([])
	expect(await after(answers({ sponsors: [one] }))).toEqual({ shown: [one], asked: 1 })
	for (const answer of wrong) expect((await after(answer)).shown).toEqual([one])
	expect((await after(answers({ sponsors: [] }))).shown).toEqual([])
})
