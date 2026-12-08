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
import "./SelectCards.css"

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

/** The still art of a character (or the calm light), for the roster and the card that turns away. */
function Art({ id, orb }: { id: AssistantId; orb: number }) {
  return id === "orb" ? <span className="grid size-full place-items-center"><Orb size={orb} still /></span> : <img src={assistantArt(id, "hello")} alt="" draggable={false} className="h-full w-full object-contain object-bottom" />
}

/**
 * Trading cards (B3): every choice is a flat collectible card. A 3×3 roster of small cards (accent
 * frame, pale art window, accent name bar) and, on the left, the big player card of the pick with the
 * live character, its greeting and a "card text" box. A pick flips the player card: the old card turns
 * away and the new one turns in, then six flat shapes burst once. No flip with reduced motion.
 */
export function SelectCards({ cast }: VariantProps) {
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

  // The flip: remember the card that was showing, so it can turn away while the new one turns in.
  const [shown, setShown] = useState({ now: current, before: current })
  if (shown.now !== current) setShown({ now: current, before: shown.now })

  // Surprise me: a quick roulette over the cards, then a pick (straight to the pick with reduced motion).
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
  const flipFrom = fx > 0 && shown.before !== current ? shown.before : null
  return (
    <div
      data-paused={paused || undefined}
      data-still={still || undefined}
      style={{ "--spot-accent": accent, "--sc3-accent": accent } as CSSProperties}
      className={`sc3-root animate-onboarding-fade-in flex h-full w-full items-stretch gap-6 px-10 py-6 ${ACCENT}`}
    >
      {/* The player card */}
      <section aria-label={t`Your pick`} className="sc3-stage relative w-[42%] min-w-0">
        {flipFrom && (
          <div key={`away-${fx}`} aria-hidden style={{ "--sc3-accent": LOOKS[flipFrom].accent } as CSSProperties} className="sc3-player sc3-away absolute inset-0 flex flex-col">
            <div className="sc3-window grid min-h-0 flex-1 place-items-center">
              <div className="size-[170px]">
                <Art id={flipFrom} orb={104} />
              </div>
            </div>
            <div className="sc3-bar sc3-bar-big">{name(flipFrom)}</div>
          </div>
        )}
        <div key={`card-${fx}`} data-flip={flipFrom ? true : undefined} className="sc3-player relative flex h-full flex-col">
          <div className="sc3-window relative flex min-h-0 flex-1 flex-col items-center justify-end px-3 pb-2 pt-3">
            <SpotBubble key={greet.n} words={greet.words} shown={greet.shown} name={name(current)} look="comic" shape="rounded" className="mb-1 max-w-[270px] text-[13.5px]" />
            <div className="relative">
              {fx > 0 && (
                <span key={`burst-${fx}`} aria-hidden className="sc3-burst">
                  {BURST.map((a, i) => (
                    <i key={a} data-shape={i % 3} style={{ "--a": `${a}deg` } as CSSProperties} />
                  ))}
                </span>
              )}
              {paused ? (
                <div aria-hidden className="grid size-[160px] place-items-center">
                  {current === "orb" ? <Orb size={100} still /> : <img src={assistantArt(current, "hello")} alt="" draggable={false} className="size-full object-contain" />}
                </div>
              ) : (
                <LiveBuddy key={`${current}-${pick?.n ?? 0}`} id={current} size={160} phase={greet.phase} beat={greet.shown} onPoke={greet.poke} />
              )}
            </div>
            <button
              type="button"
              aria-pressed={paused}
              onClick={() => setPaused((p) => !p)}
              className="sc3-btn absolute right-2 top-2 inline-flex items-center gap-1 rounded-lg border border-[var(--ob-border-strong)] bg-[var(--ob-surface)] px-2 py-0.5 text-[11.5px] font-medium text-[var(--ob-fg)]"
            >
              {paused ? <Play className="h-3 w-3" strokeWidth={2.4} /> : <Pause className="h-3 w-3" strokeWidth={2.4} />}
              <Trans>Pause</Trans>
            </button>
          </div>
          <div className="sc3-text mx-2 mt-2 rounded-lg px-3 py-2">
            <div className="text-[13.5px] font-semibold leading-snug text-[var(--ob-fg)]">{i18n._(LOOKS[current].vibe)}</div>
            <div className="mt-0.5 text-[11.5px] leading-snug text-[var(--ob-muted)]">
              <Trans>Helps with: reading, checking and making your book</Trans>
            </div>
          </div>
          <div className="sc3-bar sc3-bar-big">{name(current)}</div>
        </div>
      </section>

      {/* The roster */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id={`${group}-label`} className="text-[20px] font-semibold tracking-[-0.01em] text-[var(--ob-fg)]">
            <Trans>Choose your buddy</Trans>
          </h2>
          <button
            type="button"
            onClick={surprise}
            disabled={rolling !== null}
            className="sc3-btn inline-flex items-center gap-1.5 rounded-lg border border-[var(--ob-border-strong)] bg-[var(--ob-surface)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--ob-fg)] disabled:opacity-70"
          >
            <Dices className="h-4 w-4" strokeWidth={2.2} />
            <Trans>Surprise me</Trans>
          </button>
        </div>
        <div role="radiogroup" aria-labelledby={`${group}-label`} className="grid min-h-0 flex-1 grid-cols-3 grid-rows-3 gap-3 p-1">
          {all.map((id) => {
            const on = current === id
            return (
              <label
                key={id}
                data-checked={on || undefined}
                data-rolling={rolling === id || undefined}
                style={{ "--sc3-accent": LOOKS[id].accent } as CSSProperties}
                className="sc3-card relative flex min-h-0 cursor-pointer flex-col"
              >
                <input type="radio" name={group} value={id} checked={on} onChange={() => choose(id)} aria-label={name(id)} className="sr-only" />
                <span aria-hidden className="sc3-window flex min-h-0 flex-1 items-end justify-center overflow-hidden px-1 pt-1.5">
                  <Art id={id} orb={40} />
                </span>
                <span aria-hidden className="sc3-bar truncate">
                  {name(id)}
                </span>
                {on && (
                  <span aria-hidden className="sc3-you">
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
