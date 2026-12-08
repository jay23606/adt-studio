import { useEffect, useId, useRef, useState, type CSSProperties } from "react"
import { Trans, useLingui } from "@lingui/react/macro"
import { Dices, Pause, Play } from "lucide-react"
import { useAssistantPrefs, type AssistantId } from "@/hooks/use-assistant-prefs"
import { assistantArt, assistantOption } from "@/components/wizard/auto/guided/shared/assistants"
import { useJustPicked } from "@/components/wizard/auto/guided/shared/AssistantPicker/useJustPicked"
import { LOOKS } from "@/components/wizard/auto/guided/shared/AssistantPicker/looks"
import { SpotBubble } from "@/components/wizard/auto/guided/shared/AssistantPicker/SpotBubble"
import { LiveBuddy, useGreeting } from "@/components/wizard/auto/guided/shared/live/LiveBuddy"
import { Orb } from "@/components/wizard/auto/guided/shared/Orb"
import "@/components/wizard/auto/guided/shared/AssistantPicker/spotlight.css"
import { ACCENT, type VariantProps } from "../variants"
import "./SelectBanner.css"

/** How long after the last pick the live region speaks. */
const ANNOUNCE_MS = 600
/** The card's idle motion (the character breathing) stops this long after a pick. */
const STILL_MS = 5000
/** The "Surprise me" roulette: total length and one step. */
const ROLL_MS = 800
const ROLL_STEP = 80
/** The burst: six flat shapes, at these angles (deg). */
const BURST = [-150, -100, -60, -20, 25, 160]

// eslint-disable-next-line lingui/no-unlocalized-strings -- media query
const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

/**
 * Select banner (B2): Character select turned 90°. A wide "selected fighter" banner on top (the
 * picked one, big and live, with its name, personality and greeting on a tint of its colour) and a
 * row of 9 tall tiles below (the 8 characters and the calm light, native radios). A pick wipes the
 * tint in, hops the character in and bursts six flat shapes once. "Surprise me" rolls along the row.
 */
export function SelectBanner({ cast }: VariantProps) {
  const { t, i18n } = useLingui()
  const group = useId()
  const [prefs] = useAssistantPrefs()
  const { pick, choose } = useJustPicked()
  const saved = prefs.assistant
  const current: AssistantId = saved === "orb" || (cast as AssistantId[]).includes(saved) ? saved : cast[0]
  const greet = useGreeting(current, `${current}-${pick?.n ?? 0}`)
  const all: AssistantId[] = [...cast, "orb"]
  const name = (id: AssistantId) => i18n._(assistantOption(id).label)
  const accent = LOOKS[current].accent

  // The live region: who was picked, once the person stops picking.
  const picked = pick ? name(pick.id) : null
  const [said, setSaid] = useState("")
  useEffect(() => {
    if (!picked) return
    const timer = setTimeout(() => setSaid(t`${picked} is now your assistant.`), ANNOUNCE_MS)
    return () => clearTimeout(timer)
  }, [picked, pick?.n, t])

  // Paused: the character is a still picture and nothing on the card moves.
  const [paused, setPaused] = useState(false)
  const [still, setStill] = useState(false)
  useEffect(() => {
    setStill(false)
    const timer = setTimeout(() => setStill(true), STILL_MS)
    return () => clearTimeout(timer)
  }, [current, pick?.n, greet.n])

  // The card's tint: the last colour stays under the new one while it wipes in.
  const [tint, setTint] = useState({ now: accent, under: accent })
  if (tint.now !== accent) setTint({ now: accent, under: tint.now })

  // Surprise me: a quick roulette over the tiles, then a pick (straight to the pick with reduced motion).
  const [rolling, setRolling] = useState<AssistantId | null>(null)
  const rollTimers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => rollTimers.current.forEach(clearTimeout), [])
  const surprise = () => {
    if (rolling) return
    const others = all.filter((id) => id !== current)
    const target = others[Math.floor(Math.random() * others.length)]
    if (reducedMotion() || paused) {
      choose(target)
      return
    }
    let i = Math.floor(Math.random() * all.length)
    for (let at = 0; at < ROLL_MS; at += ROLL_STEP) {
      const id = all[i++ % all.length]
      rollTimers.current.push(setTimeout(() => setRolling(id), at))
    }
    rollTimers.current.push(
      setTimeout(() => {
        rollTimers.current = []
        setRolling(null)
        choose(target)
      }, ROLL_MS),
    )
  }

  const fx = pick && !paused ? pick.n : 0
  return (
    <div
      data-paused={paused || undefined}
      data-still={still || undefined}
      style={{ "--spot-accent": accent, "--sb2-accent": accent, "--sb2-under": fx > 0 ? tint.under : accent } as CSSProperties}
      className={`sb2-root animate-onboarding-fade-in flex h-full w-full flex-col gap-3 px-10 py-6 ${ACCENT}`}
    >
      {/* The player banner */}
      <section aria-label={t`Your pick`} className="sb2-banner relative flex min-h-0 basis-[55%] items-center gap-4 overflow-hidden rounded-2xl border border-[var(--ob-border)] py-3 pl-8 pr-5">
        {fx > 0 && <span key={`wipe-${fx}`} aria-hidden className="sb2-wipe" />}
        <span aria-hidden className="sb2-bar" />
        <div className="relative shrink-0">
          {fx > 0 && (
            <span key={`burst-${fx}`} aria-hidden className="sb2-burst">
              {BURST.map((a, i) => (
                <i key={a} data-shape={i % 3} style={{ "--a": `${a}deg` } as CSSProperties} />
              ))}
            </span>
          )}
          {paused ? (
            <div aria-hidden className="grid size-[190px] place-items-center">
              {current === "orb" ? <Orb size={112} still /> : <img src={assistantArt(current, "hello")} alt="" draggable={false} className="size-full object-contain" />}
            </div>
          ) : (
            <LiveBuddy key={`${current}-${pick?.n ?? 0}`} id={current} size={190} phase={greet.phase} beat={greet.shown} onPoke={greet.poke} />
          )}
        </div>
        <div className="relative flex min-w-0 flex-1 flex-col items-start justify-center">
          <div className="sb2-name text-[34px] font-black uppercase leading-none tracking-[0.04em]">{name(current)}</div>
          <div className="mt-1.5 text-[14px] text-[var(--ob-muted)]">{i18n._(LOOKS[current].vibe)}</div>
          <SpotBubble key={greet.n} words={greet.words} shown={greet.shown} name={name(current)} look="comic" shape="side" className="sb2-bubble mt-4" />
        </div>
        <button
          type="button"
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
          className="sb2-btn absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-lg border border-[var(--ob-border-strong)] bg-[var(--ob-surface)] px-2.5 py-1 text-[12px] font-medium text-[var(--ob-fg)]"
        >
          {paused ? <Play className="h-3.5 w-3.5" strokeWidth={2.4} /> : <Pause className="h-3.5 w-3.5" strokeWidth={2.4} />}
          <Trans>Pause</Trans>
        </button>
      </section>

      {/* The roster row */}
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="mb-2 flex items-center justify-between gap-3">
          <h2 id={`${group}-label`} className="text-[17px] font-semibold tracking-[-0.01em] text-[var(--ob-fg)]">
            <Trans>Choose your buddy</Trans>
          </h2>
          <button
            type="button"
            onClick={surprise}
            disabled={rolling !== null}
            className="sb2-btn inline-flex items-center gap-1.5 rounded-lg border border-[var(--ob-border-strong)] bg-[var(--ob-surface)] px-3 py-1 text-[12.5px] font-medium text-[var(--ob-fg)] disabled:opacity-70"
          >
            <Dices className="h-4 w-4" strokeWidth={2.2} />
            <Trans>Surprise me</Trans>
          </button>
        </div>
        <div role="radiogroup" aria-labelledby={`${group}-label`} className="grid min-h-0 flex-1 grid-cols-9 gap-2 pt-2.5">
          {all.map((id) => {
            const on = current === id
            return (
              <label
                key={id}
                data-checked={on || undefined}
                data-rolling={rolling === id || undefined}
                style={{ "--tile-accent": LOOKS[id].accent } as CSSProperties}
                className="sb2-tile relative flex min-h-0 cursor-pointer flex-col items-center justify-end rounded-xl border border-[var(--ob-border)] bg-[var(--ob-row)] px-1 pb-1.5 pt-3"
              >
                <input type="radio" name={group} value={id} checked={on} onChange={() => choose(id)} aria-label={name(id)} className="sr-only" />
                <span aria-hidden className="grid min-h-0 w-full flex-1 place-items-center">
                  {id === "orb" ? <Orb size={48} still /> : <img src={assistantArt(id, "hello")} alt="" draggable={false} className="h-full max-h-[96px] w-full object-contain object-bottom" />}
                </span>
                <span aria-hidden className="mt-1 w-full truncate text-center text-[11.5px] font-semibold leading-tight text-[var(--ob-fg)]">
                  {name(id)}
                </span>
                {on && (
                  <span aria-hidden className="sb2-you">
                    <Trans>You</Trans>
                  </span>
                )}
              </label>
            )
          })}
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        {said}
      </p>
    </div>
  )
}
