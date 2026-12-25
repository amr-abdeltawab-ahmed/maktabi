"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useOfficeData } from "@/components/shell/OfficeData";
import { dismiss, toast, useToasts } from "@/components/ui/toast";
import type { Office } from "@/lib/schema";
import { useStore } from "@/store";
import { phoneQuery } from "./zones";

const Room = dynamic(() => import("./Room"), { ssr: false });
const stopped = "The 3D room stopped. Your page is safe.";

class Boundary extends Component<{ onError: (error: unknown) => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    this.props.onError(error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function decide(): "off" | "saver" | "no-webgl" | "load" {
  const { graphics, graphicsPicked } = useStore.getState();
  if (graphics === "still") return "off";
  const { connection, deviceMemory } = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  // Phones, data saver and small devices get the room only when the visitor asks for it.
  if (!graphicsPicked) {
    if (matchMedia(phoneQuery).matches) return "off";
    if (connection?.saveData || (deviceMemory ?? 8) < 4) return "saver";
  }
  const gl = document.createElement("canvas").getContext("webgl2");
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return gl ? "load" : "no-webgl";
}

/** Runs once the page has loaded and is idle, and never while it is only prerendered. */
function whenIdle(run: () => void) {
  let handle = 0;
  const idle = () => {
    handle = "requestIdleCallback" in window ? requestIdleCallback(run, { timeout: 2000 }) : setTimeout(run, 200) as unknown as number;
  };
  const prerendering = (document as Document & { prerendering?: boolean }).prerendering;
  const event = prerendering ? "prerenderingchange" : "load";
  const target: EventTarget = prerendering ? document : window;
  if (!prerendering && document.readyState === "complete") idle();
  else target.addEventListener(event, idle, { once: true });
  return () => {
    target.removeEventListener(event, idle);
    if ("cancelIdleCallback" in globalThis) cancelIdleCallback(handle);
    else clearTimeout(handle);
  };
}

/** Decides whether the live room runs over the still picture, and keeps the page whole when it cannot. */
export function OfficeStage({ office, view }: { office: Office; view: string }) {
  const graphics = useStore((s) => s.graphics);
  const picked = useStore((s) => s.graphicsPicked);
  const resets = useStore((s) => s.cameraResets);
  const router = useRouter();
  const { messages } = useOfficeData();
  const [status, setStatus] = useState<ReturnType<typeof decide> | "failed">("off");
  const attempt = useStore((s) => s.roomRetries);
  const [progress, setProgress] = useState<number | null>(null);
  const slot = useRef<HTMLDivElement>(null);
  const seenResets = useRef(resets);

  const tried = useRef(attempt);
  useEffect(() => whenIdle(() => {
    const next = decide();
    // The picture stays as it was, so a retry that changes nothing has to say so.
    if (next === "no-webgl" && attempt !== tried.current) toast({ message: messages.retryFailed, tone: "error" });
    tried.current = attempt;
    setStatus(next);
  }), [graphics, picked, attempt, messages]);

  useEffect(() => {
    if (resets === seenResets.current) return;
    seenResets.current = resets;
    if (view !== "office") router.push("/");
  }, [resets, view, router]);

  useEffect(() => useStore.getState().set({ roomOff: status === "saver" || status === "no-webgl" ? status : null }), [status]);

  // Tells the style sheet that the room draws the hover light itself.
  const live = useCallback((on: boolean) => {
    const { dataset } = slot.current!.closest<HTMLElement>(".stage")!;
    if (on) dataset.room = "live";
    else delete dataset.room;
    useStore.getState().set({ roomLive: on });
  }, []);

  useEffect(() => {
    if (status !== "load") live(false);
  }, [status, live]);

  const ready = useCallback(() => {
    setProgress(null);
    live(true);
  }, [live]);

  const fail = useCallback((error: unknown) => {
    console.warn(error);
    setStatus("failed");
    setProgress(null);
    if (useToasts.getState().toasts.some((t) => t.message === stopped)) return;
    const restart = () => {
      useToasts.getState().toasts.filter((t) => t.message === stopped).forEach((t) => dismiss(t.id));
      setStatus("off");
      useStore.getState().set({ roomRetries: useStore.getState().roomRetries + 1 });
    };
    toast({ message: stopped, tone: "error", action: { label: "Restart", onClick: restart } });
  }, []);

  return (
    <div ref={slot} className="contents">
      {status === "load" && (
        <Boundary key={attempt} onError={fail}>
          <Room office={office} view={view} onReady={ready} onProgress={setProgress} onFail={fail} />
        </Boundary>
      )}
      {status === "load" && progress !== null && (
        <div className="pointer-events-none absolute bottom-[12%] left-1/2 flex w-60 -translate-x-1/2 flex-col gap-2 rounded-control border border-line bg-glass px-4 py-3 text-ui phone:w-52">
          <span className="flex justify-between gap-2">
            {messages.loadingTitle} <span className="font-mono text-sm text-accent">{Math.round(progress * 100)}%</span>
          </span>
          <progress aria-label={messages.loadingTitle} max={1} value={progress}
            className="h-1 w-full appearance-none overflow-hidden rounded-full bg-raised [&::-moz-progress-bar]:bg-lamp [&::-webkit-progress-bar]:bg-raised [&::-webkit-progress-value]:bg-lamp" />
        </div>
      )}
    </div>
  );
}
