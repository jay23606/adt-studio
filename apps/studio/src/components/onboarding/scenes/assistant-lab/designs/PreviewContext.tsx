import { useEffect, useId, useMemo, useState, type ReactNode } from "react"
import { msg } from "@lingui/core/macro"
import type { MessageDescriptor } from "@lingui/core"
import { Trans, useLingui } from "@lingui/react/macro"
import { Check } from "lucide-react"
import { cn, prefersReducedMotion } from "@/lib/utils"
import { useAssistantPrefs, type AssistantId } from "@/hooks/use-assistant-prefs"
import { assistantArt, assistantOption } from "@/components/wizard/auto/guided/shared/assistants"
import { useJustPicked } from "@/components/wizard/auto/guided/shared/AssistantPicker/useJustPicked"
import { LOOKS } from "@/components/wizard/auto/guided/shared/AssistantPicker/looks"
import { Orb, type OrbMood } from "@/components/wizard/auto/guided/shared/Orb"
import { ACCENT, Header, type VariantProps } from "../variants"

/** How long after the last pick the live region speaks (as in AssistantSpotlight). */
const ANNOUNCE_MS = 600
/** The three bubbles fill in, one after another, in about this long. */
const PLAY_MS = 1500

type Moment = "read" | "found" | "done"
const MOMENTS: Moment[] = ["read", "found", "done"]
type Pose = "reading" | "thinking" | "celebrate"
const POSE: Record<Moment, Pose> = { read: "reading", found: "thinking", done: "celebrate" }
const ORB_MOOD: Record<Pose, OrbMood> = { reading: "thinking", thinking: "thinking", celebrate: "bright" }

/** What each assistant says at three moments of an Add Book run, in its own voice. */
const LINES: Record<AssistantId, Record<Moment, MessageDescriptor>> = {
  orb: {
    read: msg`Reading your pages now.`,
    found: msg`I found 3 problems.`,
    done: msg`Your book is ready.`,
  },
  wizard: {
    read: msg`Settling in with your lovely pages, friend.`,
    found: msg`I found 3 problems. We'll fix them together.`,
    done: msg`Your book is ready! I'm so proud of it.`,
  },
  nerdy: {
    read: msg`Parsing page 4: two columns, one figure.`,
    found: msg`I found exactly 3 problems, sorted by page.`,
    done: msg`Done. Your book is ready: 12 of 12 pages.`,
  },
  emo: {
    read: msg`Reading. Page 4. It's fine.`,
    found: msg`I found 3 problems. Of course I did.`,
    done: msg`Your book is ready. I guess that's nice.`,
  },
  rocker: {
    read: msg`LET'S GO! Shredding through page 4!`,
    found: msg`WHOA! I found 3 problems! Let's crush 'em!`,
    done: msg`YOUR BOOK IS READY! Encore!`,
  },
  singer: {
    read: msg`La la la, reading your pages, so cute!`,
    found: msg`Ooh, I found 3 teeny problems!`,
    done: msg`Yay! Your book is ready, it's a hit!`,
  },
  skater: {
    read: msg`Cruising through your pages, no rush.`,
    found: msg`Found 3 problems. No biggie, dude.`,
    done: msg`Your book is ready. Sweet landing.`,
  },
  painter: {
    read: msg`Ooh, page 4 is a feast of colour!`,
    found: msg`I found 3 problems, a few smudges to touch up.`,
    done: msg`Your book is ready, a true masterpiece!`,
  },
  pirate: {
    read: msg`Arr, chartin' page 4 of yer book!`,
    found: msg`Arr, I found 3 problems in the hold!`,
    done: msg`Arr, yer book is ready, matey! Treasure!`,
  },
}

/** The problems the example run finds (the same for everyone: they all help the same way). */
const PROBLEMS: MessageDescriptor[] = [msg`Page 7 has no alt text`, msg`Page 9 text is hard to read`, msg`Page 11 has no title`]

const words = (s: string) => s.split(/\s+/).filter(Boolean)

/**
 * How many words of the three lines are showing. On a pick it counts up from 0 to all of them in
 * about PLAY_MS; a new pick starts over (cutting the last one off). On load, and with reduced
 * motion, everything shows at once.
 */
function usePlayback(total: number, replay: number | undefined, key: string) {
  const [shown, setShown] = useState(total)
  useEffect(() => {
    if (replay === undefined || prefersReducedMotion()) {
      setShown(total)
      return
    }
    setShown(0)
    const step = PLAY_MS / Math.max(1, total)
    let n = 0
    const timer = setInterval(() => {
      n += 1
      setShown(n)
      if (n >= total) clearInterval(timer)
    }, step)
    return () => clearInterval(timer)
  }, [total, replay, key])
  return shown
}

/** The character in a pose (or the calm light in a matching mood). */
function PoseArt({ id, pose, size }: { id: AssistantId; pose: Pose; size: number }) {
  if (id === "orb")
    return (
      <span aria-hidden className="grid shrink-0 place-items-center" style={{ width: size, height: size }}>
        <Orb mood={ORB_MOOD[pose]} size={Math.round(size * 0.7)} still />
      </span>
    )
  return <img src={assistantArt(id, pose)} alt="" aria-hidden draggable={false} className="shrink-0 select-none object-contain" style={{ width: size, height: size }} />
}

/**
 * A small bubble like Add Book's (a tail pointing at the speaker). The words fill in from `from`;
 * the rest keeps its room (invisible), so the bubble doesn't grow as it types. Screen readers get
 * the whole line at once.
 */
function Bubble({ text, shown, children, className }: { text: string; shown: number; children?: ReactNode; className?: string }) {
  const list = words(text)
  const n = Math.max(0, Math.min(list.length, shown))
  return (
    <div className={cn("relative min-w-0 flex-1 rounded-xl motion-safe:transition-opacity motion-safe:duration-150", n === 0 ? "opacity-0" : "opacity-100", "bg-[var(--ob-row)] px-3 py-2 text-[13px] leading-snug text-[var(--ob-fg)]", "before:absolute before:-left-[5px] before:top-[14px] before:size-[10px] before:rotate-45 before:rounded-[2px] before:bg-[var(--ob-row)] before:content-['']", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="relative">
        {list.slice(0, n).join(" ")}
        {n < list.length && <span className="invisible">{(n > 0 ? " " : "") + list.slice(n).join(" ")}</span>}
      </span>
      {children}
    </div>
  )
}

function Rehearsal({ id, replay }: { id: AssistantId; replay: number | undefined }) {
  const { t, i18n } = useLingui()
  const name = i18n._(assistantOption(id).label)
  const lines = MOMENTS.map((m) => i18n._(LINES[id][m]))
  const counts = lines.map((l) => words(l).length)
  const total = counts[0] + counts[1] + counts[2]
  const shown = usePlayback(total, replay, id)
  const from = [0, counts[0], counts[0] + counts[1]]
  const at = (i: number) => shown - from[i]
  const foundDone = at(1) >= counts[1]
  const allDone = at(2) >= counts[2]
  return (
    <section aria-label={t`Example book`} className="flex min-w-0 flex-1 flex-col rounded-2xl border border-[var(--ob-border)] bg-[var(--ob-surface)] p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--ob-muted)]">
          <Trans>Example book</Trans>
        </h3>
        <p className="truncate text-[12.5px] text-[var(--ob-muted)]">{t`What ${name} sounds like`}</p>
      </div>

      <div className="mt-3 flex min-h-0 flex-1 flex-col gap-3">
        {/* 1. Reading */}
        <div className="flex flex-1 flex-col justify-center">
          <div className="flex items-center justify-between gap-2 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[var(--ob-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden className="size-2 rounded-full bg-[var(--ob-accent)]" />
              <Trans>Reading page 4 of 12</Trans>
            </span>
          </div>
          <div aria-hidden className="mt-1.5 h-1 overflow-hidden rounded-full bg-[var(--ob-border)]">
            <div className="h-full w-1/3 rounded-full bg-[var(--ob-accent)]" />
          </div>
          <div className="mt-2.5 flex items-center gap-3">
            <PoseArt id={id} pose="reading" size={56} />
            <Bubble text={lines[0]} shown={at(0)} />
          </div>
        </div>

        <div aria-hidden className="h-px bg-[var(--ob-border)]" />

        {/* 2. Checking */}
        <div className="flex flex-1 items-center gap-3">
          <PoseArt id={id} pose="thinking" size={56} />
          <Bubble text={lines[1]} shown={at(1)}>
            <ul className={cn("mt-1.5 space-y-0.5 text-[12.5px] text-[var(--ob-muted)] motion-safe:transition-opacity motion-safe:duration-200", foundDone ? "opacity-100" : "opacity-0")}>
              {PROBLEMS.map((p, i) => (
                <li key={i} className="flex items-center gap-1.5">
                  <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-amber-500" />
                  {i18n._(p)}
                </li>
              ))}
            </ul>
          </Bubble>
        </div>

        <div aria-hidden className="h-px bg-[var(--ob-border)]" />

        {/* 3. Done */}
        <div className="flex flex-1 items-center gap-3">
          <PoseArt id={id} pose="celebrate" size={56} />
          <Bubble text={lines[2]} shown={at(2)} />
          <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-600/30 px-2 py-0.5 text-[11.5px] font-semibold text-emerald-800 dark:border-emerald-300/30 dark:text-emerald-300 motion-safe:transition-opacity motion-safe:duration-200", allDone ? "opacity-100" : "opacity-0")}>
            <Check aria-hidden className="size-3.5" strokeWidth={3} />
            <Trans>Ready</Trans>
          </span>
        </div>
      </div>
    </section>
  )
}

/** Preview in context: a compact radio list beside a short rehearsal of an Add Book run in the picked one's voice. */
export function PreviewContext({ cast }: VariantProps) {
  const { t, i18n } = useLingui()
  const group = useId()
  const [prefs] = useAssistantPrefs()
  const { pick, choose } = useJustPicked()
  const saved = prefs.assistant
  const current: AssistantId = saved === "orb" || (cast as AssistantId[]).includes(saved) ? saved : cast[0]
  const ids: AssistantId[] = useMemo(() => ["orb", ...cast], [cast])
  const name = (id: AssistantId) => i18n._(assistantOption(id).label)

  const picked = pick ? name(pick.id) : null
  const [said, setSaid] = useState("")
  useEffect(() => {
    if (!picked) return
    const timer = setTimeout(() => setSaid(t`${picked} is now your assistant.`), ANNOUNCE_MS)
    return () => clearTimeout(timer)
  }, [picked, pick?.n, t])

  return (
    <div className={`animate-onboarding-fade-in flex h-full w-full items-stretch gap-6 px-10 py-6 ${ACCENT}`}>
      <div className="flex w-[36%] min-w-0 flex-col">
        <Header title={<Trans>Who should help you?</Trans>} />
        <div role="radiogroup" aria-label={t`Assistant`} className="mt-3 flex min-h-0 flex-1 flex-col justify-center gap-0.5">
          {ids.map((id) => {
            const on = current === id
            return (
              <label
                key={id}
                data-checked={on || undefined}
                className={cn(
                  "relative flex cursor-pointer items-center gap-2.5 rounded-xl py-1 pl-3 pr-2 transition-colors",
                  "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-[var(--ob-accent)]",
                  on ? "bg-[var(--ob-row)]" : "hover:bg-[var(--ob-row)]",
                )}
              >
                <input type="radio" name={group} value={id} checked={on} onChange={() => choose(id)} className="sr-only" />
                {on && <span aria-hidden className="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-[var(--ob-accent)]" />}
                <span aria-hidden className={cn("grid size-4 shrink-0 place-items-center rounded-full border-[1.5px]", on ? "border-[var(--ob-accent)]" : "border-[var(--ob-border-strong)]")}>
                  {on && <span className="size-2 rounded-full bg-[var(--ob-accent)]" />}
                </span>
                <span aria-hidden className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full border border-[var(--ob-border)] bg-[var(--ob-surface)]">
                  {id === "orb" ? <Orb size={18} still /> : <img src={assistantArt(id, "avatar")} alt="" draggable={false} className="size-full object-contain" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn("block text-[13.5px] leading-tight text-[var(--ob-fg)]", on ? "font-semibold" : "font-medium")}>{name(id)}</span>
                  <span className="block truncate text-[11.5px] leading-tight text-[var(--ob-muted)]">{i18n._(LOOKS[id].vibe)}</span>
                </span>
                {on && <Check aria-hidden className="size-4 shrink-0 text-[var(--ob-accent-strong)]" strokeWidth={2.6} />}
              </label>
            )
          })}
        </div>
      </div>
      <Rehearsal id={current} replay={pick?.n} />
      <p aria-live="polite" className="sr-only">
        {said}
      </p>
    </div>
  )
}
