import { Trans } from "@lingui/react/macro"
import { cn } from "@/lib/utils"
import { useAssistantName } from "./Assistant"
import { useAssistantId } from "./useSerious"
import { WizardPose, type Pose } from "./WizardPose"

const MOODS: Pose[] = ["reading", "thinking", "celebrate"]

/**
 * Settings → Appearance: the picked assistant as Add Book shows it, greeting from its speech bubble,
 * with its other poses underneath. A new pick replaces the one shown (a short fade, none with reduced
 * motion), so the person sees who takes the wizard's place before opening Add Book.
 */
export function AssistantPreview({ className }: { className?: string }) {
  const id = useAssistantId()
  const name = useAssistantName()
  return (
    <div aria-hidden className={cn("overflow-hidden rounded-2xl bg-muted/50 p-4 shadow-[0_0_0_1px_var(--border)] sm:p-5", className)}>
      {/* Keyed by the pick, so the new assistant comes in as the old one leaves. */}
      <div key={id} className="flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-300 motion-reduce:animate-none">
        <div className="flex items-end gap-3">
          <WizardPose pose="hello" size={104} className="-mb-1 shrink-0" />
          <div className="relative mb-4 min-w-0 flex-1 rounded-[18px] bg-card px-4 py-3 text-[14.5px] leading-normal shadow-[0_1px_2px_rgba(0,0,0,0.06),0_0_0_1px_var(--border)] before:absolute before:-left-[7px] before:bottom-[16px] before:size-[14px] before:rotate-45 before:rounded-[3px] before:bg-card before:content-['']">
            <span className="relative">
              <strong className="font-semibold">{name}:</strong> <Trans>Drop a PDF and I&apos;ll read it. Together we pick the best settings for this book.</Trans>
            </span>
          </div>
        </div>
        <div className="flex items-end justify-around gap-2 border-t border-border/70 pt-3">
          {MOODS.map((pose) => (
            <WizardPose key={pose} pose={pose} size={64} />
          ))}
        </div>
      </div>
    </div>
  )
}
