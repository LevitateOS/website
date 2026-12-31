// Build-time feature flags. A flag is on unless its variable is "false":
//
//   PUBLIC_FEATURE_EMBER=false bun run dev
//   PUBLIC_FEATURE_EMBER=false bun run build
//
// The pages of EmberOS live in src/ember and are injected by scripts/ember-feature.ts; a plain build
// includes them, so a plain deploy never drops EmberOS from the live site. Only
// PUBLIC_FEATURE_EMBER=false keeps EmberOS out of the navigation, docs, llms.txt and the deployed
// public assets.
const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {}

const enabledUnlessFalse = (name: string): boolean => env[name] !== "false"

export const FEATURES = {
	ember: enabledUnlessFalse("PUBLIC_FEATURE_EMBER"),
} as const
