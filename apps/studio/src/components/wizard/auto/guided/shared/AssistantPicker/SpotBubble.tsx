import { cn } from "@/lib/utils"

/**
 * How the stage's speech bubble looks: `classic` a plain card; `comic` a white bubble with an ink
 * outline and a hard shadow, a little tilted; `tag` a card in the character's colour with its name
 * on a tab; `glass` dark frosted glass; `accent` filled with the character's colour; `themed` a
 * bubble in each character's own style (parchment for the pirate, grid paper for the nerd, …).
 */
export type BubbleStyle = "classic" | "comic" | "tag" | "glass" | "accent" | "themed"
export const BUBBLE_STYLES: BubbleStyle[] = ["comic", "themed", "tag", "glass", "accent", "classic"]

/**
 * The bubble's shape: `rounded` a rounded box; `box` a square comic panel; `oval`; `pill`; `cloud` a
 * thought cloud with little puffs trailing to the character; `burst` a spiky shout; `side` a rounded
 * box beside the character, its tail pointing back at it.
 */
export type BubbleShape = "rounded" | "box" | "oval" | "pill" | "cloud" | "burst" | "side"
export const BUBBLE_SHAPES: BubbleShape[] = ["side", "rounded", "box", "oval", "pill", "cloud", "burst"]

/** Dev only: ?bubble=… and ?shape=… preview another bubble on the real screens. */
export function devBubble(): BubbleStyle | null {
  if (!import.meta.env.DEV || typeof window === "undefined") return null
  const value = new URLSearchParams(window.location.search).get("bubble")
  return BUBBLE_STYLES.find((b) => b === value) ?? null
}
export function devShape(): BubbleShape | null {
  if (!import.meta.env.DEV || typeof window === "undefined") return null
  const value = new URLSearchParams(window.location.search).get("shape")
  return BUBBLE_SHAPES.find((b) => b === value) ?? null
}

const r1 = (n: number) => Math.round(n * 10) / 10

/** A cloud: round puffs along an ellipse (drawn in a 200×100 box, stretched to the bubble). */
const CLOUD = (() => {
  const n = 13
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + 0.2
    return [100 + 90 * Math.cos(a), 50 + 40 * Math.sin(a)]
  })
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`
  pts.forEach((_, i) => {
    const [x, y] = pts[(i + 1) % n]
    const [px, py] = pts[i]
    const r = Math.hypot(x - px, y - py) * 0.62
    d += ` A${r1(r)} ${r1(r)} 0 0 1 ${r1(x)} ${r1(y)}`
  })
  return `${d} Z`
})()

/** A shout: spikes around an ellipse, one long one pointing down at the character. */
const BURST = (() => {
  const n = 26
  const pts: string[] = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const out = i % 2 === 0
    const long = i === 8
    const jig = out ? 1 + ((i * 37) % 7) / 60 : 1
    const rx = long ? 104 : out ? 98 * jig : 82
    const ry = long ? 66 : out ? 48 * jig : 36
    pts.push(`${r1(100 + rx * Math.cos(a))} ${r1(50 + ry * Math.sin(a))}`)
  }
  // eslint-disable-next-line lingui/no-unlocalized-strings -- SVG path data
  return `M${pts.join(" L")} Z`
})()

/**
 * The stage's speech bubble. It pops in with each greeting (remount it with a new key), shows
 * typing dots until the first word, then each word bobs in as it's said; the words' space is kept
 * from the start, so the bubble never changes size. The tail is drawn, so it joins the outline and
 * curves down to the character. Reduced motion: no pop, no bob, no dots.
 */
export function SpotBubble({ words, shown, name, look = "comic", shape = "rounded", className }: { words: string[]; shown: number; /** The character's name, for the `tag` look. */ name: string; look?: BubbleStyle; shape?: BubbleShape; className?: string }) {
  const drawn = shape === "cloud" || shape === "burst"
  return (
    <div data-look={look} data-shape={shape} className={cn("sb-wrap", className)}>
      <div className="sb-box">
        {drawn && (
          <svg aria-hidden className="sb-shape" viewBox="0 0 200 100" preserveAspectRatio="none">
            <path d={shape === "cloud" ? CLOUD : BURST} vectorEffect="non-scaling-stroke" />
          </svg>
        )}
        {look === "tag" && (
          <span aria-hidden className="sb-tag">
            {name}
          </span>
        )}
        <span className="relative block">
          {words.map((w, i) => (
            <span key={i}>
              <span className={cn("sb-word", i < shown && "sb-on")}>{w}</span>{" "}
            </span>
          ))}
          {shown === 0 && (
            <span aria-hidden className="sb-dots">
              <i />
              <i />
              <i />
            </span>
          )}
        </span>
        {shape === "cloud" ? (
          <span aria-hidden className="sb-puffs">
            <i />
            <i />
            <i />
          </span>
        ) : shape === "side" ? (
          <svg aria-hidden className="sb-tail sb-tail-side" viewBox="0 0 24 30" width="24" height="30">
            <path className="sb-tail-fill" d="M24 2 V24 C17 24 9 25 1 29 C8 21 15 12 24 2 Z" />
            <path className="sb-tail-line" d="M23 24 C17 24 9 25 1 29 C8 21 15 12 23 2" />
          </svg>
        ) : (
          !drawn && (
            <svg aria-hidden className="sb-tail" viewBox="0 0 30 22" width="30" height="22">
              <path className="sb-tail-fill" d="M2 0 H28 C24 6 19 13 9 21 C11 13 8 6 2 0 Z" />
              <path className="sb-tail-line" d="M28 1 C24 6 19 13 9 21 C11 13 8 6 2 1" />
            </svg>
          )
        )}
      </div>
    </div>
  )
}
