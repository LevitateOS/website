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
	digestFile: `${ARCHIVE}.digest`,
	folder: FOLDER,
	size: "125 MB",
	compilerSize: "1.3 GB",
	measured: "14 December 2026",
	bytes: "124,876,288",
	engine: "Podman 6.1.4",
	home: "/var/home/acorn",
	platform: "linux/amd64",
	command: "/bin/sh",
} as const

export const CONTAINER_HAS = [
	{ what: "A shell and busybox", text: "The default command is /bin/sh, with busybox for the everyday tools and musl as the C library." },
	{ what: "Recipe and its catalog", text: "The package manager and the recipe collection of our systems, without its 1.3 GB compiler image. Recipe installs ready-made programs in the container; recipes that build from source do not work there yet." },
	{ what: "An ordinary account", text: "The account acorn (uid 1000, home /var/home/acorn) installs programs with Recipe. The container starts in /work as root." },
	{ what: "The CA certificates", text: "Programs in the container can check HTTPS connections from the start." },
	{ what: "Alpine packages", text: "The userland comes from Alpine Linux, the same packages AcornOS is built from." },
] as const

export const CONTAINER_LACKS = [
	{ what: "A second root", text: "There is one root. Nothing is locked, copied or switched to." },
	{ what: "Graphical programs", text: "There is no screen to draw on, so there is no desktop and no window." },
	{ what: "Kernel modules, firmware and boot files", text: "A container runs on the host's kernel and never boots by itself. No init system is started." },
	{ what: "/etc/hosts", text: "The container engine writes this file when it starts a container." },
] as const

/** Building the image, and loading it into Docker or Podman. The Podman commands were run on 14 December 2026; the Docker commands were not. */
export const CONTAINER_COMMANDS = {
	build: ["cargo xtask build container acorn", `cd ${FOLDER}`, `cat ${ARCHIVE}.digest`].join("\n"),
	docker: [`skopeo copy oci-archive:${ARCHIVE} \\`, `  docker-daemon:${TAG}`, `docker run --rm -it ${TAG}`].join("\n"),
	podman: [`podman pull oci-archive:${ARCHIVE}`, `podman tag IMAGE_ID ${TAG}`, `podman run --rm -it ${TAG}`].join("\n"),
	/** A container that keeps running, and a program installed as the account acorn. */
	install: [`podman run -d --init --name acornoci -v acornoci-home:/var/home/acorn ${TAG} sleep infinity`, "podman exec -u acorn acornoci recipe install bat"].join("\n"),
	containerfile: [`FROM ${TAG}`, "COPY report.sh /usr/local/bin/report.sh", 'CMD ["/usr/local/bin/report.sh"]'].join("\n"),
} as const
