import type { CSSProperties } from "react"
import { cn } from "@/lib/utils"

/** Star colours: gold, the accent, a pink and a mint, so it reads as confetti-lite on any character. */
const COLORS = ["#ffc53d", "var(--ap-accent)", "#ff7eb6", "#ffc53d", "#5ed6b4", "var(--ap-accent)"]

/** A little irregularity per star (fixed, so every burst looks the same and renders stay pure). */
const JITTER = [0.1, -0.15, 0.2, -0.05, 0.12, -0.2, 0.05, -0.1, 0.18, -0.12, 0.08, -0.18]

/**
 * A one-off burst of small four-point stars flying out from the middle of its box, and a soft ring
 * opening behind them (picker.css). Mount it (keyed by the pick) to play it once; it is gone from
 * view after ~0.8 s. Decoration only; hidden with reduced motion. Not for the calm light, which
 * never throws confetti.
 *   count   how many stars
 *   reach   how far they fly, in px from the middle
 *   size    the largest star, in px
 */
export function SparkleBurst({ count = 8, reach = 44, size = 10, delay = 0, className }: { count?: number; reach?: number; size?: number; delay?: number; className?: string }) {
  return (
    <span aria-hidden className={cn("ap-burst", className)} style={{ "--ap-burst-delay": `${delay}ms` } as CSSProperties}>
      <span className="ap-burst-ring" style={{ width: reach * 1.3, height: reach * 1.3 }} />
      {Array.from({ length: count }, (_, i) => {
        const jitter = JITTER[i % JITTER.length]
        const angle = ((i + jitter) / count) * Math.PI * 2 - Math.PI / 2
        const distance = reach * (0.82 + Math.abs(jitter))
        const s = size * (i % 3 === 0 ? 1 : i % 3 === 1 ? 0.75 : 0.6)
        const style = {
          "--x": `${(Math.cos(angle) * distance).toFixed(1)}px`,
          "--y": `${(Math.sin(angle) * distance).toFixed(1)}px`,
          "--r": `${Math.round(jitter * 400 + 90)}deg`,
          "--d": `${(i % 4) * 25}ms`,
          width: s,
          height: s,
          color: COLORS[i % COLORS.length],
        } as CSSProperties
        return (
          <svg key={i} viewBox="0 0 10 10" className="ap-star" style={style}>
            <path d="M5 0 C5.6 3.4 6.6 4.4 10 5 C6.6 5.6 5.6 6.6 5 10 C4.4 6.6 3.4 5.6 0 5 C3.4 4.4 4.4 3.4 5 0 Z" fill="currentColor" />
          </svg>
        )
      })}
    </span>
  )
}
