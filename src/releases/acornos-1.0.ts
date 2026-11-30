import type { ReleaseNotes } from "./types"

export const notes: ReleaseNotes = {
	os: "acornos",
	version: "1.0",
	what: [
		"AcornOS is an independent operating system whose userland is built from Alpine Linux 3.24 APK packages, pairing musl, OpenRC, and busybox. Its kernel is built from pinned upstream source, and the installer, rec* tools, A/B booting, and Recipe are all our own.",
		"1.0 is our first public preview. It is built for early testers who want to try the system and report issues, not yet for a primary machine you depend on.",
	],
	contents: [
		"A live x86_64 UEFI ISO that boots straight into the split install screen: a root terminal beside the installation guide.",
		"Interactive install helpers (`disk-plan`, `base-system`, `system-setup`) alongside the manual tools (`recpart`, `recstrap`, `recfstab`, `recsetup`).",
		"The minimal base system: kernel, OpenRC, busybox, the rec* tools, and Recipe.",
		"Default software is not baked onto the ISO. It downloads during setup from this release's signed parts: LXQt and its apps, Firefox, audio, networking, printing, fonts, and the desktop utilities. The installer verifies the release signature and every part's hash before installing.",
	],
	install: [
		"Download the ISO, verify its SHA-512 checksum below, and flash it to a USB drive.",
		"Boot from the USB drive in UEFI mode with Secure Boot disabled.",
		"Connect to a network (the live environment runs NetworkManager). Installing offline? Download the release parts ahead of time and pass their folder with `--parts-from DIR`.",
		"Follow the guide on the install screen: partition the disk (two A/B roots by default, or mutable single-root by explicit choice), extract the base system, write fstab, configure the system, and install boot entries.",
		"Reboot into the installed system and sign in at the login screen.",
	],
	tested: [
		"Verified in virtual machines under libvirt: ISO builds, installed desktop boot, A/B and mutable installs, and an update from 1.0 to 1.1 through a signed release channel.",
		"Not yet verified on bare-metal hardware.",
	],
	limits: [
		"Preview release: expect rough edges.",
		"x86_64 and UEFI only, with Secure Boot disabled (boot binaries are unsigned).",
		"No disk encryption yet.",
		"Tested in virtual machines only. Real-hardware Wi-Fi, GPU drivers, suspend, and laptop audio are unverified.",
		"NVIDIA GPUs use the open-source nouveau driver only.",
		"No Bluetooth audio yet.",
		"LXQt ships in English only.",
		"AcornOS uses musl: binaries linked against glibc, such as Steam, do not run natively.",
		"Installing the default desktop requires a network connection or pre-downloaded release parts (`--parts-from DIR`).",
	],
}
