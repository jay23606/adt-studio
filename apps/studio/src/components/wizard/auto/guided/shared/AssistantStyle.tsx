import { Trans, useLingui } from "@lingui/react/macro"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { AssistantPicker } from "./AssistantPicker"
import { assistantArt } from "./assistants"
import { Orb } from "./Orb"
import { useAssistantId } from "./useSerious"

/**
 * Add Book's top bar: a quick way to pick the assistant (the same preference as Settings →
 * Appearance). The button shows the assistant as it is now, small and still.
 */
export function AssistantStyle() {
  const { t } = useLingui()
  const id = useAssistantId()
  const label = t`Choose your assistant`
  return (
    <Popover>
      <PopoverTrigger
        aria-label={label}
        title={label}
        className="grid size-8 cursor-pointer place-items-center rounded-lg border border-border bg-card/80 backdrop-blur transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50"
      >
        {id === "orb" ? <Orb size={22} still /> : <img src={assistantArt(id, "avatar")} alt="" aria-hidden draggable={false} className="size-[22px] object-contain" />}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[300px] rounded-xl p-3">
        <p className="mb-0.5 text-[14px] font-semibold">
          <Trans>Choose your assistant</Trans>
        </p>
        <p className="mb-3 text-[12.5px] leading-normal text-muted-foreground">
          <Trans>It helps the same way whichever you pick.</Trans>
        </p>
        <AssistantPicker compact label={label} />
      </PopoverContent>
    </Popover>
  )
}
