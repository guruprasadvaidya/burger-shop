"use client";

import { useEffect, useRef } from "react";

/**
 * Calls `callback` every `intervalMs` while `enabled` is true (PRD §6: "polling every 15 seconds").
 * - Cleared on unmount, so no timers leak after leaving the page.
 * - Skips ticks while the browser tab is hidden (no wasted requests).
 */
export function usePolling(callback: () => void, intervalMs: number, enabled = true) {
  // Keep the latest callback in a ref so the interval doesn't restart on every render.
  const saved = useRef(callback);
  useEffect(() => {
    saved.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) return;
    const timer = setInterval(() => {
      if (!document.hidden) saved.current();
    }, intervalMs);
    return () => clearInterval(timer); // cleanup = stop the timer
  }, [intervalMs, enabled]);
}
