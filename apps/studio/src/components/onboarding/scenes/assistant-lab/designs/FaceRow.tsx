import { useEffect, useId, useState, type CSSProperties } from "react"
import { Trans, useLingui } from "@lingui/react/macro"
import { Check } from "lucide-react"
import { useAssistantPrefs, type AssistantId } from "@/hooks/use-assistant-prefs"
import { assistantArt, assistantOption } from "@/components/wizard/auto/guided/shared/assistants"
import { useJustPicked } from "@/components/wizard/auto/guided/shared/AssistantPicker/useJustPicked"
import { LiveBuddy, useGreeting } from "@/components/wizard/auto/guided/shared/live/LiveBuddy"
import { SpotBubble } from "@/components/wizard/auto/guided/shared/AssistantPicker/SpotBubble"
import { LOOKS } from "@/components/wizard/auto/guided/shared/AssistantPicker/looks"
import { Orb } from "@/components/wizard/auto/guided/shared/Orb"
import { ACCENT, Header, type VariantProps } from "../variants"
import "@/components/wizard/auto/guided/shared/AssistantPicker/spotlight.css"
import "./FaceRow.css"

/** How long after the last pick the live region speaks (as in AssistantSpotlight). */
const ANNOUNCE_MS = 600

/**
 * A · Face row: the smallest picker. The picked character stands in the header and says hello
 * beside the title; below, one row of round faces (the calm light last, after a divider). The
 * caption under the row previews the hovered face, otherwise names the picked one.
 */
export function FaceRow({ cast }: VariantProps) {
  const { t, i18n } = useLingui()
  const group = useId()
  const [prefs] = useAssistantPrefs()
  const { pick, choose } = useJustPicked()
  const saved = prefs.assistant
  const current: AssistantId = saved === "orb" || (cast as AssistantId[]).includes(saved) ? saved : cast[0]
  const greet = useGreeting(current, `${current}-${pick?.n ?? 0}`)
  const name = (id: AssistantId) => i18n._(assistantOption(id).label)

  const [hover, setHover] = useState<AssistantId | null>(null)
  const shown = hover ?? current

  const picked = pick ? name(pick.id) : null
  const [said, setSaid] = useState("")
  useEffect(() => {
    if (!picked) return
    const timer = setTimeout(() => setSaid(t`${picked} is now your assistant.`), ANNOUNCE_MS)
    return () => clearTimeout(timer)
  }, [picked, pick?.n, t])

  const face = (id: AssistantId) => {
    const on = current === id
    return (
      <label key={id} data-checked={on || undefined} title={name(id)} className="fr-face cursor-pointer" onMouseEnter={() => setHover(id)} onMouseLeave={() => setHover(null)}>
        <input type="radio" name={group} value={id} checked={on} onChange={() => choose(id)} aria-label={name(id)} className="sr-only" />
        <span aria-hidden className="fr-face-art">
          {id === "orb" ? <Orb size={30} still /> : <img src={assistantArt(id, "avatar")} alt="" draggable={false} />}
        </span>
        {on && (
          <span aria-hidden className="fr-check">
            <Check className="size-3" strokeWidth={3.5} />
          </span>
        )}
      </label>
    )
  }

  return (
    <div className={`animate-onboarding-fade-in flex h-full w-full flex-col px-10 py-6 ${ACCENT}`} style={{ "--spot-accent": LOOKS[current].accent } as CSSProperties}>
      <div className="flex min-h-0 flex-1 items-center gap-8">
        <div className="relative shrink-0">
          <span aria-hidden className="fr-floor" />
          <LiveBuddy key={current} id={current} size={220} phase={greet.phase} beat={greet.shown} onPoke={greet.poke} className="relative" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <Header>
            <Trans>They all help the same way. Pick the one you like.</Trans>
          </Header>
          <div className="fr-bubble max-w-[400px]">
            <SpotBubble key={greet.n} words={greet.words} shown={greet.shown} name={name(current)} look="classic" shape="rounded" />
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--ob-border)] pt-6">
        <div role="radiogroup" aria-label={t`Assistant`} className="flex items-center justify-center gap-3.5">
          {cast.map(face)}
          <span aria-hidden className="fr-divider mx-1" />
          {face("orb")}
        </div>
        <p className="mt-4 text-center text-[14px] leading-tight">
          <span className="font-semibold text-[var(--ob-fg)]">{name(shown)}</span>
          <span className="text-[var(--ob-muted)]"> — {i18n._(LOOKS[shown].vibe)}</span>
        </p>
      </div>

      <p aria-live="polite" className="sr-only">
        {said}
      </p>
    </div>
  )
}
