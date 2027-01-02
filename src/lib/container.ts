// The image AcornOCI comes as, as the site describes it. The facts come from
// distro/builder/src/container.rs; the published image is used by its version tag.

import { containerReleaseOf } from "./releases"

const ARCHIVE = "acornoci.oci.tar"
const FOLDER = ".artifacts/prepared/acorn/container"

/** The newest released image's version. */
const VERSION = containerReleaseOf().version
const TAG = `ghcr.io/levitateos/acornoci:${VERSION}`

export const CONTAINER = {
	archive: ARCHIVE,
	command: "/bin/sh",
	tag: TAG,
} as const

/** The commands the pages show: the image pulled and started, a program installed, an image of your own, and the image built from source. */
export const CONTAINER_COMMANDS = {
	pull: [`podman pull ${TAG}`, `podman run --rm -it ${TAG}`].join("\n"),
	install: "recipe --system install jq",
	image: [`FROM ${TAG}`, "RUN recipe --system install claude-code", "COPY shop /usr/local/bin/shop", 'CMD ["shop"]'].join("\n"),
	run: "podman run -d --name shop -e ANTHROPIC_API_KEY my-shop",
	build: [
		"cargo xtask build container acorn",
		`cd ${FOLDER}`,
		`podman pull oci-archive:${ARCHIVE}`,
		"podman tag IMAGE_ID localhost/acornoci",
		"podman run --rm -it localhost/acornoci",
	].join("\n"),
} as const
