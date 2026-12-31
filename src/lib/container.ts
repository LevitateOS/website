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
	home: "/var/home/acorn",
	command: "/bin/sh",
	tag: TAG,
} as const

/** The commands the pages show: the agent started in a container, the image pulled and started, a team's own image, and the image built from source. */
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
