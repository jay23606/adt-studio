import { cn } from "@/lib/utils"
import { useAssistantId } from "../useSerious"
import { WizardPose, type Pose } from "../WizardPose"
import { AssistantStage } from "./AssistantStage"
import type { Pick } from "./useJustPicked"

const MOODS: Pose[] = ["reading", "thinking", "celebrate"]

/**
 * Settings → Appearance: the picked assistant as Add Book shows it (`AssistantStage`: it greets
 * from its speech bubble and reacts to a pick), with its other poses underneath, which crossfade
 * to the new assistant's.
 */
export function AssistantPreview({ pick, className }: { pick: Pick | null; className?: string }) {
  const id = useAssistantId()
  return (
    <div aria-hidden className={cn("ap-preview overflow-hidden rounded-2xl bg-muted/50 p-4 shadow-[0_0_0_1px_var(--border)] sm:p-5", className)}>
      <AssistantStage pick={pick} size={112} />
      <div key={id} className="ap-moods mt-4 flex items-end justify-around gap-2 border-t border-border/70 pt-3">
        {MOODS.map((pose) => (
          <WizardPose key={pose} pose={pose} size={64} />
        ))}
      </div>
    </div>
  )
}
