"use client";

import { replayPreloader } from "@/components/brand/preloader-store";

/** Dev only: replays the preloader without reloading. Never rendered in production. */
export function PreloaderReplay() {
  if (process.env.NODE_ENV === "production") return null;
  return (
    <button
      type="button"
      onClick={replayPreloader}
      className="fixed bottom-4 left-4 z-[200] cursor-pointer rounded-full bg-ink/90 px-4 py-2 text-[14px] font-medium text-white/80 shadow-lg hover:bg-ink hover:text-white"
    >
      Replay preloader
    </button>
  );
}

export default PreloaderReplay;
