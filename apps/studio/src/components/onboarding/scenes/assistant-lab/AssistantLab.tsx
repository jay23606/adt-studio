import { useState } from "react"
import type { AssistantId } from "@/hooks/use-assistant-prefs"
import { DevToolbar, useLabParams, type LabControl } from "./DevToolbar"
import { BACKDROPS, type Backdrop } from "@/components/wizard/auto/guided/shared/AssistantPicker/AssistantSpotlight"
import { BUBBLE_SHAPES, BUBBLE_STYLES, type BubbleShape, type BubbleStyle } from "@/components/wizard/auto/guided/shared/AssistantPicker/SpotBubble"
import { VARIANTS } from "./variants"

type Char = Exclude<AssistantId, "orb">
const CASTS: Record<string, Char[]> = {
  /** The final eight. */
  all: ["wizard", "nerdy", "emo", "rocker", "singer", "skater", "painter", "pirate"],
}

const CONTROLS: LabControl[] = [
  { key: "variant", label: "Picker", options: VARIANTS.map((v) => ({ value: v.id, label: v.name })), cycle: true },
  { key: "shape", label: "Bubble shape", options: BUBBLE_SHAPES.map((b) => ({ value: b, label: b })), cycle: true },
  { key: "bubble", label: "Bubble look", options: BUBBLE_STYLES.map((b) => ({ value: b, label: b })), cycle: true },
  { key: "cast", label: "Cast", options: [{ value: "all", label: "All 8" }] },
  { key: "backdrop", label: "Background", options: BACKDROPS.map((b) => ({ value: b, label: b })), cycle: true },
]

/**
 * Dev-only lab for the "Meet your assistant" step: flips between picker layouts (bookshelf and
 * character-select families) and cast sizes. Open /onboarding?lab=assistant in a dev build.
 */
export default function AssistantLab() {
  const [values, set] = useLabParams(CONTROLS)
  const [run, setRun] = useState(0)
  const variant = VARIANTS.find((v) => v.id === values.variant) ?? VARIANTS[0]
  const Variant = variant.Component
  return (
    <>
      <Variant key={`${values.variant}-${values.cast}-${run}`} cast={CASTS[values.cast]} backdrop={values.backdrop as Backdrop} bubble={values.bubble as BubbleStyle} shape={values.shape as BubbleShape} />
      <DevToolbar controls={CONTROLS} values={values} onChange={set} actions={[{ key: "restart", label: "Restart", onClick: () => setRun((r) => r + 1) }]} />
    </>
  )
}
