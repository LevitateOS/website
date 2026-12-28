// The image AcornOCI comes as, as the site describes it. The facts come from
// distro/builder/src/container.rs; the size is the measured archive size, which leaves out the compiler image.
// Once an AcornOS release manifest carries the container entry, the published image is used by its version tag.

import { sourceOf } from "./flavor"
import { containerReleaseOf } from "./releases"

const ARCHIVE = "acornoci.oci.tar"
const FOLDER = ".artifacts/prepared/acorn/container"

/** The newest released image's version; before the first release, the one in the source it is built from. */
const VERSION = containerReleaseOf()?.version ?? sourceOf("acornoci").osVersion
const TAG = `ghcr.io/levitateos/acornoci:${VERSION}`

export const CONTAINER = {
	archive: ARCHIVE,
	size: "148 MB",
	compilerSize: "1.3 GB",
	measured: "15 December 2026",
	engine: "Podman 6.1.4",
	home: "/var/home/acorn",
	command: "/bin/sh",
	tag: TAG,
	version: VERSION,
} as const

/** The commands the pages show: the agent started in a container, a team's own image, and building and starting the image. The Podman commands were run on 14 December 2026; the Docker commands were not, so no page shows them. */
export const CONTAINER_COMMANDS = {
	agent: ["podman run -it -u acorn \\", `    -v acorn-home:${CONTAINER.home} ${TAG} sh -l`, "recipe install codex", "codex"].join("\n"),
	pull: ["podman pull ghcr.io/levitateos/acornoci:" + VERSION, `podman run -it -u acorn -v acorn-home:${CONTAINER.home} ${TAG} sh -l`].join("\n"),
	team: [`FROM ${TAG}`, "COPY report.sh /usr/local/bin/report.sh"].join("\n"),
	build: [
		"cargo xtask build container acorn",
		`cd ${FOLDER}`,
		`podman pull oci-archive:${ARCHIVE}`,
		"podman tag IMAGE_ID localhost/acornoci",
		"podman run --rm -it localhost/acornoci",
	].join("\n"),
} as const
