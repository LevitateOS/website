// Plays a film where its picture is. A play button is a link to the film's file, so it also works without this script.
// The picture stays in view until the film shows its first frame: an empty video is a grey box.
// [data-film-box] holds the picture and the links ([data-film]); data-from is the second the film starts at.
const takeAway = (box: Element) => {
	box.querySelector("[data-film-screen] video")?.remove()
	box.classList.remove("film--on", "film--loading")
	box.dispatchEvent(new Event("film-away"))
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
	if (box.classList.contains("film--loading")) return
	const from = Number(link!.dataset.from ?? 0)
	const film = document.createElement("video")
	film.controls = true
	film.playsInline = true
	film.src = link!.href
	film.currentTime = from
	film.setAttribute("aria-label", link!.dataset.film!)
	// One film at a time. At its end the picture comes back.
	film.addEventListener("play", () => document.querySelectorAll("video").forEach((other) => other !== film && other.pause()))
	film.addEventListener("ended", () => !document.fullscreenElement && takeAway(box))
	takeAway(box)
	box.querySelector("[data-film-screen]")!.append(film)
	box.classList.add("film--loading")
	const show = () => {
		if (!film.isConnected) return
		box.classList.remove("film--loading")
		box.classList.add("film--on")
	}
	// The frame that is on the screen, and not one from before the jump to data-from.
	const onFrame = (_: number, frame: VideoFrameCallbackMetadata) => (frame.mediaTime < from - 1 ? film.requestVideoFrameCallback(onFrame) : show())
	if ("requestVideoFrameCallback" in film) film.requestVideoFrameCallback(onFrame)
	film.addEventListener("playing", () => setTimeout(show, 300), { once: true })
	film.addEventListener("error", show)
	film.focus({ preventScroll: true })
	film.scrollIntoView({ block: "nearest" })
	film.play().catch(show) // Refused: the browser's own controls are there.
})
