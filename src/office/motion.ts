import { useSyncExternalStore } from "react";
import { useStore } from "@/store";

export function useMedia(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const list = matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => matchMedia(query).matches,
    () => false,
  );
}

export function useReducedMotion() {
  const motion = useStore((s) => s.motion);
  const system = useMedia("(prefers-reduced-motion: reduce)");
  return motion === "reduced" || (motion === "system" && system);
}

/** The camera easing, cubic-bezier(.6, 0, .2, 1). */
export function ease(x: number) {
  let low = 0;
  let high = 1;
  for (let i = 0; i < 20; i++) {
    const t = (low + high) / 2;
    if (3 * (1 - t) ** 2 * t * 0.6 + 3 * (1 - t) * t ** 2 * 0.2 + t ** 3 < x) low = t;
    else high = t;
  }
  return 3 * (1 - low) * low ** 2 + low ** 3;
}

/** One frame of an exponential approach. The delta is capped because frames can be far apart. */
export function approach(value: number, goal: number, delta: number, tau: number) {
  const next = goal + (value - goal) * Math.exp(-Math.min(delta, 0.05) / tau);
  return Math.abs(next - goal) < 0.002 ? goal : next;
}
