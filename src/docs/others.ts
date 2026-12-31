// Our systems beside NixOS, Fedora and Arch, for the comparison page: the table and the two lists of the page
// "How We Compare" of @levitate/docs-content.
import { plainText, type ListItem, type RichText, type TableBlock } from "@levitate/docs-content"
import { take } from "./compose"

const table = take("how-we-compare", "What Matters When an AI Runs It").content.find((block) => block.type === "table")
if (!table) throw new Error('src/docs: "How We Compare" has no table')
export const OTHERS_TABLE: TableBlock = table

const textOf = (item: string | RichText | ListItem) => (typeof item === "string" || Array.isArray(item) ? item : item.text)
const listOf = (title: string) => take("how-we-compare", title).content.flatMap((block) => (block.type === "list" ? block.items.map(textOf) : []))

export const BETTER_HERE = listOf("Where LevitateOS Is Better for This")
export const BETTER_THERE = listOf("Where Other Systems Are Better").filter((item) => !plainText(item).startsWith("They've been tested by"))
