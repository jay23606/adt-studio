import { useId, type CSSProperties, type ReactNode } from "react"
import { Trans, useLingui } from "@lingui/react/macro"
import { useLingui as useLinguiRuntime } from "@lingui/react"
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAssistantPrefs, type AssistantId } from "@/hooks/use-assistant-prefs"
import { assistantArt, assistantOption } from "@/components/wizard/auto/guided/shared/assistants"
import { useJustPicked } from "@/components/wizard/auto/guided/shared/AssistantPicker/useJustPicked"
import { LiveBuddy, SpeechBubble, useGreeting } from "@/components/wizard/auto/guided/shared/live/LiveBuddy"
import { Orb } from "@/components/wizard/auto/guided/shared/Orb"
import { LOOKS, SpotParticles } from "./spotlight"
import "./lab.css"

type Char = Exclude<AssistantId, "orb">
export interface VariantProps {
  cast: Char[]
}

/* The onboarding's accent on the picker parts (blue on stable, violet on beta). */
// eslint-disable-next-line lingui/no-unlocalized-strings -- Tailwind classes
const ACCENT = "[--ap-accent:var(--ob-accent)] [--ap-accent-fg:var(--ob-accent-strong)] [--ap-accent-soft:rgba(var(--ob-accent-rgb),0.16)]"

/** The pick on this screen: the saved assistant (if it is in the cast), `choose` to change it, and the greeting it plays. */
function usePicked(cast: Char[]) {
  const [prefs] = useAssistantPrefs()
  const { pick, choose } = useJustPicked()
  const saved = prefs.assistant
  const current: AssistantId = saved === "orb" || (cast as AssistantId[]).includes(saved) ? saved : cast[0]
  const greet = useGreeting(current, `${current}-${pick?.n ?? 0}`)
  return { current, choose, greet }
}

function Header({ title, center, children }: { title?: ReactNode; center?: boolean; children?: ReactNode }) {
  return (
    <div className={cn(center && "text-center")}>
      <div className={cn("mb-1.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ob-accent-strong)]", center && "justify-center")}>
        <Sparkles className="h-4 w-4" strokeWidth={2.4} />
        <Trans>Your assistant</Trans>
      </div>
      <h2 className="text-balance text-[26px] font-semibold leading-[1.08] tracking-[-0.02em] text-[var(--ob-fg)]">{title ?? <Trans>Meet your assistant</Trans>}</h2>
      {children && <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--ob-muted)]">{children}</p>}
    </div>
  )
}

/** "Prefer no character?": picks the calm light. */
function CalmLink({ on, onPick, className }: { on: boolean; onPick: () => void; className?: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onPick}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12.5px] transition-colors",
        on ? "border-[var(--ob-accent)] bg-[rgba(var(--ob-accent-rgb),0.12)] text-[var(--ob-accent-strong)]" : "border-dashed border-[var(--ob-border)] text-[var(--ob-muted)] hover:text-[var(--ob-fg)]",
        className,
      )}
    >
      <Orb size={16} still />
      <Trans>Prefer no character? Use a calm light</Trans>
    </button>
  )
}

/** The greeting: a live character and its speech bubble. */
function Greeter({ id, greet, size, tail = "down", bubbleClass }: { id: AssistantId; greet: ReturnType<typeof useGreeting>; size: number; tail?: "down" | "left"; bubbleClass?: string }) {
  const bubble = <SpeechBubble words={greet.words} shown={greet.shown} tail={tail} className={cn("max-w-[300px]", bubbleClass)} />
  const buddy = <LiveBuddy id={id} size={size} phase={greet.phase} beat={greet.shown} onPoke={greet.poke} />
  return tail === "left" ? (
    <div className="flex items-center gap-3">
      {buddy}
      {bubble}
    </div>
  ) : (
    <div className="flex flex-col items-center gap-2">
      {bubble}
      {buddy}
    </div>
  )
}

function useName() {
  const { i18n } = useLinguiRuntime()
  return (id: AssistantId) => i18n._(assistantOption(id).label)
}

/** A native radio inside a label: arrow keys move between the choices and pick. */
function Radio({ group, id, checked, onPick, className, style, children }: { group: string; id: AssistantId; checked: boolean; onPick: (id: AssistantId) => void; className?: string; style?: CSSProperties; children?: ReactNode }) {
  const name = useName()
  return (
    <label data-checked={checked || undefined} title={name(id)} className={cn("lab-radio cursor-pointer", className)} style={style}>
      <input type="radio" name={group} value={id} checked={checked} onChange={() => onPick(id)} aria-label={name(id)} className="sr-only" />
      {children}
    </label>
  )
}

/* ------------------------------------------------------------------ Bookshelf */

/** One shelf of standing books; the picked one has left its spot (a faint outline stays). */
function Shelf({ cast, current, onPick, book, className }: { cast: Char[]; current: AssistantId; onPick: (id: AssistantId) => void; book: number; className?: string }) {
  const { t } = useLingui()
  const group = useId()
  return (
    <div className={cn("lab-shelf", className)}>
      <div role="radiogroup" aria-label={t`Assistant`} className="flex items-end justify-around gap-1 px-3">
        {cast.map((id) => (
          <Radio key={id} group={group} id={id} checked={current === id} onPick={onPick} className="lab-book" style={{ width: book, height: book }}>
            <img src={assistantArt(id, "hello")} alt="" draggable={false} className="size-full object-contain object-bottom" />
          </Radio>
        ))}
      </div>
      <div className="lab-plank" />
    </div>
  )
}

/** Bookshelf, stage on top: the picked book jumps off the shelf onto the stage above and says hi. */
export function ShelfStage({ cast }: VariantProps) {
  const { current, choose, greet } = usePicked(cast)
  return (
    <div className={`animate-onboarding-fade-in flex h-full w-full flex-col px-10 pb-5 pt-6 ${ACCENT}`}>
      <Header title={<Trans>Pick a book to help you</Trans>}>
        <Trans>They all help the same way. Pick the one you like.</Trans>
      </Header>
      <div className="flex min-h-0 flex-1 items-center justify-center">
        <Greeter key={current} id={current} greet={greet} size={180} tail="left" />
      </div>
      <Shelf cast={cast} current={current} onPick={choose} book={Math.min(92, Math.floor(760 / cast.length) - 8)} />
      <div className="mt-3 flex justify-center">
        <CalmLink on={current === "orb"} onPick={() => choose("orb")} />
      </div>
    </div>
  )
}

/** Bookcase: a small bookcase on the left (two shelves), the stage on the right where the picked book stands. */
export function ShelfCase({ cast }: VariantProps) {
  const { t } = useLingui()
  const group = useId()
  const { current, choose, greet } = usePicked(cast)
  const rows = [cast.slice(0, Math.ceil(cast.length / 2)), cast.slice(Math.ceil(cast.length / 2))]
  return (
    <div className={`animate-onboarding-fade-in flex h-full w-full items-stretch gap-7 px-10 py-7 ${ACCENT}`}>
      <div className="flex w-[46%] min-w-0 flex-col justify-center">
        <Header>
          <Trans>Take a book off the shelf. They all help the same way.</Trans>
        </Header>
        <div role="radiogroup" aria-label={t`Assistant`} className="lab-case mt-4">
          {rows.map((row, r) => (
            <div key={r} className="lab-case-row">
              {row.map((id) => (
                <Radio key={id} group={group} id={id} checked={current === id} onPick={choose} className="lab-book" style={{ width: 74, height: 74 }}>
                  <img src={assistantArt(id, "hello")} alt="" draggable={false} className="size-full object-contain object-bottom" />
                </Radio>
              ))}
            </div>
          ))}
        </div>
        <CalmLink className="mt-3 self-start" on={current === "orb"} onPick={() => choose("orb")} />
      </div>
      <Stage>
        <Greeter key={current} id={current} greet={greet} size={200} />
      </Stage>
    </div>
  )
}

/** Step forward: big books on one shelf, no separate stage. The picked one steps forward off the shelf and talks from there. */
export function ShelfStep({ cast }: VariantProps) {
  const { t } = useLingui()
  const group = useId()
  const { current, choose, greet } = usePicked(cast)
  const book = Math.min(104, Math.floor(780 / cast.length) - 6)
  return (
    <div className={`animate-onboarding-fade-in relative flex h-full w-full flex-col px-10 pb-5 pt-6 ${ACCENT}`}>
      <Header center title={<Trans>Who should help you?</Trans>}>
        <Trans>Pick a book. They all help the same way.</Trans>
      </Header>
      <div className="relative flex min-h-0 flex-1 flex-col justify-end">
        <div className="lab-shelf">
          <div role="radiogroup" aria-label={t`Assistant`} className="flex items-end justify-around gap-1 px-3">
            {cast.map((id, i) => {
              const on = current === id
              // The bubble leans inward at the ends of the shelf, so it never leaves the card.
              const lean = i === 0 ? "left-0" : i === cast.length - 1 ? "right-0" : "left-1/2 -translate-x-1/2"
              return (
                <Radio key={id} group={group} id={id} checked={on} onPick={choose} className="lab-book lab-step relative" style={{ width: book, height: book }}>
                  {on ? (
                    <span className="lab-step-out absolute bottom-0 left-1/2 flex -translate-x-1/2 flex-col items-center">
                      <SpeechBubble words={greet.words} shown={greet.shown} tail="none" className={cn("absolute bottom-full mb-2 w-[250px] text-[13.5px]", lean)} />
                      <LiveBuddy key={id} id={id} size={Math.round(book * 1.75)} phase={greet.phase} beat={greet.shown} onPoke={greet.poke} />
                    </span>
                  ) : (
                    <img src={assistantArt(id, "hello")} alt="" draggable={false} className="size-full object-contain object-bottom" />
                  )}
                </Radio>
              )
            })}
          </div>
          <div className="lab-plank" />
        </div>
      </div>
      <div className="mt-3 flex justify-center">
        <CalmLink on={current === "orb"} onPick={() => choose("orb")} />
      </div>
      {current === "orb" && (
        <div className="pointer-events-none absolute inset-x-0 top-[34%] flex justify-center">
          <Greeter id="orb" greet={greet} size={110} tail="left" />
        </div>
      )}
    </div>
  )
}

/** The soft stage the onboarding already uses for the preview. */
function Stage({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn("relative flex min-w-0 flex-1 flex-col items-center justify-center overflow-hidden rounded-[22px] border border-[var(--ob-border)] px-6 py-6", className)}
      style={{
        background:
          "radial-gradient(120% 85% at 50% 30%, var(--ob-surface) 0%, color-mix(in oklab, var(--ob-accent) 7%, var(--ob-bg)) 55%, color-mix(in oklab, var(--ob-accent) 16%, var(--ob-bg)) 100%)",
      }}
    >
      {children}
    </div>
  )
}

/* ------------------------------------------------------------------ Character select */

function useStep(cast: Char[], current: AssistantId, choose: (id: AssistantId) => void) {
  const all: AssistantId[] = [...cast, "orb"]
  const i = Math.max(0, all.indexOf(current))
  return { all, i, go: (d: number) => choose(all[(i + d + all.length) % all.length]) }
}

function Arrow({ dir, onClick }: { dir: -1 | 1; onClick: () => void }) {
  const { t } = useLingui()
  const Icon = dir < 0 ? ChevronLeft : ChevronRight
  return (
    <button type="button" onClick={onClick} aria-label={dir < 0 ? t`Previous assistant` : t`Next assistant`} className="grid size-11 shrink-0 place-items-center rounded-full border border-[var(--ob-border)] bg-[var(--ob-surface)] text-[var(--ob-fg)] shadow-sm transition-colors hover:border-[var(--ob-accent)] hover:text-[var(--ob-accent-strong)]">
      <Icon className="size-5" />
    </button>
  )
}

/** Round heads: the radio group under the stage. */
function Heads({ all, current, onPick, size = 46 }: { all: AssistantId[]; current: AssistantId; onPick: (id: AssistantId) => void; size?: number }) {
  const { t } = useLingui()
  const group = useId()
  return (
    <div role="radiogroup" aria-label={t`Assistant`} className="flex flex-wrap justify-center gap-1.5">
      {all.map((id) => (
        <Radio key={id} group={group} id={id} checked={current === id} onPick={onPick} className="lab-head grid place-items-center rounded-full" style={{ width: size, height: size }}>
          {id === "orb" ? <Orb size={Math.round(size * 0.5)} still /> : <img src={assistantArt(id, "avatar")} alt="" draggable={false} className="size-[86%] object-contain" />}
        </Radio>
      ))}
    </div>
  )
}

/** Character select: one at a time on a stage with arrows; the heads below jump straight to one. */
export function SelectStage({ cast }: VariantProps) {
  const name = useName()
  const { current, choose, greet } = usePicked(cast)
  const { all, go } = useStep(cast, current, choose)
  return (
    <div className={`animate-onboarding-fade-in flex h-full w-full flex-col px-10 pb-5 pt-6 ${ACCENT}`}>
      <Header center />
      <Stage className="mt-3 min-h-0 flex-1 flex-row gap-4 py-3">
        <Arrow dir={-1} onClick={() => go(-1)} />
        <div className="flex min-w-0 flex-1 flex-col items-center">
          <Greeter key={current} id={current} greet={greet} size={180} />
          <div className="mt-1 text-[22px] font-semibold tracking-tight text-[var(--ob-fg)]">{name(current)}</div>
        </div>
        <Arrow dir={1} onClick={() => go(1)} />
      </Stage>
      <div className="mt-3">
        <Heads all={all} current={current} onPick={choose} />
      </div>
    </div>
  )
}

/** Carousel: the picked one big in the middle, its neighbours smaller and faded on each side. */
export function SelectCarousel({ cast }: VariantProps) {
  const name = useName()
  const { i18n } = useLinguiRuntime()
  const { current, choose, greet } = usePicked(cast)
  const { all, i, go } = useStep(cast, current, choose)
  const at = (d: number) => all[(i + d + all.length) % all.length]
  const side = (id: AssistantId, d: number) => (
    <button type="button" tabIndex={-1} aria-hidden onClick={() => go(d)} className={cn("lab-side grid shrink-0 place-items-center", Math.abs(d) === 2 ? "lab-side-far" : "")} style={{ width: Math.abs(d) === 2 ? 74 : 104, height: Math.abs(d) === 2 ? 74 : 104 }}>
      {id === "orb" ? <Orb size={Math.abs(d) === 2 ? 34 : 46} still /> : <img src={assistantArt(id, "hello")} alt="" draggable={false} className="size-full object-contain" />}
    </button>
  )
  return (
    <div className={`animate-onboarding-fade-in flex h-full w-full flex-col px-8 pb-5 pt-6 ${ACCENT}`}>
      <Header center />
      <div className="relative mt-2 flex min-h-0 flex-1 items-end justify-center gap-2 pb-2">
        <div className="lab-floor" />
        <div className="mb-10 flex items-end gap-1">
          {side(at(-2), -2)}
          {side(at(-1), -1)}
        </div>
        <div className="flex flex-col items-center">
          <Greeter key={current} id={current} greet={greet} size={190} />
        </div>
        <div className="mb-10 flex items-end gap-1">
          {side(at(1), 1)}
          {side(at(2), 2)}
        </div>
      </div>
      <div className="flex items-center justify-center gap-4">
        <Arrow dir={-1} onClick={() => go(-1)} />
        <div className="min-w-[180px] text-center">
          <div className="text-[20px] font-semibold tracking-tight text-[var(--ob-fg)]">{name(current)}</div>
          <div className="text-[12.5px] text-[var(--ob-muted)]">{i18n._(assistantOption(current).look)}</div>
        </div>
        <Arrow dir={1} onClick={() => go(1)} />
      </div>
      <Dots all={all} current={current} onPick={choose} />
    </div>
  )
}

function Dots({ all, current, onPick }: { all: AssistantId[]; current: AssistantId; onPick: (id: AssistantId) => void }) {
  const { t } = useLingui()
  const group = useId()
  return (
    <div role="radiogroup" aria-label={t`Assistant`} className="mt-2 flex justify-center gap-1.5">
      {all.map((id) => (
        <Radio key={id} group={group} id={id} checked={current === id} onPick={onPick} className="lab-dot" />
      ))}
    </div>
  )
}

/** Spotlight: a list of names on the left; on the right the picked one stands in a spotlight with its name big. */
export function SelectSpotlight({ cast, painted = false }: VariantProps & { painted?: boolean }) {
  const { t } = useLingui()
  const { i18n } = useLinguiRuntime()
  const group = useId()
  const name = useName()
  const { current, choose, greet } = usePicked(cast)
  const all: AssistantId[] = [...cast, "orb"]
  const look = LOOKS[current]
  return (
    <div data-char={current} style={{ "--spot-accent": look.accent } as CSSProperties} className={`lab-spot-root animate-onboarding-fade-in flex h-full w-full items-stretch gap-6 px-10 py-6 ${ACCENT}`}>
      <div className="flex w-[38%] min-w-0 flex-col justify-center">
        <Header />
        <div role="radiogroup" aria-label={t`Assistant`} className="mt-3 flex flex-col gap-1">
          {all.map((id) => (
            <Radio key={id} group={group} id={id} checked={current === id} onPick={choose} className="lab-row flex items-center gap-2.5 rounded-xl px-2 py-1" style={{ "--row-accent": LOOKS[id].accent } as CSSProperties}>
              <span className="lab-row-art grid size-9 shrink-0 place-items-center rounded-full">{id === "orb" ? <Orb size={20} still /> : <img src={assistantArt(id, "avatar")} alt="" draggable={false} className="size-full object-contain" />}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-semibold leading-tight">{name(id)}</span>
                <span className="block truncate text-[12px] leading-tight text-[var(--ob-muted)]">{i18n._(assistantOption(id).look)}</span>
              </span>
            </Radio>
          ))}
        </div>
      </div>
      <div data-char={current} data-painted={(painted && current !== "orb") || undefined} className="lab-spot relative flex min-w-0 flex-1 flex-col items-center justify-end overflow-hidden rounded-[22px] px-6 pb-7">
        <div key={`deco-${current}`} className="lab-spot-deco" />
        {painted && current !== "orb" && <div key={`paint-${current}`} className="lab-spot-paint" style={{ backgroundImage: `url(/add-book/assistants/${current}/stage.webp)` }} />}
        <SpotParticles key={`p-${current}`} id={current} />
        <div className="lab-spot-cone" />
        <div key={current} className="lab-spot-name">{name(current)}</div>
        <div key={`vibe-${current}`} className="lab-spot-vibe">{i18n._(look.vibe)}</div>
        <div className="relative">
          <span className="lab-spot-floor" />
          <div className="relative">
            <Greeter key={current} id={current} greet={greet} size={210} bubbleClass="lab-spot-bubble" />
          </div>
        </div>
      </div>
    </div>
  )
}

export const VARIANTS = [
  { id: "shelf-stage", name: "Shelf + stage", Component: ShelfStage },
  { id: "shelf-case", name: "Bookcase", Component: ShelfCase },
  { id: "shelf-step", name: "Step forward", Component: ShelfStep },
  { id: "select-stage", name: "Stage + arrows", Component: SelectStage },
  { id: "select-carousel", name: "Carousel", Component: SelectCarousel },
  { id: "select-spotlight", name: "Spotlight", Component: SelectSpotlight },
  { id: "select-spotlight-painted", name: "Spotlight painted", Component: (p: VariantProps) => <SelectSpotlight {...p} painted /> },
] as const
