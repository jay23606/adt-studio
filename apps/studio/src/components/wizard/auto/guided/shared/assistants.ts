import { msg } from "@lingui/core/macro"
import type { MessageDescriptor } from "@lingui/core"
import { ASSISTANT_IDS, type AssistantId } from "@/hooks/use-assistant-prefs"

/** A picture of the assistant: one of the poses, or the small head-and-hat avatar. */
export type AssistantArt = "hello" | "reading" | "thinking" | "celebrate" | "avatar"

export interface AssistantOption {
  id: AssistantId
  /** What the picker calls it. */
  label: MessageDescriptor
  /** One line on its look, for the picker's tooltip and screen readers. */
  look: MessageDescriptor
}

const LABELS: Record<AssistantId, Omit<AssistantOption, "id">> = {
  wizard: { label: msg`Classic`, look: msg`The blue book with the star wand` },
  emo: { label: msg`Emo`, look: msg`Purple, with a fringe over one eye` },
  athletic: { label: msg`Athletic`, look: msg`Orange, with a sweatband and a whistle` },
  nerdy: { label: msg`Nerdy`, look: msg`Green, with round glasses and a test tube` },
  sweet: { label: msg`Sweet`, look: msg`Pink, with hearts and a bow` },
  zen: { label: msg`Zen`, look: msg`Teal, with leaves, calm` },
  sunny: { label: msg`Sunny`, look: msg`Yellow, with sunglasses` },
  space: { label: msg`Space`, look: msg`Midnight blue, with stars and a helmet` },
  orb: { label: msg`Calm light`, look: msg`No character: a soft light and a neutral name` },
}

/** The choices, in picker order (the classic wizard first, the calm light last). */
export const ASSISTANT_OPTIONS: AssistantOption[] = ASSISTANT_IDS.map((id) => ({ id, ...LABELS[id] }))

/**
 * Where a character's picture lives. The classic wizard keeps today's pictures; every other book
 * has its own folder under public/add-book/assistants. Screens never name a file: they ask here,
 * so the art can be redrawn without touching them. Not for `orb`, which is drawn, not a picture.
 */
export function assistantArt(id: Exclude<AssistantId, "orb">, art: AssistantArt): string {
  return id === "wizard" ? `/add-book/wizard-${art}.png` : `/add-book/assistants/${id}/${art}.webp`
}

/** The picker's entry for `id` (its label and look). */
export function assistantOption(id: AssistantId): AssistantOption {
  return ASSISTANT_OPTIONS.find((option) => option.id === id) ?? ASSISTANT_OPTIONS[0]
}
