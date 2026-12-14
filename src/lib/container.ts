// The AcornOS container image, as the site describes it. The facts come from
// distro/builder/src/container.rs; the size is that of the image built on the date below.
// Nothing is published: there is no registry image, and the site never shows a command that pulls one.

import { DISTROS } from "@levitate/docs-content/distros"

const ARCHIVE = "acornos-container.oci.tar"
const FOLDER = ".artifacts/prepared/acorn/container"

/** The image is labelled with the AcornOS version in the source it is built from. */
const TAG = `acornos:${DISTROS.find((d) => d.id === "acorn")!.osVersion}`

export const CONTAINER = {
	archive: ARCHIVE,
	digestFile: `${ARCHIVE}.digest`,
	folder: FOLDER,
	size: "1.4 GB",
	compilerSize: "1.3 GB",
	measured: "13 December 2026",
	platform: "linux/amd64",
	command: "/bin/sh",
} as const

export const CONTAINER_HAS = [
	{ what: "A shell and busybox", text: "The default command is /bin/sh, with busybox for the everyday tools and musl as the C library." },
	{ what: "Recipe and its catalog", text: "The same package manager and the same recipes as on the desktop form, with the compiler image it builds software with." },
	{ what: "The CA certificates", text: "Programs in the container can check HTTPS connections from the start." },
	{ what: "The same Alpine packages", text: "It is the base tree the desktop ISO installs, filtered when the image is made." },
] as const

export const CONTAINER_LACKS = [
	{ what: "recab and the second root", text: "A container has one root. There is nothing to lock, copy or boot into." },
	{ what: "The desktop programs", text: "The graphical programs of the desktop form are removed." },
	{ what: "Kernel modules, firmware and boot files", text: "A container runs on the host's kernel and never boots by itself. No init system is started." },
	{ what: "/etc/hosts", text: "The container engine writes this file when it starts a container." },
] as const

/** Building the image, and loading it into Docker or Podman. The import commands are not tested by us yet. */
export const CONTAINER_COMMANDS = {
	build: ["cargo xtask build container acorn", `cd ${FOLDER}`, `cat ${ARCHIVE}.digest`].join("\n"),
	docker: [`skopeo copy oci-archive:${ARCHIVE} \\`, `  docker-daemon:${TAG}`, `docker run --rm -it ${TAG}`].join("\n"),
	podman: [`podman pull oci-archive:${ARCHIVE}`, `podman tag IMAGE_ID ${TAG}`, `podman run --rm -it ${TAG}`].join("\n"),
	containerfile: [`FROM ${TAG}`, "COPY report.sh /usr/local/bin/report.sh", 'CMD ["/usr/local/bin/report.sh"]'].join("\n"),
} as const
