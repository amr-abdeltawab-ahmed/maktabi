import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/components/ui/cx";

type Props = { x: number; y: number; w: number; h: number; label: string; className?: string; children: ReactNode };

/**
 * On desktop the content lies on the object in the picture (x, y, w, h in percent of the stage box, like InStage),
 * pulled in where the crop would put it under the rail or the buttons. Smaller screens get it in the page flow.
 */
export function Screen({ x, y, w, h, label, className, children }: Props) {
  const style = {
    "--w": "max(100vw, 160dvh)",
    "--l": `max(var(--rail) + 8px, 50vw - var(--w) * ${(50 - x) / 100})`,
    "--t": `max(76px, 50dvh - var(--w) * ${(50 - y) / 160})`,
    "--r": `max(8px, 50vw + var(--w) * ${(50 - x - w) / 100})`,
    "--b": `max(74px, 50dvh + var(--w) * ${(50 - y - h) / 160})`,
  } as CSSProperties;
  return (
    <section aria-label={label} style={style}
      className={cx("relative z-(--layer-panel) desk:fixed desk:top-(--t) desk:right-(--r) desk:bottom-(--b) desk:left-(--l) desk:flex desk:flex-col desk:overflow-hidden tab:pb-28 phone:pb-24 land:fixed land:inset-y-0 land:right-0 land:left-[39.1vw] land:overflow-y-auto land:bg-panel", className)}>
      {children}
    </section>
  );
}
