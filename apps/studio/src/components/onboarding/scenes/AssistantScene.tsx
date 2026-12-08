import { lazy, Suspense } from "react"
import { Settings2, Sparkles } from "lucide-react"
import { Trans } from "@lingui/react/macro"
import { AssistantSpotlight } from "@/components/wizard/auto/guided/shared/AssistantPicker/AssistantSpotlight"
import type { OnboardingStepProps } from "../steps"

/** The picker wears the onboarding's colours. */
// eslint-disable-next-line lingui/no-unlocalized-strings -- Tailwind classes
const TOKENS = "[--as-fg:var(--ob-fg)] [--as-muted:var(--ob-muted)] [--as-surface:var(--ob-surface)] [--as-border:var(--ob-border)] [--as-focus:var(--ob-accent)]"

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

/**
 * "Meet ADT": the same picker as Settings -> Appearance (AssistantSpotlight), where it
 * can be changed later. Nothing is required: Continue keeps the classic wizard. Enter on a focused
 * row does nothing (the flow's Enter = Continue skips inputs), so arrowing through the list never
 * jumps a step.
 */
function AssistantPickerScene(_props: OnboardingStepProps) {
  return (
    <AssistantSpotlight
      dense
      className={`animate-onboarding-fade-in h-full w-full px-10 pb-5 pt-14 ${TOKENS}`}
      header={
        <>
          <div className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ob-accent-strong)]">
            <Sparkles className="h-4 w-4" strokeWidth={2.4} />
            <Trans>Your assistant</Trans>
          </div>
          <h2 className="text-balance text-[26px] font-semibold leading-[1.08] tracking-[-0.02em] text-[var(--ob-fg)]">
            <Trans>Meet ADT</Trans>
          </h2>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--ob-muted)]">
            <Trans>Pick its personality. ADT helps the same way whichever you pick.</Trans>
          </p>
        </>
      }
      footer={
        <p className="mt-2 text-[12px] leading-snug text-[var(--ob-muted)]">
          <Settings2 aria-hidden className="mr-1.5 inline h-3.5 w-3.5 -translate-y-px align-middle" />
          <Trans>You can change it later in Settings → Appearance.</Trans>
        </p>
      }
    />
  )
}
