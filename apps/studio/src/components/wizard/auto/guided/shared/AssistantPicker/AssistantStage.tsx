import { useEffect, useState, type ReactNode } from "react"
import { Trans, useLingui } from "@lingui/react/macro"
import { cn } from "@/lib/utils"
import type { AssistantId } from "@/hooks/use-assistant-prefs"
import { useAssistantName } from "../Assistant"
import { assistantArt, assistantOption } from "../assistants"
import { Orb } from "../Orb"
import { useAssistantId } from "../useSerious"
import { SparkleBurst } from "./SparkleBurst"
import { reactsTo, type Pick } from "./useJustPicked"
import "./picker.css"

/** How long the old assistant takes to leave (picker.css's ap-leave), in ms. */
const LEAVE_MS = 240

interface Shown {
  id: AssistantId
  /** Counts the assistants shown, so each one mounts fresh (and animates in once). */
  k: number
  /** It came in because the person just picked it: it cheers. */
  cheers: boolean
  leaving: { id: AssistantId; k: number } | null
}

/**
 * The picked assistant greeting from its speech bubble, as Add Book shows it. When the pick
 * changes, the old one sinks away as the new one comes in. If the person just picked it here
 * (`pick`), it arrives with a hop, cheers (its celebrate pose) for a second among a few stars,
 * then settles into its greeting; the calm light brightens once instead, no stars. A change made
 * elsewhere (another window) only crossfades. Reduced motion: crossfades only.
 * Decoration only (aria-hidden): the picker announces the pick.
 *   layout  "row": figure left, bubble right (Settings). "column": bubble above, figure below
 *           with its look under it (the onboarding stage: says what the pick is, the calm light
 *           included; it changes with the figure, not before it).
 * The bubble's words only animate when the speaker's name changes (to or from the calm light).
 */
export function AssistantStage({ pick, size, layout = "row", className }: { pick: Pick | null; size: number; layout?: "row" | "column"; className?: string }) {
  const { i18n } = useLingui()
  const id = useAssistantId()
  const name = useAssistantName()
  const [shown, setShown] = useState<Shown>({ id, k: 0, cheers: false, leaving: null })
  // A new assistant: show it, and keep the old one a moment to leave. (Set during render, so the
  // swap starts in the same frame as the pick.)
  if (shown.id !== id) setShown({ id, k: shown.k + 1, cheers: reactsTo(pick, id), leaving: { id: shown.id, k: shown.k } })

  useEffect(() => {
    if (!shown.leaving) return
    const k = shown.k
    const timer = setTimeout(() => setShown((s) => (s.k === k ? { ...s, leaving: null } : s)), LEAVE_MS)
    return () => clearTimeout(timer)
  }, [shown.k, shown.leaving])

  const figure = (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      {shown.leaving && <Figure key={shown.leaving.k} id={shown.leaving.id} phase="leave" size={size} />}
      <Figure key={shown.k} id={shown.id} phase={shown.k === 0 ? "still" : "enter"} cheers={shown.cheers} size={size} />
    </div>
  )
  const bubble = (
    <Bubble tail={layout === "row" ? "left" : "down"}>
      <span key={name} className="ap-say block">
        <strong className="font-semibold">{name}:</strong> <Trans>Drop a PDF and I&apos;ll read it. Together we pick the best settings for this book.</Trans>
      </span>
    </Bubble>
  )

  if (layout === "row") {
    return (
      <div aria-hidden className={cn("flex items-end gap-3", className)}>
        <div className="-mb-1">{figure}</div>
        <div className="mb-4 min-w-0 flex-1">{bubble}</div>
      </div>
    )
  }
  return (
    <div aria-hidden className={cn("flex flex-col items-center", className)}>
      <div className="w-full max-w-[300px]">{bubble}</div>
      <div className="relative mt-3">
        {/* A soft floor shadow, so the character stands on the stage (the light floats: none). */}
        {shown.id !== "orb" && <span className="absolute bottom-[4%] left-1/2 h-[9%] w-[52%] -translate-x-1/2 rounded-[50%] bg-black/10 blur-[6px] dark:bg-black/40" />}
        <div className="relative">{figure}</div>
      </div>
      <p key={shown.k} className="ap-caption mt-2 min-h-[2lh] max-w-[300px] text-balance text-center text-[13px] leading-snug text-foreground/75">
        {i18n._(assistantOption(shown.id).look)}
      </p>
    </div>
  )
}

function Bubble({ tail, children }: { tail: "left" | "down"; children: ReactNode }) {
  return (
    <div
      className={cn(
        "relative rounded-[18px] bg-card px-4 py-3 text-[14.5px] leading-normal text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.06),0_0_0_1px_var(--border)]",
        "before:absolute before:size-[14px] before:rotate-45 before:rounded-[3px] before:bg-card before:content-['']",
        tail === "left" ? "before:-left-[7px] before:bottom-[16px]" : "before:-bottom-[7px] before:left-1/2 before:-ml-[7px] before:shadow-[1px_1px_0_0_var(--border)]",
      )}
    >
      <span className="relative block">{children}</span>
    </div>
  )
}

/**
 * One assistant in the stage's box. `enter` / `leave` play once on mount (keyed by the parent).
 * A cheering character shows its celebrate pose over its greeting, then fades it out (CSS only).
 */
function Figure({ id, phase, cheers = false, size }: { id: AssistantId; phase: "still" | "enter" | "leave"; cheers?: boolean; size: number }) {
  const orb = id === "orb"
  return (
    <div data-phase={phase} data-cheers={cheers || undefined} className="ap-figure absolute inset-0 grid place-items-center">
      {orb ? (
        <>
          {cheers && <span className="ap-glow" />}
          <Orb mood={cheers ? "bright" : "idle"} size={Math.round(size * 0.78)} />
        </>
      ) : (
        <>
          <img src={assistantArt(id, "hello")} alt="" draggable={false} className="ap-pose-hello absolute inset-0 size-full select-none object-contain" />
          {cheers && <img src={assistantArt(id, "celebrate")} alt="" draggable={false} className="ap-pose-cheer absolute inset-0 size-full select-none object-contain" />}
          {cheers && <SparkleBurst count={12} reach={size * 0.62} size={Math.max(12, Math.round(size * 0.085))} delay={160} />}
        </>
      )}
    </div>
  )
}
