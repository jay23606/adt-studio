import type { CSSProperties } from "react"
import { useLingui } from "@lingui/react"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"
import type { AssistantId } from "@/hooks/use-assistant-prefs"
import { assistantArt, type AssistantOption } from "../assistants"
import { Orb } from "../Orb"
import { SparkleBurst } from "./SparkleBurst"

export type TileSize = "regular" | "compact"

const ART: Record<TileSize, number> = { regular: 64, compact: 50 }

/**
 * One choice in the picker: a native radio (arrow keys move and pick) in a card with the
 * character's head. On hover it tilts up toward the pointer; when the person picks it, it hops
 * (squash and stretch), throws a few stars and pops its check (`reaction`, the pick's count, so it
 * plays once per pick). The calm light only lifts and glows: no confetti in serious mode.
 * All of it is in picker.css, off with reduced motion.
 */
export function AssistantTile({
  option,
  group,
  selected,
  reaction,
  size,
  onPick,
}: {
  option: AssistantOption
  /** The radio group's name. */
  group: string
  selected: boolean
  /** The count of the pick that just chose this tile, or null. */
  reaction: number | null
  size: TileSize
  onPick: (id: AssistantId) => void
}) {
  const { i18n } = useLingui()
  const look = i18n._(option.look)
  const art = ART[size]
  const orb = option.id === "orb"
  const reacting = reaction !== null
  return (
    <label
      title={look}
      data-selected={selected || undefined}
      data-orb={orb || undefined}
      className={cn(
        "ap-tile group relative flex cursor-pointer flex-col items-center rounded-xl bg-card text-center",
        size === "compact" ? "gap-0.5 px-1.5 pb-1.5 pt-2" : "gap-1 px-2 pb-2 pt-2.5",
      )}
    >
      <input
        type="radio"
        name={group}
        value={option.id}
        checked={selected}
        onChange={() => onPick(option.id)}
        aria-description={look}
        className="sr-only"
      />
      <span aria-hidden className="ap-tile-art relative grid place-items-center" style={{ width: art, height: art } as CSSProperties}>
        {/* Keyed by the pick: a new pick remounts it, so the hop plays once and never on a re-render. */}
        <span key={reaction ?? "rest"} data-react={reacting || undefined} className="ap-tile-hop grid size-full place-items-center">
          {option.id === "orb" ? (
            <>
              {reacting && <span className="ap-glow" />}
              <Orb size={Math.round(art * 0.64)} still />
            </>
          ) : (
            <img src={assistantArt(option.id, "avatar")} alt="" draggable={false} className="size-full select-none object-contain" />
          )}
        </span>
        {reacting && !orb && <SparkleBurst key={`burst-${reaction}`} count={8} reach={art * 0.78} size={size === "compact" ? 9 : 11} />}
      </span>
      <span className={cn("max-w-full truncate font-semibold transition-colors duration-200", size === "compact" ? "text-[12.5px]" : "text-[13px]", selected ? "text-[var(--ap-accent-fg)]" : "text-foreground")}>
        {i18n._(option.label)}
      </span>
      {selected && (
        <span key={reaction ?? "rest"} aria-hidden data-react={reacting || undefined} className="ap-check absolute right-1.5 top-1.5 grid size-4 place-items-center rounded-full bg-[var(--ap-accent)] text-white">
          <Check className="size-[10px]" strokeWidth={3} />
        </span>
      )}
    </label>
  )
}
