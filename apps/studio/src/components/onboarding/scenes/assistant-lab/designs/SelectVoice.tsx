import { useEffect, useId, useRef, useState, type CSSProperties } from "react"
import { msg } from "@lingui/core/macro"
import type { MessageDescriptor } from "@lingui/core"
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
import "./SelectVoice.css"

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

/** A one-word vibe for each roster tile (the card keeps the longer line from LOOKS). */
const WORD: Record<AssistantId, MessageDescriptor> = {
  wizard: msg`Cheerful`,
  nerdy: msg`Curious`,
  emo: msg`Moody`,
  rocker: msg`Loud`,
  singer: msg`Sweet`,
  skater: msg`Chill`,
  painter: msg`Creative`,
  pirate: msg`Bold`,
  orb: msg`Quiet`,
}

/** How it talks: one line while working and one when done (copied from PreviewContext's LINES). */
const VOICE: Record<AssistantId, { work: MessageDescriptor; done: MessageDescriptor }> = {
  orb: { work: msg`Reading your pages now.`, done: msg`Your book is ready.` },
  wizard: { work: msg`Settling in with your lovely pages, friend.`, done: msg`Your book is ready! I'm so proud of it.` },
  nerdy: { work: msg`Parsing page 4: two columns, one figure.`, done: msg`Done. Your book is ready: 12 of 12 pages.` },
  emo: { work: msg`Reading. Page 4. It's fine.`, done: msg`Your book is ready. I guess that's nice.` },
  rocker: { work: msg`LET'S GO! Shredding through page 4!`, done: msg`YOUR BOOK IS READY! Encore!` },
  singer: { work: msg`La la la, reading your pages, so cute!`, done: msg`Yay! Your book is ready, it's a hit!` },
  skater: { work: msg`Cruising through your pages, no rush.`, done: msg`Your book is ready. Sweet landing.` },
  painter: { work: msg`Ooh, page 4 is a feast of colour!`, done: msg`Your book is ready, a true masterpiece!` },
  pirate: { work: msg`Arr, chartin' page 4 of yer book!`, done: msg`Arr, yer book is ready, matey! Treasure!` },
}

/**
 * Select voice (B5): character select with portraits and a voice sample. A player card on the left
 * (the picked one, big and live, with its greeting, name, personality and two sample lines in its
 * voice) and a 3×3 roster of portraits on the right (native radios). A pick wipes the tint in, hops
 * the character in and bursts six flat shapes once; the sample lines fade in after the greeting.
 */
export function SelectVoice({ cast }: VariantProps) {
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
  const greeted = greet.phase === "idle" && greet.shown >= greet.words.length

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
  const samples = [
    { key: "work", tag: t`Working`, line: i18n._(VOICE[current].work) },
    { key: "done", tag: t`Done`, line: i18n._(VOICE[current].done) },
  ]
  return (
    <div
      data-paused={paused || undefined}
      data-still={still || undefined}
      style={{ "--spot-accent": accent, "--sv5-accent": accent, "--sv5-under": fx > 0 ? tint.under : accent } as CSSProperties}
      className={`sv5-root animate-onboarding-fade-in flex h-full w-full items-stretch gap-6 px-10 py-6 ${ACCENT}`}
    >
      {/* The player card */}
      <section aria-label={t`Your pick`} className="sv5-card relative flex w-[45%] min-w-0 flex-col items-center overflow-hidden rounded-2xl border border-[var(--ob-border)] px-5 pb-4 pt-4">
        {fx > 0 && <span key={`wipe-${fx}`} aria-hidden className="sv5-wipe" />}
        <button
          type="button"
          aria-pressed={paused}
          aria-label={paused ? t`Play animations` : t`Pause animations`}
          title={paused ? t`Play animations` : t`Pause animations`}
          onClick={() => setPaused((p) => !p)}
          className="sv5-btn absolute right-3 top-3 z-[2] grid size-8 place-items-center rounded-lg border border-[var(--ob-border-strong)] bg-[var(--ob-surface)] text-[var(--ob-fg)]"
        >
          {paused ? <Play className="h-3.5 w-3.5" strokeWidth={2.4} /> : <Pause className="h-3.5 w-3.5" strokeWidth={2.4} />}
        </button>
        <div className="relative flex min-h-0 w-full flex-1 flex-col items-center justify-end">
          <SpotBubble key={greet.n} words={greet.words} shown={greet.shown} name={name(current)} look="comic" shape="rounded" className="mb-1 max-w-[250px] text-[13.5px]" />
          <div className="relative">
            {fx > 0 && (
              <span key={`burst-${fx}`} aria-hidden className="sv5-burst">
                {BURST.map((a, i) => (
                  <i key={a} data-shape={i % 3} style={{ "--a": `${a}deg` } as CSSProperties} />
                ))}
              </span>
            )}
            {paused ? (
              <div aria-hidden className="grid size-[148px] place-items-center">
                {current === "orb" ? <Orb size={90} still /> : <img src={assistantArt(current, "hello")} alt="" draggable={false} className="size-full object-contain" />}
              </div>
            ) : (
              <LiveBuddy key={`${current}-${pick?.n ?? 0}`} id={current} size={148} phase={greet.phase} beat={greet.shown} onPoke={greet.poke} />
            )}
          </div>
        </div>
        <div className="relative mt-1 text-center">
          <div className="text-[20px] font-extrabold uppercase leading-none tracking-[0.06em] text-[var(--ob-fg)]">{name(current)}</div>
          <div className="mt-1 text-[12.5px] text-[var(--ob-muted)]">{i18n._(LOOKS[current].vibe)}</div>
        </div>
        <div className="relative mt-3 w-full">
          <div id={`${group}-voice`} className="mb-1.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[var(--ob-muted)]">
            <Trans>How it talks</Trans>
          </div>
          <ul aria-labelledby={`${group}-voice`} className="flex flex-col gap-1.5">
            {samples.map((s) => (
              <li
                key={`${s.key}-${current}-${pick?.n ?? 0}`}
                data-in={greeted || undefined}
                className="sv5-chip flex items-baseline gap-2 rounded-[10px] px-2.5 py-1.5 text-[12.5px] leading-snug text-[var(--ob-fg)]"
              >
                <span className="sv5-tag w-[68px] shrink-0 text-[10.5px] font-bold uppercase tracking-[0.06em]">{s.tag}</span>
                <q className="min-w-0 italic">{s.line}</q>
              </li>
            ))}
          </ul>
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
            className="sv5-btn inline-flex items-center gap-1.5 rounded-lg border border-[var(--ob-border-strong)] bg-[var(--ob-surface)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--ob-fg)] disabled:opacity-70"
          >
            <Dices className="h-4 w-4" strokeWidth={2.2} />
            <Trans>Surprise me</Trans>
          </button>
        </div>
        <div role="radiogroup" aria-labelledby={`${group}-label`} className="grid min-h-0 flex-1 grid-cols-3 grid-rows-3 gap-2.5">
          {all.map((id) => {
            const on = current === id
            return (
              <label
                key={id}
                data-checked={on || undefined}
                data-rolling={rolling === id || undefined}
                style={{ "--tile-accent": LOOKS[id].accent } as CSSProperties}
                className="sv5-tile relative flex min-h-0 cursor-pointer flex-col items-center justify-end rounded-xl border border-[var(--ob-border)] bg-[var(--ob-row)] px-1.5 pb-1.5 pt-2"
              >
                <input type="radio" name={group} value={id} checked={on} onChange={() => choose(id)} aria-label={name(id)} aria-description={i18n._(WORD[id])} className="sr-only" />
                <span aria-hidden className="grid min-h-0 w-full flex-1 place-items-center">
                  <span className="sv5-face">
                    {id === "orb" ? <Orb size={40} still /> : <img src={assistantArt(id, "avatar")} alt="" draggable={false} />}
                  </span>
                </span>
                <span aria-hidden className="mt-1 w-full truncate text-center text-[12px] font-semibold leading-tight text-[var(--ob-fg)]">
                  {name(id)}
                </span>
                <span aria-hidden className="w-full truncate text-center text-[10.5px] leading-tight text-[var(--ob-muted)]">
                  {i18n._(WORD[id])}
                </span>
                {on && (
                  <span aria-hidden className="sv5-you">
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
