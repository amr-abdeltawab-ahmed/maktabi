"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useOfficeData } from "@/components/shell/OfficeData";
import { soundHint } from "@/components/shell/Shortcuts";
import { cx } from "@/components/ui/cx";
import { Dialog } from "@/components/ui/Dialog";
import { IconButton } from "@/components/ui/IconButton";
import { Kbd } from "@/components/ui/Tag";
import { useStore } from "@/store";

const TerminalBody = dynamic(() => import("./TerminalBody").then((m) => m.TerminalBody), { ssr: false });

const hints = [["Tab", "complete"], ["Up", "last command"], ["Enter", "run"], ["Esc", "close"]];
const frame = "flex flex-col overflow-hidden border border-line bg-glass shadow-panel";

/** A small window over the office on desktop, full size elsewhere, the whole screen on phones. */
export function Terminal() {
  const { prompt } = useOfficeData();
  const open = useStore((s) => s.overlay === "terminal");
  const set = useStore((s) => s.set);
  const home = usePathname() === "/";
  const [expanded, setExpanded] = useState(false);
  const floating = open && home && !expanded && matchMedia("(min-width: 1200px)").matches;
  const close = () => {
    setExpanded(false);
    if (useStore.getState().overlay === "terminal") set({ overlay: null });
  };

  useEffect(() => {
    if (floating) soundHint();
  }, [floating]);

  const title = <h2 className="min-w-0 flex-1 truncate font-mono text-ui font-medium text-quiet phone:hidden">{prompt}</h2>;

  return (
    <>
      {floating && (
        <section data-home-card aria-label="Terminal" onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); close(); } }}
          className={cx(frame, "fixed bottom-6 left-[calc(var(--rail)+24px)] z-(--layer-toast) h-62.5 w-140 rounded-[12px]")}>
          <div className="flex items-center border-b border-line pr-1 pl-5">
            {title}
            <IconButton icon="plus" label="Full size" onClick={() => setExpanded(true)} />
            <IconButton icon="close" label="Close terminal" onClick={close} />
          </div>
          <TerminalBody autoFocus className="flex-1 text-[15px]! [&>div:first-child]:px-5" />
        </section>
      )}
      <Dialog open={open && !floating} onClose={close} label="Terminal"
        className="max-w-[min(1000px,calc(100vw-32px))]! rounded-none! border-0! bg-transparent! shadow-none! phone:m-0! phone:h-dvh phone:max-h-dvh! phone:max-w-full! phone:bg-ground! land:max-h-dvh!">
        <section className={cx(frame, "h-[min(680px,calc(100dvh-112px))] rounded-[12px] phone:h-dvh phone:rounded-none phone:border-0 phone:bg-ground land:h-[calc(100dvh-24px)]")}>
          <div className="flex min-h-11 items-center gap-1 border-b border-line pr-1 pl-6 phone:min-h-14 phone:pl-1">
            <IconButton icon="back" label="Back" onClick={close} className="hidden! text-text phone:inline-flex!" />
            <h2 className="hidden flex-1 text-lg font-bold phone:block">Terminal</h2>
            {title}
            <IconButton icon="close" label="Close terminal" onClick={close} />
          </div>
          <TerminalBody autoFocus className="flex-1" />
        </section>
        <div className="mt-5 flex flex-wrap gap-6 text-ui text-quiet phone:hidden land:hidden">
          {hints.map(([key, what]) => (
            <span key={key} className="flex items-center gap-2">
              <Kbd>{key}</Kbd>
              {what}
            </span>
          ))}
        </div>
      </Dialog>
    </>
  );
}
