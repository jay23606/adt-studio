import { useEffect, useId, useState, type CSSProperties, type ReactNode } from "react"
import { Trans, useLingui } from "@lingui/react/macro"
import { cn } from "@/lib/utils"
import { ASSISTANT_IDS, useAssistantPrefs, type AssistantId } from "@/hooks/use-assistant-prefs"
import { assistantArt, assistantOption } from "../assistants"
import { LiveBuddy, useGreeting } from "../live/LiveBuddy"
import { Orb } from "../Orb"
import { LOOKS, SpotParticles } from "./looks"
import { INKS, Poster, type Finish } from "./posters"
import { SvgScene } from "./scenes"
import { devBubble, devShape, SpotBubble, type BubbleShape, type BubbleStyle } from "./SpotBubble"
import { useJustPicked } from "./useJustPicked"
import { usePreloadPoses } from "./usePreloadPoses"
import "./spotlight.css"

/**
 * The stage's background: `neutral` the app's card colour with a faint hint of the character's colour, nothing else;
 * `painted` the character's own painted scene; `soft` the same, blurred and
 * dimmed; `flat` a simpler painting with few shapes; `book` the character's world rising out of an
 * open pop-up book; `svg` a scene drawn in code (scenes.tsx); `color` no painting, only its colours,
 * pattern and floating bits; `poster`, `riso`, `paper` a flat print-style poster (posters.tsx), with
 * the glow, cone, particles and big name taken away; `muted` the painted scene toned down toward
 * the app (less colour and contrast, tinted to the character's ink), with the same extras taken away.
 */
export type Backdrop = "neutral" | "painted" | "muted" | "soft" | "flat" | "book" | "svg" | "color" | Finish
export const BACKDROPS: Backdrop[] = ["color", "neutral", "poster", "riso", "paper", "muted", "painted", "soft", "flat", "book", "svg"]
const FINISHES: Backdrop[] = ["poster", "riso", "paper"]
const BACKDROP_FILE: Partial<Record<Backdrop, string>> = { painted: "stage", muted: "stage", soft: "stage", flat: "stage-flat", book: "stage-book" }

/** Dev only: ?backdrop=… previews another background on the real screens. */
function devBackdrop(): Backdrop | null {
  if (!import.meta.env.DEV || typeof window === "undefined") return null
  const value = new URLSearchParams(window.location.search).get("backdrop")
  return BACKDROPS.find((b) => b === value) ?? null
}

/** How long after the last pick the live region speaks. */
const ANNOUNCE_MS = 600
/** The stage's looping motion (twinkles, particles, breathing) pauses this long after a pick or a poke (WCAG 2.2.2). */
const STILL_MS = 5000

/**
 * Pick the assistant: the characters (and the calm light) in a list, each a native radio, so the
 * arrow keys move between them and pick; beside it a stage where the picked one stands in its own
 * painted scene, says hello word by word and follows the pointer. Saved on this machine; every Add
 * Book screen follows at once. The one picker for the onboarding's "Meet your assistant" step and
 * Settings -> Appearance.
 *
 * A polite live region says who was picked, only after the person picks (not on load), and only
 * once they stop (ANNOUNCE_MS after the last pick), so arrowing through the list isn't read out
 * row by row. Colours follow the app's tokens unless the screen sets `--as-*` (the onboarding does).
 */
export function AssistantSpotlight({ header, footer, dense = false, layout = "shelf", book = 80, backdrop, bubble, shape, className, listClassName, stageClassName }: { header?: ReactNode; footer?: ReactNode; /** Tighter rows, for a short card. */ dense?: boolean; /** `shelf`: the stage on top and the books on a shelf below (the picked one has jumped onto the stage); `list`: a list beside the stage. */ layout?: "shelf" | "list"; /** The shelf's book size (px). */ book?: number; backdrop?: Backdrop; bubble?: BubbleStyle; shape?: BubbleShape; className?: string; listClassName?: string; stageClassName?: string }) {
  const { t, i18n } = useLingui()
  const group = useId()
  const [prefs] = useAssistantPrefs()
  const { pick, choose } = useJustPicked()
  usePreloadPoses()
  const current = prefs.assistant
  const greet = useGreeting(current, `${current}-${pick?.n ?? 0}`)
  const look = LOOKS[current]
  const name = (id: AssistantId) => i18n._(assistantOption(id).label)

  const picked = pick ? name(pick.id) : null
  const [said, setSaid] = useState("")
  useEffect(() => {
    if (!picked) return
    const timer = setTimeout(() => setSaid(t`ADT's personality is now ${picked}.`), ANNOUNCE_MS)
    return () => clearTimeout(timer)
  }, [picked, pick?.n, t])

  const [still, setStill] = useState(false)
  useEffect(() => {
    setStill(false)
    const timer = setTimeout(() => setStill(true), STILL_MS)
    return () => clearTimeout(timer)
  }, [current, pick?.n, greet.n])

  const shelf = layout === "shelf"
  const bg = backdrop ?? devBackdrop() ?? "color"
  const file = current === "orb" ? undefined : BACKDROP_FILE[bg]
  const vector = bg === "svg" && current !== "orb"
  const print = FINISHES.includes(bg) && current !== "orb" ? (bg as Finish) : null
  const ink = current === "orb" ? null : INKS[current]
  const stage = (
    <div data-char={current} data-painted={file || vector || print ? true : undefined} data-quiet={FINISHES.includes(bg) || bg === "muted" || bg === "neutral" ? true : undefined} data-backdrop={bg} data-still={still || undefined} style={ink ? ({ "--ink-a": ink.a, "--ink-b": ink.b } as CSSProperties) : undefined} className={cn("as-spot relative flex min-w-0 flex-1 flex-col items-center justify-end overflow-hidden rounded-2xl border border-[var(--as-border)] px-6", shelf ? "pb-4" : "pb-7", stageClassName)}>
      <div key={`deco-${current}`} aria-hidden className="as-spot-deco" />
      {file && <div key={`paint-${bg}-${current}`} aria-hidden className="as-spot-paint" style={{ backgroundImage: `url(/add-book/assistants/${current}/${file}.webp)` }} />}
      {vector && (
        <div key={`svg-${current}`} aria-hidden className="as-spot-paint">
          <SvgScene id={current} />
        </div>
      )}
      {print && current !== "orb" && (
        <div key={`print-${bg}-${current}`} aria-hidden className="as-spot-paint">
          <Poster id={current} finish={print} />
        </div>
      )}
      <SpotParticles key={`p-${current}`} id={current} />
      <div aria-hidden className="as-spot-cone" />
      <div key={current} aria-hidden className="as-spot-name">
        {name(current)}
      </div>
      <div key={`vibe-${current}`} className="as-spot-vibe">
        {i18n._(look.vibe)}
      </div>
      <div className="relative">
        <span aria-hidden className="as-spot-floor" />
        <div key={current} className="as-spot-group relative flex flex-col items-center gap-4">
          <SpotBubble key={greet.n} words={greet.words} shown={greet.shown} name={name(current)} look={bubble ?? devBubble() ?? "comic"} shape={shape ?? devShape() ?? (shelf ? "side" : "rounded")} className="max-w-[300px]" />
          <LiveBuddy id={current} size={shelf ? 170 : 210} phase={greet.phase} beat={greet.shown} onPoke={greet.poke} />
        </div>
      </div>
    </div>
  )
  const live = (
    <p aria-live="polite" className="sr-only">
      {said}
    </p>
  )

  if (shelf) {
    const books = ASSISTANT_IDS.filter((id) => id !== "orb")
    return (
      <div data-char={current} data-layout="shelf" style={{ "--spot-accent": look.accent } as CSSProperties} className={cn("as-root flex flex-col", className)}>
        {header}
        <div className="mt-3 flex min-h-0 flex-1">{stage}</div>
        <div role="radiogroup" aria-label={t`ADT's personality`} className={cn("mt-3 flex flex-col items-center", listClassName)}>
          <div className="as-shelf w-full">
            <div className="flex items-end justify-around gap-1 px-3">
              {books.map((id) => (
                <label key={id} data-checked={current === id || undefined} title={name(id)} className="as-book cursor-pointer" style={{ width: book, height: book }}>
                  <input type="radio" name={group} value={id} checked={current === id} onChange={() => choose(id)} aria-label={name(id)} className="sr-only" />
                  <img src={assistantArt(id, "hello")} alt="" draggable={false} className="size-full object-contain object-bottom" />
                </label>
              ))}
            </div>
            <div aria-hidden className="as-plank" />
          </div>
          <label data-checked={current === "orb" || undefined} className="as-calm mt-2.5 inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-[12.5px]">
            <input type="radio" name={group} value="orb" checked={current === "orb"} onChange={() => choose("orb")} className="sr-only" />
            <Orb size={16} still />
            <Trans>Prefer no character? Use a calm light</Trans>
          </label>
        </div>
        {footer}
        {live}
      </div>
    )
  }

  return (
    <div data-char={current} style={{ "--spot-accent": look.accent } as CSSProperties} className={cn("as-root flex items-stretch gap-6", className)}>
      <div className={cn("flex w-[38%] min-w-0 flex-col justify-center", listClassName)}>
        {header}
        <div role="radiogroup" aria-label={t`ADT's personality`} className={cn("flex flex-col", dense ? "mt-2 gap-0.5" : "mt-3 gap-1")}>
          {ASSISTANT_IDS.map((id) => (
            <label key={id} data-checked={current === id || undefined} className={cn("as-row flex cursor-pointer items-center gap-2.5 rounded-xl px-2", dense ? "py-0.5" : "py-1")} style={{ "--row-accent": LOOKS[id].accent } as CSSProperties}>
              <input type="radio" name={group} value={id} checked={current === id} onChange={() => choose(id)} className="sr-only" />
              <span aria-hidden className={cn("as-row-art grid shrink-0 place-items-center rounded-full", dense ? "size-8" : "size-9")}>
                {id === "orb" ? <Orb size={20} still /> : <img src={assistantArt(id, "avatar")} alt="" draggable={false} className="size-full object-contain" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-semibold leading-tight">{name(id)}</span>
                <span className="block truncate text-[12px] leading-tight text-[var(--as-muted)]">{i18n._(assistantOption(id).look)}</span>
              </span>
            </label>
          ))}
        </div>
        {footer}
      </div>
      {stage}
      {live}
    </div>
  )
}
