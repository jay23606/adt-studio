import { useEffect, useId, useState } from "react"
import { useLingui } from "@lingui/react/macro"
import { cn } from "@/lib/utils"
import { useAssistantPrefs, type AssistantId } from "@/hooks/use-assistant-prefs"
import { ASSISTANT_OPTIONS, assistantOption } from "../assistants"
import { AssistantTile, type TileSize } from "./AssistantTile"
import { reactsTo, type Pick } from "./useJustPicked"
import { usePreloadPoses } from "./usePreloadPoses"
import "./picker.css"

/** How long after the last pick the live region speaks. */
const ANNOUNCE_MS = 600

/**
 * Pick the assistant: a grid of the characters (and the calm light), each a native radio, so the
 * arrow keys move between them and pick. Saved on this machine; every Add Book screen follows at
 * once. Shared by Settings → Appearance and the onboarding's "Meet your assistant" step, which
 * hold the pick (`useJustPicked`) so the preview beside it can react too.
 *
 * A polite live region says who was picked, only after the person picks (not on load), and only
 * once they stop (ANNOUNCE_MS after the last pick), so arrowing across the tiles isn't read out
 * tile by tile. Colours
 * follow `--ap-accent` / `--ap-accent-soft` / `--ap-accent-fg` (the brand blue by default; the
 * onboarding sets its own accent).
 */
export function AssistantPicker({
  label,
  pick,
  onPick,
  size = "regular",
  className,
}: {
  label: string
  pick: Pick | null
  onPick: (id: AssistantId) => void
  size?: TileSize
  className?: string
}) {
  const { t, i18n } = useLingui()
  const [prefs] = useAssistantPrefs()
  const group = useId()
  usePreloadPoses()
  const picked = pick ? i18n._(assistantOption(pick.id).label) : null
  const [said, setSaid] = useState("")
  useEffect(() => {
    if (!picked) return
    const timer = setTimeout(() => setSaid(t`${picked} is now your assistant.`), ANNOUNCE_MS)
    return () => clearTimeout(timer)
  }, [picked, pick?.n, t])
  return (
    <div className={cn("ap-picker", className)}>
      <div role="radiogroup" aria-label={label} className={cn("grid grid-cols-3", size === "compact" ? "gap-2" : "gap-2.5")}>
        {ASSISTANT_OPTIONS.map((option, index) => (
          <div key={option.id} className="ap-tile-in" style={{ animationDelay: `${index * 35}ms` }}>
            <AssistantTile
              option={option}
              group={group}
              selected={prefs.assistant === option.id}
              reaction={reactsTo(pick, option.id) ? pick.n : null}
              size={size}
              onPick={onPick}
            />
          </div>
        ))}
      </div>
      <p aria-live="polite" className="sr-only">
        {said}
      </p>
    </div>
  )
}
