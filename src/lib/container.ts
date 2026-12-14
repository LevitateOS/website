// The image AcornOCI comes as, as the site describes it. The facts come from
// distro/builder/src/container.rs; the size is measured on the image built on the date below, which leaves out the compiler image.
// Nothing is published: there is no registry image, and the site never shows a command that pulls one.

import { sourceOf } from "./flavor"

const ARCHIVE = "acornoci.oci.tar"
const FOLDER = ".artifacts/prepared/acorn/container"

/** The build labels the image with the version in the source it is built from. */
const TAG = `acornoci:${sourceOf("acornoci").osVersion}`

export const CONTAINER = {
	archive: ARCHIVE,
	size: "125 MB",
	compilerSize: "1.3 GB",
	measured: "14 December 2026",
	engine: "Podman 6.1.4",
	home: "/var/home/acorn",
	command: "/bin/sh",
} as const

/** The commands the pages show: the agent started in a container, a team's own image, and building and starting the image. The Podman commands were run on 14 December 2026; the Docker commands were not, so no page shows them. */
export const CONTAINER_COMMANDS = {
	agent: ["podman run -it -u acorn \\", `    -v acorn-home:${CONTAINER.home} ${TAG} sh -l`, "recipe install codex", "codex"].join("\n"),
	team: [`FROM ${TAG}`, "COPY report.sh /usr/local/bin/report.sh"].join("\n"),
	build: [
		"cargo xtask build container acorn",
		`cd ${FOLDER}`,
		`podman pull oci-archive:${ARCHIVE}`,
		`podman tag IMAGE_ID ${TAG}`,
		`podman run --rm -it ${TAG}`,
	].join("\n"),
} as const
