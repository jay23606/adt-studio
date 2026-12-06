import { describe, expect, it } from "vitest"
import { nextPick, reactsTo } from "./useJustPicked"

describe("the pick a reaction plays for", () => {
  it("counts every pick, so each one mounts a fresh reaction", () => {
    const first = nextPick(null, "emo")
    expect(first).toEqual({ id: "emo", n: 1 })
    const second = nextPick(first, "orb")
    expect(second).toEqual({ id: "orb", n: 2 })
    expect(nextPick(second, "emo")).toEqual({ id: "emo", n: 3 })
  })

  it("reacts only for the assistant just picked here", () => {
    expect(reactsTo(null, "wizard")).toBe(false)
    const pick = nextPick(null, "space")
    expect(reactsTo(pick, "space")).toBe(true)
    expect(reactsTo(pick, "wizard")).toBe(false)
  })
})
