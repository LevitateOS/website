// Build-time feature flags. A flag is off unless its variable is "true":
//
//   PUBLIC_FEATURE_EMBER=true bun run dev
//   PUBLIC_FEATURE_EMBER=true bun run build
//
// EmberOS is finished but not announced yet. Its pages live in src/ember and are injected
// by scripts/ember-feature.ts only when this flag is on; the flag also keeps EmberOS out
// of the navigation, downloads, docs, llms.txt and the deployed public assets.
const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {}

const enabled = (name: string): boolean => env[name] === "true"

export const FEATURES = {
	ember: enabled("PUBLIC_FEATURE_EMBER"),
} as const
