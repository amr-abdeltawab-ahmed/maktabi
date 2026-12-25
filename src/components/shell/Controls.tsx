"use client";

import { Icon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/IconButton";
import { isDay, useStore } from "@/store";

const square = "flex size-11 items-center justify-center rounded-control text-quiet hover:bg-raised hover:text-text";

/** Day or night, sound, reset and settings. */
export function Controls({ className }: { className?: string }) {
  const { sound, roomLive, set } = useStore();
  const toggleTime = () => set({ time: isDay(useStore.getState().time) ? "night" : "day" });
  return (
    <div className={`js-only flex items-center rounded-control border border-line bg-glass px-1 phone:px-0 ${className ?? ""}`}>
      <button type="button" aria-label="Switch between day and night" title="Switch between day and night" onClick={toggleTime} className={square}>
        <Icon name="sun" size={20} className="day:hidden" />
        <Icon name="moon" size={20} className="hidden day:block" />
      </button>
      <IconButton icon={sound ? "sound" : "mute"} label={sound ? "Turn sound off" : "Turn sound on"} onClick={() => set({ sound: !sound })} className="phone:hidden" />
      <IconButton icon="reset" label="Reset camera" disabled={!roomLive} onClick={() => set({ cameraResets: useStore.getState().cameraResets + 1, hover: null })} className="phone:hidden" />
      <IconButton icon="settings" label="Settings" onClick={() => set({ overlay: "settings" })} />
    </div>
  );
}
