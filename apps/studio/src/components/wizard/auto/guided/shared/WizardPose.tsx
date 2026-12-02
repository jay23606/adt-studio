import { cn } from "@/lib/utils"
import { Orb, type OrbMood } from "./Orb"
import { useAssistantId } from "./useSerious"
import { assistantArt } from "./assistants"

export type Pose = "hello" | "reading" | "thinking" | "celebrate"

const ORB_MOOD: Record<Pose, OrbMood> = { hello: "idle", reading: "thinking", thinking: "thinking", celebrate: "bright" }

/**
 * The book wizard in full (arms, wand, sparkles), for places with room: reading the
 * book, the book created. The picked character's picture (`assistantArt`); it bobs gently while it talks.
 * In serious mode, the orb of light in the same box (pulsing while it reads or thinks,
 * brightening once to celebrate). Decoration only.
 */
export function WizardPose({ pose, size, talking, className }: { pose: Pose; size: number; talking?: boolean; className?: string }) {
  const id = useAssistantId()
  if (id === "orb") return <Orb mood={talking && pose === "hello" ? "talking" : ORB_MOOD[pose]} size={size} className={className} />
  return <img src={assistantArt(id, pose)} alt="" aria-hidden draggable={false} data-talking={talking || undefined} className={cn("gd-pose pointer-events-none select-none object-contain", className)} style={{ width: size, height: size }} />
}
