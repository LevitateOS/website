// What a system needs to run, in the words the pages use. The numbers come from the docs content.
import { HARDWARE, ramFor } from "@levitate/docs-content/pages"
import { sourceOf, type SystemId } from "./flavor"

/** The memory a system needs: 4 GB, and 8 GB when it runs a desktop. */
export function memoryOf(system: SystemId): string {
	const ram = ramFor(sourceOf(system).profile)
	return ram.match(/\((\d+ GB)/)?.[1] ?? ram
}

export const DISK = HARDWARE.disk
