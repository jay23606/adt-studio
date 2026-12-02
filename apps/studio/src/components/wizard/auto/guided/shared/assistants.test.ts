import { existsSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it, vi } from "vitest"

vi.mock("@lingui/core/macro", () => ({ msg: (strings: TemplateStringsArray) => ({ id: strings.join("") }) }))

import { ASSISTANT_OPTIONS, assistantArt, type AssistantArt } from "./assistants"

const PUBLIC = join(__dirname, "../../../../../../public")
const ART: AssistantArt[] = ["hello", "reading", "thinking", "celebrate", "avatar"]

describe("assistant pictures", () => {
  it("every character has every picture the screens ask for", () => {
    const missing = ASSISTANT_OPTIONS.flatMap((option) =>
      option.id === "orb" ? [] : ART.map((art) => assistantArt(option.id, art)).filter((src) => !existsSync(join(PUBLIC, src))),
    )
    expect(missing).toEqual([])
  })
})
