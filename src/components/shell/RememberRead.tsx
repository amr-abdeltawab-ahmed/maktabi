"use client";

import { useEffect } from "react";
import { useStore } from "@/store";

/** Mount on a page worth coming back to: the office then offers to continue there. */
export function RememberRead({ href, title }: { href: string; title: string }) {
  useEffect(() => {
    useStore.getState().set({ lastRead: { href, title }, introSeen: true });
  }, [href, title]);
  return null;
}
