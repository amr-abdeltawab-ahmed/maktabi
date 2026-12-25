import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Overlay = null | "search" | "terminal" | "settings";

const defaults = {
  time: "night" as "day" | "night" | "local",
  sound: false,
  motion: "system" as "system" | "reduced" | "full",
  graphics: "auto" as "auto" | "high" | "low" | "still",
  /** True once the visitor chose a graphics setting, which asks for the room on phones too. */
  graphicsPicked: false,
  labels: false,
  tilt: true,
  shortcuts: true,
  railPinned: false,
  visited: [] as string[],
  recentSearches: [] as string[],
  lastRead: null as { href: string; title: string } | null,
  introSeen: false,
};

type Store = typeof defaults & {
  overlay: Overlay;
  hover: string | null;
  cameraResets: number;
  /** Why only the picture is shown although the visitor did not ask for that. */
  roomOff: null | "no-webgl" | "saver";
  roomRetries: number;
  /** The 3D room is on screen, so there is a camera to move. */
  roomLive: boolean;
  /** Saved preferences have been read. */
  hydrated: boolean;
  /** What was being read on the last visit, until dismissed. */
  resume: (typeof defaults)["lastRead"];
  set: (values: Partial<Omit<Store, "set">>) => void;
};

const storageKey = "amr-office";

export const useStore = create<Store>()(
  persist(
    (set) => ({ ...defaults, overlay: null, hover: null, cameraResets: 0, roomOff: null, roomRetries: 0, roomLive: false, hydrated: false, resume: null, set: (values) => set("graphics" in values ? { ...values, graphicsPicked: true } : values) }),
    {
      name: storageKey,
      partialize: (state) => Object.fromEntries(Object.keys(defaults).map((key) => [key, state[key as keyof typeof defaults]])),
      // Read after hydration so the first render matches the static HTML.
      skipHydration: true,
    },
  ),
);

export function isDay(time: Store["time"], hour = new Date().getHours()) {
  return time === "day" || (time === "local" && hour >= 7 && hour < 19);
}

/** Runs before first paint, so it cannot use the store. Keep in step with isDay. */
export const beforePaint = `document.documentElement.classList.add("js");try{var s=JSON.parse(localStorage.getItem("${storageKey}")).state,d=document.documentElement,h=new Date().getHours();if(s.time==="day"||(s.time==="local"&&h>=7&&h<19))d.dataset.time="day";if(s.railPinned)d.dataset.rail="pinned";if(s.labels)d.dataset.labels="";if(s.motion!=="system")d.dataset.motion=s.motion}catch(e){}`;
