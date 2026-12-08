import { useEffect, useId, useState, type CSSProperties } from "react"
import { Trans, useLingui } from "@lingui/react/macro"
import { useLingui as useLinguiRuntime } from "@lingui/react"
import { Check } from "lucide-react"
import { useAssistantPrefs, type AssistantId } from "@/hooks/use-assistant-prefs"
import { assistantArt, assistantOption } from "@/components/wizard/auto/guided/shared/assistants"
import { useJustPicked } from "@/components/wizard/auto/guided/shared/AssistantPicker/useJustPicked"
import { LiveBuddy, useGreeting } from "@/components/wizard/auto/guided/shared/live/LiveBuddy"
import { SpotBubble } from "@/components/wizard/auto/guided/shared/AssistantPicker/SpotBubble"
import { LOOKS } from "@/components/wizard/auto/guided/shared/AssistantPicker/looks"
import { Orb } from "@/components/wizard/auto/guided/shared/Orb"
import "@/components/wizard/auto/guided/shared/AssistantPicker/spotlight.css"
import { ACCENT, Header, type VariantProps } from "../variants"
import "./NativeCards.css"

/** How long after the last pick the live region speaks (as in AssistantSpotlight). */
const ANNOUNCE_MS = 600
/** How long the preview holds the celebrate pose after a pick. */
const CHEER_MS = 1200

/**
 * D · Native cards: the Settings → Appearance theme cards, one per assistant (the calm light is the
 * ninth), in a 3×3 grid beside a flat preview well where the pick says hello.
 */
export function NativeCards({ cast }: VariantProps) {
  const { t } = useLingui()
  const { i18n } = useLinguiRuntime()
  const group = useId()
  const [prefs] = useAssistantPrefs()
  const { pick, choose } = useJustPicked()
  const saved = prefs.assistant
  const current: AssistantId = saved === "orb" || (cast as AssistantId[]).includes(saved) ? saved : cast[0]
  const greet = useGreeting(current, `${current}-${pick?.n ?? 0}`)
  const name = (id: AssistantId) => i18n._(assistantOption(id).label)
  const all: AssistantId[] = [...cast, "orb"]

  // The live region: who was picked, once the person stops picking.
  const picked = pick ? name(pick.id) : null
  const [said, setSaid] = useState("")
  useEffect(() => {
    if (!picked) return
    const timer = setTimeout(() => setSaid(t`${picked} is now your assistant.`), ANNOUNCE_MS)
    return () => clearTimeout(timer)
  }, [picked, pick?.n, t])

  // A pick: the preview cheers (the celebrate pose) once, then goes back to the live character.
  const [cheer, setCheer] = useState<number | null>(null)
  useEffect(() => {
    if (!pick || pick.id === "orb") return
    setCheer(pick.n)
    const timer = setTimeout(() => setCheer(null), CHEER_MS)
    return () => clearTimeout(timer)
  }, [pick])
  const cheering = cheer !== null && cheer === pick?.n && current !== "orb"

  return (
    <div className={`animate-onboarding-fade-in flex h-full w-full items-stretch gap-6 px-10 py-6 ${ACCENT}`}>
      <div className="flex w-[40%] min-w-0 flex-col">
        <Header>
          <Trans>They all help the same way. Pick the one you like.</Trans>
        </Header>
        <div className="nc-well mt-4 flex min-h-0 flex-1 flex-col items-center justify-center rounded-2xl px-5 py-4" style={{ "--spot-accent": LOOKS[current].accent } as CSSProperties}>
          <div key={current} className="flex flex-col items-center gap-3">
            <SpotBubble key={greet.n} words={greet.words} shown={greet.shown} name={name(current)} look="tag" shape="rounded" className="max-w-[280px]" />
            <div className="grid size-[160px] place-items-center">
              {current === "orb" ? (
                <LiveBuddy id="orb" size={110} phase={greet.phase} beat={greet.shown} onPoke={greet.poke} />
              ) : cheering ? (
                <img src={assistantArt(current, "celebrate")} alt="" draggable={false} className="size-full object-contain" />
              ) : (
                <LiveBuddy id={current} size={160} phase={greet.phase} beat={greet.shown} onPoke={greet.poke} />
              )}
            </div>
          </div>
          <div className="mt-2 text-center">
            <div className="text-[17px] font-semibold tracking-tight text-[var(--ob-fg)]">{name(current)}</div>
            <div className="text-[12.5px] text-[var(--ob-muted)]">{i18n._(LOOKS[current].vibe)}</div>
          </div>
        </div>
      </div>

      <div role="radiogroup" aria-label={t`Assistant`} className="grid min-w-0 flex-1 grid-cols-3 grid-rows-3 gap-3 p-1">
        {all.map((id) => {
          const on = current === id
          return (
            <label key={id} data-checked={on || undefined} className="nc-card" style={{ "--nc-accent": LOOKS[id].accent } as CSSProperties}>
              <input type="radio" name={group} value={id} checked={on} onChange={() => choose(id)} className="sr-only" />
              <span aria-hidden className="nc-thumb">
                {id === "orb" ? (
                  <Orb size={40} still />
                ) : (
                  <>
                    <img src={assistantArt(id, "hello")} alt="" draggable={false} className="nc-hello" />
                    <img src={assistantArt(id, "celebrate")} alt="" draggable={false} className="nc-cheer" />
                  </>
                )}
              </span>
              <span className="nc-foot">
                <span className="nc-name">{name(id)}</span>
                <span aria-hidden className="nc-check">
                  <Check className="size-[11px]" strokeWidth={3} />
                </span>
              </span>
            </label>
          )
        })}
      </div>

      <p aria-live="polite" className="sr-only">
        {said}
      </p>
    </div>
  )
}
