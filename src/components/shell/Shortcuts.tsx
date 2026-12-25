"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { dismiss, toast } from "@/components/ui/toast";
import { play, setSound } from "@/lib/sound";
import { useStore } from "@/store";

let hinted = false;

/** Said once, where sound would be heard. */
export function soundHint() {
  if (hinted || useStore.getState().sound) return;
  hinted = true;
  const id = toast({
    message: "Sound is off. Turn it on for keys and coffee.",
    tone: "info",
    action: { label: "Turn on", onClick: () => { useStore.getState().set({ sound: true }); dismiss(id); } },
  });
  setTimeout(() => dismiss(id), 8000);
}

const lampFor = (href: string) => [...document.querySelectorAll<HTMLElement>(`.lamp[href="${href}"]`)].find((lamp) => lamp.offsetParent);

/** Everything that works across views: keys, focus after navigation, sound. */
export function Shortcuts() {
  const pathname = usePathname();
  const router = useRouter();
  const previous = useRef(pathname);
  const keyboard = useRef(false);
  const lastOpened = useRef("");

  useEffect(() => {
    let lastEscape = 0;
    const focus = (element?: HTMLElement | null) => element?.focus({ preventScroll: true, focusVisible: keyboard.current } as FocusOptions);
    // Browsers only start audio from a gesture, also when it was left on last time.
    const wake = () => useStore.getState().sound && setSound(true);
    const onPointer = (e: PointerEvent) => {
      keyboard.current = false;
      wake();
      if (location.pathname.startsWith("/coffee") && (e.target as HTMLElement).closest("main button")) play("cup");
    };
    const onKey = (e: KeyboardEvent) => {
      keyboard.current = true;
      wake();
      const { overlay, shortcuts, labels, cameraResets, set } = useStore.getState();
      const dialog = document.querySelector("dialog[open]");
      const typing = (e.target as HTMLElement).closest("input, textarea, select, [contenteditable]");
      const key = e.key.toLowerCase();

      if (key === "escape") {
        if (dialog || typing || e.defaultPrevented) return void (lastEscape = 0);
        if (overlay) return set({ overlay: null });
        const twice = e.timeStamp - lastEscape < 600;
        lastEscape = twice ? 0 : e.timeStamp;
        if (!twice) return;
        set({ cameraResets: cameraResets + 1, hover: null });
        if (location.pathname === "/") focus(lampFor(lastOpened.current));
        else router.push("/");
        return;
      }
      if (key === "k" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        if (!typing && !dialog) set({ overlay: "search" });
        return;
      }
      if (!shortcuts || typing || dialog || overlay || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (key === "t") {
        e.preventDefault();
        set({ overlay: "terminal" });
      }
      if (key === "r") router.push("/recruiter/");
      if (key === "l") set({ labels: !labels });
    };
    const onHide = () => useStore.getState().sound && setSound(!document.hidden);
    const unsubscribe = useStore.subscribe((s, before) => s.sound !== before.sound && !document.hidden && setSound(s.sound));
    addEventListener("keydown", onKey);
    addEventListener("pointerdown", onPointer);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      unsubscribe();
      removeEventListener("keydown", onKey);
      removeEventListener("pointerdown", onPointer);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [router]);

  // Not a layout effect: the saved sound setting has to be read first.
  useEffect(() => {
    if (pathname.startsWith("/coffee")) soundHint();
  }, [pathname]);

  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = pathname;
    if (from === pathname) return;
    if (from !== "/") lastOpened.current = from;
    useStore.getState().set({ overlay: null, hover: null });

    // The view arrives: the panel slides in from 16px, anything else fades. Not on first load.
    const reduced = document.documentElement.dataset.motion === "reduced" || (document.documentElement.dataset.motion !== "full" && matchMedia("(prefers-reduced-motion: reduce)").matches);
    const panel = document.querySelector("main .side-panel");
    (panel ? [panel] : document.querySelectorAll("main > *")).forEach((el) =>
      el.animate([{ opacity: 0, ...(panel && !reduced && { translate: "16px 0" }) }, {}], { duration: reduced ? 150 : 240, easing: "ease-out" }),
    );

    const frame = requestAnimationFrame(() => {
      if (document.querySelector("dialog[open]")) return;
      const target = pathname === "/" ? lampFor(from) : document.querySelector<HTMLElement>("main h1");
      if (target?.tagName === "H1") target.tabIndex = -1;
      target?.focus({ preventScroll: true, focusVisible: keyboard.current } as FocusOptions);
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return null;
}
