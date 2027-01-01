// Plays a film where its picture is. A play button is a link to the film's file, so it also works without this script.
// [data-film-box] holds the picture and the links ([data-film]); data-from is the second the film starts at.
const takeAway = (box: Element) => {
	box.querySelector("video")?.remove()
	box.classList.remove("film--on")
}

document.addEventListener("click", (event) => {
	if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
	const target = event.target as Element
	const closer = target.closest("[data-film-close]")
	const link = target.closest<HTMLAnchorElement>("a[data-film]")
	const box = (closer ?? link)?.closest("[data-film-box]")
	if (!box) return
	if (closer) {
		takeAway(box)
		box.querySelectorAll<HTMLElement>("a[data-film]").forEach((a) => a.offsetParent && a.focus({ preventScroll: true }))
		return
	}
	event.preventDefault()
	const film = document.createElement("video")
	film.controls = true
	film.playsInline = true
	film.src = link!.href
	film.currentTime = Number(link!.dataset.from ?? 0)
	film.setAttribute("aria-label", link!.dataset.film!)
	// One film at a time. At its end the picture comes back.
	film.addEventListener("play", () => document.querySelectorAll("video").forEach((other) => other !== film && other.pause()))
	film.addEventListener("ended", () => !document.fullscreenElement && takeAway(box))
	takeAway(box)
	box.querySelector("[data-film-screen]")!.append(film)
	box.classList.add("film--on")
	film.focus({ preventScroll: true })
	film.scrollIntoView({ block: "nearest" })
	film.play().catch(() => {}) // Refused: the browser's own controls are there.
})
