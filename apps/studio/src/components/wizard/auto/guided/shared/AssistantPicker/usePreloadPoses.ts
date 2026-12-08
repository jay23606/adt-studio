import { useEffect } from "react"
import { ASSISTANT_IDS } from "@/hooks/use-assistant-prefs"
import { assistantArt } from "../assistants"
import { LIVE } from "../live/face"

/** What a pick shows at once: the greeting pose (the roster's picture), and the live face's layers. */
function pictures(id: Exclude<(typeof ASSISTANT_IDS)[number], "orb">): string[] {
  const dir = `/add-book/assistants/${id}`
  return [assistantArt(id, "hello"), ...(LIVE[id] ? [`${dir}/hello-face.webp`] : []), ...(LIVE[id]?.front ? [`${dir}/hello-front.webp`] : [])]
}

/** Set once the pictures are on their way, so they load once per page load. */
let preloaded = false

/**
 * Fetches and decodes every character's greeting shortly after the picker appears, so a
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
        for (const src of pictures(id)) {
          const img = new Image()
          img.decoding = "async"
          img.src = src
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
