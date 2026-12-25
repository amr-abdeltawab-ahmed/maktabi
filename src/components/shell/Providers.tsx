"use client";

import { useEffect } from "react";
import { isDay, useStore } from "@/store";

function apply({ time, railPinned, labels, motion }: ReturnType<typeof useStore.getState>) {
  const { dataset } = document.documentElement;
  const toggle = (name: string, value: string | false) => (value === false ? delete dataset[name] : (dataset[name] = value));
  toggle("time", isDay(time) && "day");
  toggle("rail", railPinned && "pinned");
  toggle("labels", labels && "");
  toggle("motion", motion !== "system" && motion);
}

/** Loads the saved preferences and mirrors them onto <html>. */
export function Providers() {
  useEffect(() => {
    const unsubscribe = useStore.subscribe(apply);
    void useStore.persist.rehydrate();
    const { lastRead, set } = useStore.getState();
    set({ hydrated: true, resume: lastRead });
    return unsubscribe;
  }, []);
  return null;
}
