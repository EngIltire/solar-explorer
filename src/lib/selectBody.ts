import type { BodyId } from "@/data/bodies";
import { useSimStore } from "@/store/useSimStore";
import { playVoice, preloadVoice, stopVoice } from "@/audio/spaceAudio";

/**
 * Select a body (or null for the whole system). With sound on, the body's
 * own recording plays; its file is fetched ahead either way.
 */
export function selectBody(id: BodyId | null): void {
  const store = useSimStore.getState();
  store.select(id);
  if (!id) {
    stopVoice();
    return;
  }
  preloadVoice(id);
  if (store.sound) void playVoice(id);
}
