/* eslint-disable lingui/no-unlocalized-strings -- SVG data and colours */
import { useId, type ReactNode } from "react"
import type { AssistantId } from "@/hooks/use-assistant-prefs"

/**
 * Print-style stages: each character gets a small poster made of a few flat shapes in two or three
 * inks on paper, like a screen print, instead of a glossy painting. Three finishes of the same art:
 * `poster` flat inks; `riso` light grain and a halftone, like a risograph; `paper`
 * each layer a cut-out casting a small shadow. 400×400, anchored to the bottom; the middle stays
 * open for the bubble, the character stands on the floor band. The paper is `--ink-paper`, set by
 * spotlight.css from the app's card colour, so the poster follows light and dark.
 */
export type Finish = "poster" | "riso" | "paper"

type Ink = { a: string; b: string; c: string }
/** `c` is a see-through tint of `a`, so each poster is two inks on paper (and the tint works on light and dark paper). */
const tint = (hex: string, alpha = 0.24) => `rgba(${parseInt(hex.slice(1, 3), 16)}, ${parseInt(hex.slice(3, 5), 16)}, ${parseInt(hex.slice(5, 7), 16)}, ${alpha})`
export const INKS: Record<Exclude<AssistantId, "orb">, Ink> = {
  wizard: { a: "#24306c", b: "#e7a93a", c: tint("#24306c") },
  nerdy: { a: "#1e6b44", b: "#e58aa0", c: tint("#1e6b44") },
  emo: { a: "#2a1d45", b: "#9a6ae0", c: tint("#2a1d45") },
  rocker: { a: "#1a1416", b: "#d24a36", c: tint("#d24a36", 0.3) },
  singer: { a: "#2f6ccc", b: "#ff8fb4", c: tint("#2f6ccc") },
  skater: { a: "#4a43b8", b: "#ff874a", c: tint("#4a43b8") },
  painter: { a: "#2a2a2a", b: "#ffc93a", c: tint("#2a2a2a") },
  pirate: { a: "#1f3554", b: "#e8783a", c: tint("#1f3554") },
}

const rays = (cx: number, cy: number, n: number, r: number, from: number, to: number) =>
  Array.from({ length: n }, (_, i) => {
    const a0 = from + ((to - from) * i) / n
    const a1 = a0 + (to - from) / n / 2
    const p = (a: number) => `${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`
    return `M${cx} ${cy} L${p(a0)} L${p(a1)} Z`
  }).join(" ")

/** Each character's poster as layers, back to front. `tone` is the halftone fill (riso) or the ink itself. */
function layers(id: Exclude<AssistantId, "orb">, k: Ink, tone: (ink: string) => string): ReactNode[] {
  const ground = (h = 80) => <rect x="-40" y={400 - h} width="480" height={h + 40} fill={k.a} />
  switch (id) {
    case "wizard":
      return [
        <path d="M135 330 V240 A65 65 0 0 1 265 240 V330 Z" fill={tone(k.c)} />,
        <path d="M135 330 V240 A65 65 0 0 1 265 240 V330 Z" fill="none" stroke={k.a} strokeWidth="7" />,
        <path d="M338 52 A30 30 0 1 0 358 104 A25 25 0 1 1 338 52 Z" fill={k.b} />,
        <g fill={k.a}>
          <rect x="10" y="236" width="86" height="22" rx="3" />
          <rect x="22" y="258" width="74" height="26" rx="3" fill={k.b} />
          <rect x="4" y="284" width="96" height="40" rx="3" />
          <rect x="308" y="250" width="80" height="24" rx="3" fill={k.b} />
          <rect x="300" y="274" width="94" height="50" rx="3" />
        </g>,
        ground(),
      ]
    case "nerdy":
      return [
        <g fill="none" stroke={tone(k.c)} strokeWidth="2">
          {Array.from({ length: 11 }, (_, i) => (
            <path key={i} d={`M${i * 40} 0 V320 M0 ${i * 40} H400`} />
          ))}
        </g>,
        <circle cx="200" cy="210" r="118" fill={tone(k.c)} />,
        <circle cx="200" cy="210" r="118" fill="none" stroke={k.a} strokeWidth="6" />,
        <g fill={k.b}>
          <circle cx="250" cy="150" r="14" />
          <circle cx="140" cy="180" r="9" />
          <circle cx="280" cy="240" r="6" />
        </g>,
        <path d="M40 330 L40 300 L28 300 L28 290 L72 290 L72 300 L60 300 L60 330 Z M330 330 L345 250 H375 L390 330 Z" fill={k.b} />,
        ground(),
      ]
    case "emo":
      return [
        <rect x="-40" y="-40" width="480" height="480" fill={k.c} />,
        <g stroke={k.b} strokeWidth="2.5" strokeLinecap="round" opacity=".7">
          {Array.from({ length: 26 }, (_, i) => {
            const x = (i * 53) % 420
            const y = (i * 97) % 300
            return <path key={i} d={`M${x} ${y} l-10 22`} />
          })}
        </g>,
        <circle cx="290" cy="110" r="56" fill={k.b} />,
        <g>
          <circle cx="266" cy="96" r="50" fill="var(--ink-paper)" />
          <circle cx="266" cy="96" r="50" fill={k.c} />
        </g>,
        <rect x="-40" y="320" width="480" height="120" fill={k.b} />,
      ]
    case "rocker":
      return [
        <path d={rays(200, 330, 14, 520, Math.PI, Math.PI * 2)} fill={tone(k.c)} />,
        <path d="M0 200 h80 v130 h-80 Z M320 200 h80 v130 h-80 Z" fill={k.a} />,
        <g fill="var(--ink-paper)">
          <circle cx="40" cy="240" r="22" />
          <circle cx="40" cy="300" r="14" />
          <circle cx="360" cy="240" r="22" />
          <circle cx="360" cy="300" r="14" />
        </g>,
        <g fill={k.a}>
          <circle cx="40" cy="240" r="10" />
          <circle cx="360" cy="240" r="10" />
        </g>,
        <path d="M312 60 L282 120 H304 L288 170 L336 100 H312 L330 60 Z" fill={k.b} />,
        <rect x="-40" y="320" width="480" height="120" fill={k.b} />,
      ]
    case "singer":
      return [
        <path d="M200 300 C120 240 70 200 70 140 C70 95 105 65 145 65 C172 65 190 80 200 100 C210 80 228 65 255 65 C295 65 330 95 330 140 C330 200 280 240 200 300 Z" fill={tone(k.b)} />,
        <g fill="none" stroke={k.c} strokeWidth="5">
          <ellipse cx="200" cy="360" rx="190" ry="34" />
          <ellipse cx="200" cy="360" rx="130" ry="22" />
        </g>,
        <rect x="-40" y="320" width="480" height="120" fill={k.a} />,
        <g fill="none" stroke={k.c} strokeWidth="4">
          <ellipse cx="200" cy="356" rx="150" ry="24" />
          <ellipse cx="200" cy="356" rx="92" ry="14" />
        </g>,
      ]
    case "skater":
      return [
        <circle cx="290" cy="120" r="70" fill={tone(k.b)} />,
        <path d="M-10 230 h40 v-60 h36 v90 h30 v-40 h44 v80 H-10 Z M290 250 h34 v-70 h30 v50 h36 v90 H290 Z" fill={k.c} />,
        <path d="M-40 330 V250 Q60 250 90 330 Z M440 330 V250 Q340 250 310 330 Z" fill={k.a} />,
        ground(),
        <path d="M-40 338 H440" stroke={k.b} strokeWidth="5" strokeDasharray="22 16" />,
      ]
    case "painter":
      return [
        <path d="M30 120 C110 80 180 150 260 100 S370 90 390 130" fill="none" stroke={tone(k.b)} strokeWidth="46" strokeLinecap="round" />,
        <path d="M10 230 C80 200 120 250 190 222" fill="none" stroke={tone(k.c)} strokeWidth="34" strokeLinecap="round" />,
        <path d="M290 330 L330 170 L370 330 M310 250 H352" fill="none" stroke={k.a} strokeWidth="7" strokeLinecap="round" />,
        <rect x="300" y="160" width="62" height="74" fill="var(--ink-paper)" stroke={k.a} strokeWidth="5" transform="rotate(4 331 197)" />,
        <g>
          <circle cx="60" cy="305" r="12" fill="#ff5b5b" />
          <circle cx="84" cy="314" r="8" fill={k.c} />
          <circle cx="40" cy="318" r="7" fill={k.b} />
        </g>,
        ground(76),
      ]
    case "pirate":
      return [
        <circle cx="200" cy="300" r="120" fill={tone(k.b)} />,
        <rect x="-40" y="290" width="480" height="40" fill={k.c} />,
        <g fill="none" stroke="var(--ink-paper)" strokeWidth="4" strokeLinecap="round">
          <path d="M20 302 q15 -8 30 0 t30 0 M250 312 q15 -8 30 0 t30 0 M120 318 q15 -8 30 0" />
        </g>,
        <path d="M340 290 V120 M340 130 L392 260 H340 Z M336 140 L292 250 H336 Z" fill={k.a} stroke={k.a} strokeWidth="5" strokeLinejoin="round" />,
        ground(),
      ]
  }
}

/** The poster for one character, in one finish. */
export function Poster({ id, finish }: { id: Exclude<AssistantId, "orb">; finish: Finish }) {
  const u = useId()
  const k = INKS[id]
  const tones = [k.b, k.c]
  const tone = (ink: string) => (finish === "riso" ? `url(#ht-${u}-${tones.indexOf(ink)})` : ink)
  const art = layers(id, k, tone)
  return (
    <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full">
      <defs>
        {tones.map((ink, i) => (
          <pattern key={i} id={`ht-${u}-${i}`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(22)">
            <rect width="7" height="7" fill="var(--ink-paper)" />
            <rect width="7" height="7" fill={ink} opacity=".35" />
            <circle cx="3.5" cy="3.5" r="2.4" fill={ink} />
          </pattern>
        ))}
        <filter id={`cut-${u}`} filterUnits="userSpaceOnUse" x="-50" y="-50" width="500" height="500">
          <feDropShadow dx="1.5" dy="4" stdDeviation="1.4" floodColor="#2a1a0a" floodOpacity=".45" />
        </filter>
        <filter id={`grain-${u}`} filterUnits="userSpaceOnUse" x="-50" y="-50" width="500" height="500">
          <feTurbulence type="fractalNoise" baseFrequency={finish === "paper" ? "0.5" : "0.75"} numOctaves="3" seed="7" />
          <feColorMatrix values="0 0 0 0 0.15  0 0 0 0 0.1  0 0 0 0 0.05  0 0 0 -1.6 1.05" />
        </filter>
      </defs>
      <rect x="-40" y="-40" width="480" height="480" fill="var(--ink-paper)" />
      <g>
        {art.map((layer, i) => (
          <g key={i} filter={finish === "paper" ? `url(#cut-${u})` : undefined}>
            {layer}
          </g>
        ))}
      </g>
      {finish !== "poster" && <rect x="-40" y="-40" width="480" height="480" filter={`url(#grain-${u})`} opacity={finish === "riso" ? 0.2 : 0.14} style={{ mixBlendMode: "multiply" }} />}
    </svg>
  )
}
