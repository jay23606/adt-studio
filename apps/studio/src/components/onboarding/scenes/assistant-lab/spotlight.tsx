 
import type { CSSProperties, ReactNode } from "react"
import { msg } from "@lingui/core/macro"
import type { MessageDescriptor } from "@lingui/core"
import type { AssistantId } from "@/hooks/use-assistant-prefs"

/**
 * Each character's stage in the Spotlight picker: its accent colour, a one-line personality, and a
 * few small things floating around it in its own style (stars for Space, hearts for Sweet, notes
 * for Emo…). The particles drift slowly; with reduced motion they stay still.
 */
type Motion = "rise" | "fall" | "twinkle" | "drift"
interface Look {
  accent: string
  vibe: MessageDescriptor
  motion: Motion
  shapes: ((c: string) => ReactNode)[]
  colors: string[]
}

const sparkle = (c: string) => <path d="M0 -10 Q1.6 -1.6 10 0 Q1.6 1.6 0 10 Q-1.6 1.6 -10 0 Q-1.6 -1.6 0 -10Z" fill={c} />
const dot = (c: string) => <circle r="3.2" fill={c} />
const heart = (c: string) => <path d="M0 7 C-9 0 -11 -6 -7 -9.5 C-4 -12 0 -9.5 0 -7 C0 -9.5 4 -12 7 -9.5 C11 -6 9 0 0 7Z" fill={c} />
const bubble = (c: string) => <circle r="7" fill="none" stroke={c} strokeWidth="1.6" opacity=".9" />
const note = (c: string) => (
  <g fill={c} stroke={c}>
    <ellipse cx="-2" cy="6" rx="4.2" ry="3.2" stroke="none" transform="rotate(-20 -2 6)" />
    <path d="M1.6 5 V-9 L8 -6" fill="none" strokeWidth="2" strokeLinecap="round" />
  </g>
)
const atom = (c: string) => (
  <g fill="none" stroke={c} strokeWidth="1.5">
    <ellipse rx="10" ry="4" />
    <ellipse rx="10" ry="4" transform="rotate(60)" />
    <ellipse rx="10" ry="4" transform="rotate(-60)" />
    <circle r="2" fill={c} stroke="none" />
  </g>
)
const flask = (c: string) => <path d="M-3 -9 H3 M-2 -9 V-3 L-7 7 H7 L2 -3 V-9" fill="none" stroke={c} strokeWidth="1.6" strokeLinejoin="round" />
const planet = (c: string) => (
  <g>
    <circle r="7" fill={c} />
    <ellipse rx="13" ry="3.6" fill="none" stroke={c} strokeWidth="1.6" transform="rotate(-18)" opacity=".85" />
  </g>
)
const leaf = (c: string) => (
  <g>
    <path d="M0 -9 Q8 -2 0 9 Q-8 -2 0 -9Z" fill={c} />
    <path d="M0 -6 V7" stroke="rgba(0,0,0,.25)" strokeWidth="1" />
  </g>
)
const ball = (c: string) => (
  <g fill="none" stroke="rgba(0,0,0,.35)" strokeWidth="1.1">
    <circle r="7.5" fill={c} stroke="none" />
    <path d="M-7.5 0 H7.5 M0 -7.5 V7.5 M-5.3 -5.3 Q0 0 -5.3 5.3 M5.3 -5.3 Q0 0 5.3 5.3" />
  </g>
)
const sun = (c: string) => (
  <g stroke={c} strokeWidth="1.8" strokeLinecap="round">
    <circle r="4.5" fill={c} stroke="none" />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
      <path key={a} d="M0 -7.5 V-10.5" transform={`rotate(${a})`} />
    ))}
  </g>
)
const bolt = (c: string) => <path d="M2 -10 L-6 1 H0 L-2 10 L6 -1 H0Z" fill={c} />
const star = (c: string) => <path d="M0 -9 L2.6 -2.8 L9 -2.8 L3.8 1.2 L5.6 8 L0 4 L-5.6 8 L-3.8 1.2 L-9 -2.8 L-2.6 -2.8Z" fill={c} />
const blob = (c: string) => <path d="M-6 -4 Q-2 -10 4 -7 Q10 -3 6 4 Q2 10 -4 7 Q-10 2 -6 -4Z" fill={c} />
const coin = (c: string) => (
  <g>
    <circle r="7" fill={c} />
    <circle r="4.6" fill="none" stroke="rgba(0,0,0,.25)" strokeWidth="1.2" />
  </g>
)
const bokeh = (c: string) => <circle r="9" fill={c} opacity=".35" />

export const LOOKS: Record<AssistantId, Look> = {
  wizard: { accent: "#ffd65c", vibe: msg`Classic and cheerful`, motion: "twinkle", shapes: [sparkle, sparkle, dot], colors: ["#ffd65c", "#ffffff", "#9cc2ff"] },
  nerdy: { accent: "#7dffa0", vibe: msg`Curious, loves the details`, motion: "rise", shapes: [atom, bubble, flask, bubble], colors: ["#9dffb6", "#c9ffd6"] },
  emo: { accent: "#c08cff", vibe: msg`Chill, a little moody`, motion: "rise", shapes: [note, sparkle, note], colors: ["#d2b0ff", "#ffffff"] },
  rocker: { accent: "#ff6b4a", vibe: msg`Loud, bold, all in`, motion: "rise", shapes: [note, bolt, note, sparkle], colors: ["#ffcf4a", "#ff8a5c", "#ffffff"] },
  singer: { accent: "#a8d8ff", vibe: msg`Sparkly and sweet`, motion: "twinkle", shapes: [heart, sparkle, note, sparkle], colors: ["#cfe9ff", "#ffffff", "#ff9ac0"] },
  skater: { accent: "#a9a6ff", vibe: msg`Laid-back and fearless`, motion: "drift", shapes: [star, heart, dot], colors: ["#ffd65c", "#ff9ac0", "#8ff0d2"] },
  painter: { accent: "#ffd84a", vibe: msg`Creative and colourful`, motion: "fall", shapes: [blob, blob, dot], colors: ["#ff6b6b", "#4ab3ff", "#7ee07e", "#b07cff", "#ffd84a"] },
  pirate: { accent: "#ffc45c", vibe: msg`Bold treasure hunter`, motion: "fall", shapes: [coin, sparkle, coin], colors: ["#ffcf4a", "#fff1b8"] },
  orb: { accent: "#9cc2ff", vibe: msg`Quiet and neutral`, motion: "drift", shapes: [bokeh, bokeh, dot], colors: ["#9cc2ff", "#ffffff"] },
}

/* Fixed spots so the scene is the same each time (x and y in %, size, delay in s). */
const SPOTS: [number, number, number, number][] = [
  [10, 22, 1.1, 0],
  [86, 16, 0.9, 1.2],
  [20, 62, 0.8, 2.1],
  [80, 54, 1.2, 0.6],
  [6, 84, 0.7, 2.8],
  [92, 80, 0.85, 1.7],
  [30, 10, 0.6, 3.3],
  [70, 34, 0.65, 2.4],
  [52, 8, 0.55, 0.9],
  [40, 88, 0.6, 3.8],
]

export function SpotParticles({ id }: { id: AssistantId }) {
  const look = LOOKS[id]
  return (
    <div aria-hidden className="lab-particles" data-motion={look.motion}>
      {SPOTS.map(([x, y, s, delay], i) => (
        <svg
          key={i}
          viewBox="-14 -14 28 28"
          className="lab-particle"
          style={{ left: `${x}%`, top: `${y}%`, width: 28 * s, height: 28 * s, animationDelay: `${delay}s, ${delay * 0.37}s`, "--i": i } as CSSProperties}
        >
          {look.shapes[i % look.shapes.length](look.colors[i % look.colors.length])}
        </svg>
      ))}
    </div>
  )
}
