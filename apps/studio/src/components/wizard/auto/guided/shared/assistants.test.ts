import { existsSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it, vi } from "vitest"

vi.mock("@lingui/core/macro", () => ({ msg: (strings: TemplateStringsArray) => ({ id: strings.join("") }) }))

import { ASSISTANT_OPTIONS, assistantArt, assistantScene, type AssistantArt, type AssistantScene } from "./assistants"

const PUBLIC = join(__dirname, "../../../../../../public")
const ART: AssistantArt[] = ["hello", "reading", "thinking", "celebrate", "avatar"]

describe("assistant pictures", () => {
  it("every character has every picture the screens ask for", () => {
    const missing = ASSISTANT_OPTIONS.flatMap((option) =>
      option.id === "orb" ? [] : ART.map((art) => assistantArt(option.id, art)).filter((src) => !existsSync(join(PUBLIC, src))),
    )
    expect(missing).toEqual([])
  })

  it("every scene a character has is on disk", () => {
    const SCENES: AssistantScene[] = ["scan", "step-read", "step-check", "step-create"]
    const missing = ASSISTANT_OPTIONS.flatMap((option) =>
      SCENES.map((scene) => assistantScene(option.id, scene)).filter((src): src is string => src !== null && !existsSync(join(PUBLIC, src))),
    )
    expect(missing).toEqual([])
  })

  it("the characters with scan art have scenes, the others do not yet", () => {
    for (const id of ["wizard", "nerdy", "emo"] as const) expect(assistantScene(id, "scan")).not.toBeNull()
    for (const id of ["rocker", "singer", "skater", "painter", "pirate", "orb"] as const) expect(assistantScene(id, "step-read")).toBeNull()
  })
})
