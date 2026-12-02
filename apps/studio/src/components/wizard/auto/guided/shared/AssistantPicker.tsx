import { useId } from "react"
import { useLingui } from "@lingui/react"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAssistantPrefs } from "@/hooks/use-assistant-prefs"
import { ASSISTANT_OPTIONS, assistantArt } from "./assistants"
import { Orb } from "./Orb"

/**
 * Pick the assistant: a grid of the characters (and the calm light), each a radio button, so the
 * arrow keys move between them. Saved on this machine; every Add Book screen follows at once.
 * `compact` for the top bar's popover, roomy for Settings.
 */
export function AssistantPicker({ compact = false, label }: { compact?: boolean; label: string }) {
  const { i18n } = useLingui()
  const [prefs, setPrefs] = useAssistantPrefs()
  const name = useId()
  const art = compact ? 52 : 76
  return (
    <div role="radiogroup" aria-label={label} className={cn("grid", compact ? "grid-cols-3 gap-1.5" : "grid-cols-3 gap-3 sm:grid-cols-5")}>
      {ASSISTANT_OPTIONS.map((option) => {
        const selected = prefs.assistant === option.id
        const look = i18n._(option.look)
        return (
          <label
            key={option.id}
            title={look}
            className={cn(
              "group relative flex cursor-pointer flex-col items-center gap-1 rounded-xl bg-card text-center transition-[box-shadow,transform] duration-200",
              compact ? "px-1 pb-1.5 pt-2" : "px-2 pb-2.5 pt-3",
              "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500/60",
              "motion-safe:hover:-translate-y-0.5",
              selected
                ? "shadow-[0_0_0_1.5px_var(--brand-600),0_0_0_4px_var(--brand-50)]"
                : "shadow-[0_0_0_1px_var(--border)] hover:shadow-[0_0_0_1px_var(--brand-300)]",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.id}
              checked={selected}
              onChange={() => setPrefs({ assistant: option.id })}
              aria-description={look}
              className="sr-only"
            />
            <span aria-hidden className="grid place-items-center" style={{ width: art, height: art }}>
              {option.id === "orb" ? (
                <Orb size={Math.round(art * 0.62)} still />
              ) : (
                <img src={assistantArt(option.id, "avatar")} alt="" draggable={false} className="size-full object-contain" />
              )}
            </span>
            <span className={cn("max-w-full truncate font-semibold", compact ? "text-[12px]" : "text-[13px]", selected ? "text-brand-700" : "text-foreground")}>
              {i18n._(option.label)}
            </span>
            {selected && (
              <span aria-hidden className="absolute right-1.5 top-1.5 grid size-4 place-items-center rounded-full bg-brand-600 text-white">
                <Check className="size-[10px]" />
              </span>
            )}
          </label>
        )
      })}
    </div>
  )
}
