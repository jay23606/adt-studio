import { useEffect } from "react"
import { ASSISTANT_IDS } from "@/hooks/use-assistant-prefs"
import { assistantArt, type AssistantArt } from "../assistants"

/** The pictures a pick shows at once: the greeting, and the cheer it plays first. */
const POSES: AssistantArt[] = ["hello", "celebrate"]

/** Set once the pictures are on their way, so they load once per page load. */
let preloaded = false

/**
 * Fetches and decodes every character's greeting and cheer shortly after the picker appears, so a
 * pick swaps pictures without a blank frame. Waits for the browser to be idle (or a moment where
 * it can't say), and only once per page load.
 */
export function usePreloadPoses() {
  useEffect(() => {
    if (preloaded || typeof window === "undefined") return
    const load = () => {
      preloaded = true
      for (const id of ASSISTANT_IDS) {
        if (id === "orb") continue
        for (const pose of POSES) {
          const img = new Image()
          img.decoding = "async"
          img.src = assistantArt(id, pose)
          img.decode?.().catch(() => {})
        }
      }
    }
    if ("requestIdleCallback" in window) {
      const handle = window.requestIdleCallback(load, { timeout: 1200 })
      return () => window.cancelIdleCallback(handle)
    }
    const handle = setTimeout(load, 400)
    return () => clearTimeout(handle)
  }, [])
}
