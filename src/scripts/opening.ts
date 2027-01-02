// The moving opening of a page. The still picture is always there first; where the computer and the connection have
// room to spare, a short silent loop that starts on the same picture fades in over it. It rests when it is out of
// view and while a film plays. [data-opening] is the address of the loop, without the ending of its file.
const connection = (navigator as { connection?: { saveData?: boolean; effectiveType?: string; downlink?: number } }).connection
const memory = (navigator as { deviceMemory?: number }).deviceMemory
const room =
	matchMedia("(prefers-reduced-motion: no-preference)").matches &&
	!connection?.saveData &&
	(connection?.effectiveType ?? "4g") === "4g" &&
	(connection?.downlink ?? 10) >= 3 &&
	(memory ?? 8) >= 4 &&
	(navigator.hardwareConcurrency ?? 8) >= 4

const begin = (picture: HTMLImageElement) => {
	const [name, cut] = picture.dataset.opening!.split("|")
	const button = picture.parentElement!.querySelector<HTMLButtonElement>("[data-opening-pause]")!
	const loop = document.createElement("video")
	loop.muted = true
	loop.loop = true
	loop.playsInline = true
	loop.disablePictureInPicture = true
	loop.preload = "auto"
	loop.className = "opening"
	loop.setAttribute("aria-hidden", "true")
	loop.tabIndex = -1
	loop.style.objectPosition = getComputedStyle(picture).objectPosition
	loop.src = `${name}${innerWidth < 700 ? "-960" : ""}-${cut}.mp4`

	let inView = true
	let paused = false
	const stay = () => {
		// Too slow, or not allowed: the still picture stays.
		clearTimeout(late)
		watch.disconnect()
		button.hidden = true
		loop.removeAttribute("src")
		loop.load()
		loop.remove()
	}
	const go = () => {
		if (!loop.isConnected) return
		if (inView && !paused && !picture.closest(".film--on, .film--loading")) loop.play().catch((error: DOMException) => error.name !== "AbortError" && stay())
		else loop.pause()
	}
	const watch = new IntersectionObserver(([entry]) => {
		inView = entry!.isIntersecting
		if (loop.readyState === 4) go()
	})
	const late = setTimeout(stay, 8000)
	loop.addEventListener("error", stay)
	loop.addEventListener("canplaythrough", go, { once: true })
	loop.addEventListener(
		"playing",
		() => {
			clearTimeout(late)
			loop.classList.add("opening--on")
			button.hidden = false
			setTimeout(() => {
				const { totalVideoFrames: all, droppedVideoFrames: dropped } = loop.getVideoPlaybackQuality()
				if (all > 24 && dropped > all / 4) stay()
			}, 4000)
		},
		{ once: true },
	)
	button.addEventListener("click", () => {
		paused = !paused
		button.setAttribute("aria-label", paused ? "Let the picture move" : "Hold the picture still")
		button.classList.toggle("opening-pause--held", paused)
		go()
	})
	picture.closest("[data-film-box]")?.addEventListener("film-away", go)
	picture.after(loop)
	watch.observe(picture)
}

const start = () => document.querySelectorAll<HTMLImageElement>("img[data-opening]").forEach((picture) => picture.decode().then(() => begin(picture), () => {}))
if (room) document.readyState === "complete" ? start() : addEventListener("load", start, { once: true })
export {}
