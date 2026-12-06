import { useCallback, useState } from "react"
import { setAssistantPrefs, type AssistantId } from "@/hooks/use-assistant-prefs"

/**
 * A pick the person just made: which assistant, and a count that goes up with every pick. The
 * tile and the preview key their one-off reaction (a hop, sparkles, the calm light's glow) on
 * `n`, so it plays once per real pick and never on a re-render, on mount, or when the assistant
 * changes some other way (another window, Add Book's top bar).
 */
export interface Pick {
  id: AssistantId
  n: number
}

/** The pick after `id` is picked. */
export function nextPick(previous: Pick | null, id: AssistantId): Pick {
  return { id, n: (previous?.n ?? 0) + 1 }
}

/** Whether `pick` is a reaction `id` should play (the person just picked it). */
export function reactsTo(pick: Pick | null, id: AssistantId): pick is Pick {
  return pick !== null && pick.id === id
}

/**
 * The picker's state for one screen (Settings → Appearance, the onboarding step): the last pick
 * made here, and `choose`, which saves the assistant and records the pick.
 */
export function useJustPicked() {
  const [pick, setPick] = useState<Pick | null>(null)
  const choose = useCallback((id: AssistantId) => {
    setAssistantPrefs({ assistant: id })
    setPick((previous) => nextPick(previous, id))
  }, [])
  return { pick, choose }
}
