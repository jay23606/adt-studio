import type { ReactNode } from "react"
import type { AssistantId } from "@/hooks/use-assistant-prefs"

/**
 * Each character's stage drawn in SVG (the `svg` backdrop): a few flat shapes on a 400x400 canvas
 * that covers the stage. The detail sits at the edges; the middle stays open for the speech bubble
 * and the floor in the lower middle for the character. Small lights twinkle (`as-sv-tw`) and beams
 * sway (`as-sv-sway`) unless reduced motion is on.
 */

/** A row of bulbs along a gentle curve from (x1, y) to (x2, y), sagging by `sag`. */
function Bulbs({ x1, x2, y, sag, n, color }: { x1: number; x2: number; y: number; sag: number; n: number; color: string }) {
  const at = (t: number) => [x1 + (x2 - x1) * t, y + sag * 4 * t * (1 - t)] as const
  return (
    <g>
      <path d={`M${x1} ${y} Q${(x1 + x2) / 2} ${y + sag * 2} ${x2} ${y}`} fill="none" stroke="rgba(0,0,0,.35)" strokeWidth="1.5" />
      {Array.from({ length: n }, (_, i) => {
        const [x, yy] = at((i + 0.5) / n)
        return <circle key={i} className="as-sv-tw" cx={x} cy={yy + 4} r="3.6" fill={color} style={{ animationDelay: `${(i % 4) * 0.4}s` }} />
      })}
    </g>
  )
}

function Stars({ pts, color = "#fff" }: { pts: [number, number, number][]; color?: string }) {
  return (
    <g fill={color}>
      {pts.map(([x, y, r], i) => (
        <circle key={i} className="as-sv-tw" cx={x} cy={y} r={r} style={{ animationDelay: `${(i % 5) * 0.5}s` }} />
      ))}
    </g>
  )
}

/** A floor: a soft lit ellipse the character stands on. */
function Floor({ color, glow }: { color: string; glow: string }) {
  return (
    <g>
      <rect x="0" y="300" width="400" height="100" fill={color} />
      <ellipse cx="200" cy="352" rx="150" ry="34" fill={glow} opacity=".55" />
    </g>
  )
}

function Shelf({ x, flip = false }: { x: number; flip?: boolean }) {
  const spines = ["#c0504d", "#e2b04a", "#4f81bd", "#9bbb59", "#8064a2", "#f79646"]
  return (
    <g transform={flip ? `translate(${x * 2 + 70} 0) scale(-1 1)` : undefined}>
      <rect x={x} y="70" width="70" height="232" rx="4" fill="#3a2a1e" />
      {[0, 1, 2, 3].map((r) => (
        <g key={r}>
          <rect x={x} y={124 + r * 56} width="70" height="6" fill="#5a3f2a" />
          {[0, 1, 2, 3, 4].map((b) => (
            <rect key={b} x={x + 6 + b * 12} y={84 + r * 56 - (b % 2) * 4} width="10" height={40 + (b % 2) * 4} rx="1.5" fill={spines[(r * 2 + b) % spines.length]} opacity=".85" />
          ))}
        </g>
      ))}
    </g>
  )
}

const heartAt = (t: number) => [200 + 7.2 * 16 * Math.sin(t) ** 3, 150 - 7.2 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))] as const
/** The outline (smooth) and the bulbs along it. */
const HEART_LINE = Array.from({ length: 120 }, (_, i) => heartAt((i / 120) * Math.PI * 2))
const HEART = Array.from({ length: 22 }, (_, i) => heartAt((i / 22) * Math.PI * 2))

const SCENES: Record<Exclude<AssistantId, "orb">, ReactNode> = {
  wizard: (
    <>
      <rect width="400" height="400" fill="url(#sv-wizard)" />
      <path d="M150 230 V120 A50 50 0 0 1 250 120 V230 Z" fill="#0b1640" stroke="#c9a34a" strokeWidth="6" />
      <Stars pts={[[175, 120, 1.8], [215, 105, 1.4], [230, 150, 2], [190, 175, 1.3], [205, 205, 1.6], [168, 200, 1.2]]} color="#ffe9a8" />
      <Shelf x={0} />
      <Shelf x={330} flip />
      {[[105, 110], [300, 90], [95, 200], [310, 185]].map(([x, y], i) => (
        <g key={i} className="as-sv-float" style={{ animationDelay: `${i * 0.7}s` }}>
          <rect x={x - 4} y={y} width="8" height="18" rx="2" fill="#f5ead0" />
          <ellipse className="as-sv-tw" cx={x} cy={y - 5} rx="4" ry="7" fill="#ffd65c" />
        </g>
      ))}
      <Floor color="#162a66" glow="#ffd65c" />
    </>
  ),
  nerdy: (
    <>
      <rect width="400" height="400" fill="url(#sv-nerdy)" />
      <rect x="110" y="60" width="180" height="110" rx="8" fill="#1e4a2c" stroke="#8a5a32" strokeWidth="8" />
      <g fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="2.5" strokeLinecap="round">
        <circle cx="150" cy="105" r="16" />
        <path d="M185 125 L205 90 L225 125 Z" />
        <path d="M240 100 q10 -14 20 0 t20 0" />
        <ellipse cx="200" cy="148" rx="18" ry="6" />
      </g>
      <rect x="10" y="190" width="90" height="8" rx="2" fill="#6b4a2c" />
      <rect x="300" y="210" width="90" height="8" rx="2" fill="#6b4a2c" />
      {[
        [30, 190, "#7dffa0"],
        [62, 190, "#5fd4ff"],
        [325, 210, "#ffd65c"],
        [360, 210, "#7dffa0"],
      ].map(([x, y, c], i) => (
        <g key={i}>
          <path d={`M${+x - 5} ${+y - 34} h10 v10 l10 22 a3 3 0 0 1 -3 2 h-24 a3 3 0 0 1 -3 -2 l10 -22 z`} fill="rgba(255,255,255,.25)" stroke="rgba(255,255,255,.6)" strokeWidth="1.5" />
          <path d={`M${+x - 12} ${+y - 12} h24 l3 10 h-30 z`} fill={c as string} className="as-sv-tw" style={{ animationDelay: `${i * 0.6}s` }} />
        </g>
      ))}
      <Stars pts={[[40, 140, 3], [52, 120, 2], [370, 170, 3], [358, 150, 2]]} color="rgba(160,255,190,.8)" />
      <Floor color="#16381f" glow="#7dffa0" />
    </>
  ),
  emo: (
    <>
      <rect width="400" height="400" fill="url(#sv-emo)" />
      <Bulbs x1={0} x2={400} y={30} sag={22} n={11} color="#ffe9b0" />
      <rect className="as-sv-tw" x="40" y="80" width="8" height="200" rx="4" fill="#c08cff" />
      <rect className="as-sv-tw" x="352" y="80" width="8" height="200" rx="4" fill="#ff7ad9" style={{ animationDelay: "1s" }} />
      <g fill="#1a1029" stroke="#3a2a55" strokeWidth="2">
        <rect x="60" y="230" width="60" height="72" rx="4" />
        <rect x="280" y="230" width="60" height="72" rx="4" />
      </g>
      <g fill="#2a1f40">
        <circle cx="90" cy="266" r="20" />
        <circle cx="310" cy="266" r="20" />
      </g>
      <Floor color="#24163d" glow="#c08cff" />
    </>
  ),
  rocker: (
    <>
      <rect width="400" height="400" fill="url(#sv-rocker)" />
      <g className="as-sv-sway" style={{ transformOrigin: "90px 0px" }}>
        <path d="M80 0 L100 0 L190 320 L120 320 Z" fill="rgba(255,170,90,.18)" />
      </g>
      <g className="as-sv-sway" style={{ transformOrigin: "310px 0px", animationDelay: "-2s" }}>
        <path d="M300 0 L320 0 L280 320 L210 320 Z" fill="rgba(255,120,60,.18)" />
      </g>
      {[20, 330].map((x) => (
        <g key={x}>
          <rect x={x} y="150" width="50" height="152" rx="4" fill="#160707" stroke="#3a1212" strokeWidth="2" />
          <circle cx={x + 25} cy="190" r="16" fill="#2a0e0e" stroke="#4a1a1a" strokeWidth="3" />
          <circle cx={x + 25} cy="250" r="20" fill="#2a0e0e" stroke="#4a1a1a" strokeWidth="3" />
        </g>
      ))}
      {[0, 340].map((x, i) => (
        <path key={x} className="as-sv-tw" style={{ animationDelay: `${i * 0.5}s` }} d={`M${x} 300 q15 -40 25 -10 q8 -30 18 -56 q12 30 6 50 q12 -14 11 16 z`} fill="#ff7a2a" />
      ))}
      <Floor color="#2a0a0a" glow="#ff8a4a" />
    </>
  ),
  singer: (
    <>
      <rect width="400" height="400" fill="url(#sv-singer)" />
      <path d={`M${HEART_LINE.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L")} Z`} fill="none" stroke="rgba(220,240,255,.55)" strokeWidth="5" strokeLinejoin="round" />
      {HEART.map(([x, y], i) => (
        <circle key={i} className="as-sv-tw" cx={x} cy={y} r="4.2" fill="#fff" style={{ animationDelay: `${(i % 6) * 0.3}s` }} />
      ))}
      {[
        [40, 50],
        [360, 70],
      ].map(([x, y]) => (
        <g key={x}>
          <line x1={x} y1="0" x2={x} y2={y - 22} stroke="rgba(255,255,255,.5)" strokeWidth="1.5" />
          <circle cx={x} cy={y} r="22" fill="#c9d8ea" />
          <path d={`M${x - 22} ${y} h44 M${x} ${y - 22} v44 M${x - 19} ${y - 11} h38 M${x - 19} ${y + 11} h38`} stroke="rgba(80,110,150,.45)" strokeWidth="1.5" />
          <circle className="as-sv-tw" cx={x - 8} cy={y - 8} r="4" fill="#fff" />
        </g>
      ))}
      <Floor color="#2c5a8e" glow="#dff0ff" />
      <ellipse cx="200" cy="340" rx="120" ry="22" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="3" />
    </>
  ),
  skater: (
    <>
      <rect width="400" height="400" fill="url(#sv-skater)" />
      <circle cx="320" cy="150" r="34" fill="#ffb36b" opacity=".85" />
      <path d="M0 230 V180 h30 v-40 h26 v60 h20 v-30 h34 v50 h30 v-70 h28 v70 h40 v-36 h30 v36 h36 v-56 h26 v56 h30 v-24 h40 V230 Z" fill="#3a3478" opacity=".8" />
      <rect x="0" y="230" width="400" height="70" fill="#5a52a8" />
      <path d="M0 300 V200 Q0 300 90 300 Z" fill="#8f86e0" />
      <path d="M400 300 V200 Q400 300 310 300 Z" fill="#8f86e0" />
      <Bulbs x1={0} x2={400} y={60} sag={18} n={9} color="#ffd65c" />
      <Floor color="#4a4296" glow="#ffb36b" />
    </>
  ),
  painter: (
    <>
      <rect width="400" height="400" fill="url(#sv-painter)" />
      <rect x="250" y="50" width="110" height="130" rx="50" fill="#bfe6ff" stroke="#fff4cc" strokeWidth="8" />
      <path d="M305 50 V180 M250 115 H360" stroke="#fff4cc" strokeWidth="5" />
      <g>
        <path d="M60 300 L95 120 M130 300 L95 120 M95 120 V300" stroke="#8a5a32" strokeWidth="6" strokeLinecap="round" />
        <rect x="52" y="140" width="86" height="96" rx="4" fill="#fffaf0" stroke="#8a5a32" strokeWidth="4" />
        <circle cx="80" cy="170" r="14" fill="#ff6b6b" />
        <circle cx="110" cy="190" r="16" fill="#4ab3ff" />
        <circle cx="86" cy="210" r="11" fill="#7ee07e" />
      </g>
      <Floor color="#c8932a" glow="#fff1a8" />
      {[
        [300, 340, "#ff6b6b"],
        [330, 360, "#4ab3ff"],
        [90, 360, "#b07cff"],
      ].map(([x, y, c]) => (
        <ellipse key={`${x}`} cx={x as number} cy={y as number} rx="14" ry="5" fill={c as string} opacity=".8" />
      ))}
    </>
  ),
  pirate: (
    <>
      <rect width="400" height="400" fill="url(#sv-pirate)" />
      <circle cx="270" cy="200" r="38" fill="#ffd27a" />
      <rect x="0" y="210" width="400" height="60" fill="#2a4a6a" />
      <path d="M0 222 h400 M0 240 h400" stroke="rgba(255,210,122,.35)" strokeWidth="2" strokeDasharray="20 14" />
      <rect x="40" y="0" width="16" height="300" fill="#5a3a1e" />
      <path d="M56 20 L150 300 M56 60 L120 300 M48 30 L0 220" stroke="rgba(40,20,10,.7)" strokeWidth="2.5" />
      <rect x="0" y="262" width="400" height="14" rx="3" fill="#6a4422" />
      {Array.from({ length: 13 }, (_, i) => (
        <rect key={i} x={i * 32 + 8} y="276" width="8" height="26" fill="#5a3a1e" />
      ))}
      <g>
        <rect x="322" y="300" width="44" height="54" rx="10" fill="#7a4e26" />
        <path d="M322 316 h44 M322 338 h44" stroke="#3a2412" strokeWidth="3" />
      </g>
      <Floor color="#4a2c12" glow="#ffc45c" />
    </>
  ),
}

const SKIES: Record<Exclude<AssistantId, "orb">, [string, string]> = {
  wizard: ["#0d1a45", "#1d3a8a"],
  nerdy: ["#0f2a1a", "#2a6a3e"],
  emo: ["#160d26", "#3a1f5e"],
  rocker: ["#1a0404", "#6a1410"],
  singer: ["#163a66", "#4a86c4"],
  skater: ["#3a3478", "#ff9a6b"],
  painter: ["#e8b84a", "#ffe08a"],
  pirate: ["#3a1e3a", "#ff9a4a"],
}

export function SvgScene({ id }: { id: Exclude<AssistantId, "orb"> }) {
  const [top, bottom] = SKIES[id]
  return (
    <svg aria-hidden viewBox="0 0 400 400" preserveAspectRatio="xMidYMax slice" className="as-spot-svg">
      <defs>
        <linearGradient id={`sv-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      {SCENES[id]}
    </svg>
  )
}
