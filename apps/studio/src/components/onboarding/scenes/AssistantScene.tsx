import { lazy, Suspense } from "react"
import { Settings2, Sparkles } from "lucide-react"
import { Trans, useLingui } from "@lingui/react/macro"
import { AssistantPicker } from "@/components/wizard/auto/guided/shared/AssistantPicker/AssistantPicker"
import { AssistantStage } from "@/components/wizard/auto/guided/shared/AssistantPicker/AssistantStage"
import { useJustPicked } from "@/components/wizard/auto/guided/shared/AssistantPicker/useJustPicked"
import type { OnboardingStepProps } from "../steps"

/** The picker and stage wear the onboarding's accent (blue on stable, violet on beta). */
// eslint-disable-next-line lingui/no-unlocalized-strings -- Tailwind classes
const ACCENT = "[--ap-accent:var(--ob-accent)] [--ap-accent-fg:var(--ob-accent-strong)] [--ap-accent-soft:rgba(var(--ob-accent-rgb),0.16)]"

/**
 * "Meet your assistant": left, what the assistant does and the picker; right, a soft stage where
 * the picked one greets from its bubble and reacts to each pick (AssistantStage). The same picker
 * and stage as Settings → Appearance, where it can be changed later. Nothing is required:
 * Continue keeps the classic wizard. Enter on a focused tile does nothing (the flow's Enter =
 * Continue skips inputs), so arrowing through the tiles never jumps a step.
 */
/** Dev only: /onboarding?lab=assistant opens the picker layout lab on this step. */
// eslint-disable-next-line lingui/no-unlocalized-strings -- module path
const AssistantLab = import.meta.env.DEV ? lazy(() => import("./assistant-lab/AssistantLab")) : null
 
export const ASSISTANT_LAB = AssistantLab !== null && typeof window !== "undefined" && new URLSearchParams(window.location.search).get("lab") === "assistant"

export function AssistantScene(props: OnboardingStepProps) {
  if (ASSISTANT_LAB && AssistantLab) {
    return (
      <Suspense fallback={null}>
        <AssistantLab />
      </Suspense>
    )
  }
  return <AssistantPickerScene {...props} />
}

function AssistantPickerScene(_props: OnboardingStepProps) {
  const { t } = useLingui()
  const { pick, choose } = useJustPicked()
  return (
    <div className={`animate-onboarding-fade-in flex h-full w-full items-stretch gap-7 px-10 py-7 ${ACCENT}`}>
      <div className="flex w-[46%] min-w-0 flex-col justify-center">
        <div className="mb-2.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ob-accent-strong)]">
          <Sparkles className="h-4 w-4" strokeWidth={2.4} />
          <Trans>Your assistant</Trans>
        </div>
        <h2 className="text-balance text-[28px] font-semibold leading-[1.08] tracking-[-0.02em] text-[var(--ob-fg)]">
          <Trans>Meet your assistant</Trans>
        </h2>
        <p className="mt-2.5 text-[14px] leading-relaxed text-[var(--ob-muted)]">
          <Trans>In Add Book it reads your PDF with you and suggests the best settings. Pick the one you like: it helps the same way whichever you choose.</Trans>
        </p>
        <AssistantPicker label={t`Assistant`} pick={pick} onPick={choose} size="compact" className={`mt-4 ${ACCENT}`} />
      </div>

      <div
        className="relative flex min-w-0 flex-1 flex-col items-center justify-center overflow-hidden rounded-[22px] border border-[var(--ob-border)] px-6 pb-12 pt-6"
        style={{
          background:
            "radial-gradient(120% 85% at 50% 30%, var(--ob-surface) 0%, color-mix(in oklab, var(--ob-accent) 7%, var(--ob-bg)) 55%, color-mix(in oklab, var(--ob-accent) 16%, var(--ob-bg)) 100%)",
        }}
      >
        <AssistantStage pick={pick} size={188} layout="column" />
        <p className="absolute inset-x-6 bottom-4 text-balance text-center text-[12.5px] leading-snug text-[var(--ob-muted)]">
          <Settings2 aria-hidden className="mr-1.5 inline h-3.5 w-3.5 -translate-y-px align-middle" />
          <Trans>You can change it later in Settings → Appearance.</Trans>
        </p>
      </div>
    </div>
  )
}
